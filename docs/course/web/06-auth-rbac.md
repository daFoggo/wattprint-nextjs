# Nhóm 6: Xác thực và phân quyền

Tài liệu đối chiếu yêu cầu nhóm 6 của `docs/course/web/de-bai-web.pdf` với mã nguồn trong `wattprint-nextjs` và backend `wattprint-fastapi`. Kiểm ngày 2026-12-09.

## Đề yêu cầu

Đề yêu cầu có đăng ký và đăng nhập, có ít nhất 2 vai trò kèm ma trận phân quyền RBAC, và bảo vệ nhiều lớp bằng cách chặn ở route đồng thời kiểm tra lại ở tầng xử lý dữ liệu.

## Xác thực qua Keycloak OIDC

WattPrint dùng Keycloak 26.2 thay cho Auth.js (lệch đã được chấp nhận theo kiến trúc C). Người dùng đăng ký mới, đặt lại mật khẩu và đăng nhập bằng email hoặc Google qua giao diện `apps/keycloak-theme`.

Luồng đăng nhập PKCE lưu token trong cookie `httpOnly` (`.access`, `.refresh`, `.id`, `.pkce`) nên trình duyệt không đọc được token. Việc làm mới token chỉ diễn ra trong `apps/dashboard/proxy.ts:35-37` qua `updateSession` của `@workspace/auth/proxy` (`packages/auth/src/keycloak/proxy.ts`).

## Ma trận phân quyền theo vai trò trong nhà

Quyền thật nằm ở backend theo vai trò trong từng hộ gia đình (`owner`, `member` mức `full`, `member` mức `daily`, `viewer` khách demo) và vai trò realm `admin` cho quản trị danh sách người dùng.

Phía web khai báo lại ma trận này thành dữ liệu thuần có kiểu tại `packages/auth/src/permissions.ts:34-49` (`HOME_PERMISSIONS`) và hàm kiểm tra `can(member, permission)` (`:58-66`). Ma trận phía web chỉ để báo sớm trên UI và DAL; backend kiểm tra lại lần cuối ở mọi request.

| Quyền (`HomePermission`) | `owner` | `member-full` | `member-daily` | `viewer` (khách demo) |
|---|---|---|---|---|
| `account:view` (mọi người đã đăng nhập) | Có | Có | Có | Có |
| `home:view` | Có | Có | Có | Có |
| `home:fine-detail` (số liệu theo giờ, luồng trực tiếp) | Có | Có | Không (backend trả 403 `detail_restricted`) | Có |
| `home:write` (sửa cảnh báo, tạo hoặc hủy watch) | Có | Có | Có | Không (backend trả 403 `home_read_only`) |
| `home:manage` (sửa thông tin nhà, xóa lịch sử) | Có | Không | Không | Không |
| `members:manage` (mời, đổi mức chi tiết, xóa thành viên) | Có | Không | Không | Không |

Vai trò realm `admin` của Keycloak chỉ áp cho endpoint `GET /api/v1/users` ở backend (`wattprint-fastapi`), không cấp quyền bổ sung trên giao diện dashboard hộ gia đình.

## Ba lớp bảo vệ

| Lớp | Cơ chế bảo vệ | Vị trí |
|---|---|---|
| 1. Chặn ở route (`proxy.ts` và page) | `proxy.ts` kiểm phiên cho mọi đường dẫn trong `PROTECTED_PREFIXES` và chuyển người chưa đăng nhập sang `/sign-in`. Trang `/dashboard/settings/members` kiểm `can(home, "members:manage")` và gọi `forbidden()` (403) trước khi tải danh sách thành viên | `apps/dashboard/proxy.ts:35-74`, `apps/dashboard/app/[locale]/(dashboard)/(pages)/dashboard/settings/members/page.tsx:22-26` |
| 2. Kiểm tra lại ở tầng dữ liệu (DAL, queries, actions, API) | Mọi `queries.ts` đọc dữ liệu riêng của người dùng và mọi `actions.ts` cần đăng nhập gọi `requirePermission("account:view")` (`lib/dal.ts:51`); riêng `features/auth/queries.ts` đọc danh sách nhà demo công khai nên không đòi phiên. Truy vấn quản lý thành viên `getMembersToManage()` kiểm lại `can(home, "members:manage")` và gọi `forbidden()`. Mọi Route Handler `/api/copilot/*` gọi `requireApiPermission` (`lib/dal.ts:63`), trả 401 JSON khi hết phiên thay vì redirect | `apps/dashboard/lib/dal.ts:40-66`, `apps/dashboard/features/privacy/queries.ts:35-38`, `apps/dashboard/app/api/copilot/chat/route.ts:20` |
| 3. Kiểm tra lần cuối ở backend | Envoy xác thực JWT và hỏi `/internal/authz` của service `account`; các service FastAPI kiểm tra lại vai trò nhà và trả 403 kèm mã lỗi ổn định | `wattprint-fastapi`: `envoy/envoy.yaml`, `services/account/`, `services/core/` |

## Hạn chế đã biết

- `proxy.ts` chỉ kiểm tra trạng thái đã đăng nhập chứ không đọc vai trò nhà từ backend ở mỗi request để tránh thêm một lượt gọi mạng trước khi render; việc chặn theo vai trò thực hiện ở trang (`/dashboard/settings/members`) và lặp lại ở DAL cùng backend.
- Vì trang `/dashboard/settings/members` đọc dữ liệu trong `<Suspense>` (PPR), lời gọi `forbidden()` hiện giao diện 403 đúng (`app/[locale]/forbidden.tsx`) nhưng mã trạng thái HTTP đã gửi đi từ shell có thể là 200 (quyết định W4).
- Dashboard chưa có trang quản trị riêng cho vai trò realm `admin`.

## Tài liệu chính thức

- [Next.js: Authentication](https://nextjs.org/docs/app/guides/authentication)
- Tài liệu Next.js 16.4.6 đóng gói trong repo: `apps/dashboard/node_modules/next/dist/docs/01-app/01-getting-started/16-proxy.md`, `apps/dashboard/node_modules/next/dist/docs/01-app/03-api-reference/04-functions/forbidden.md`

## Bằng chứng và lệnh tái lập

Chạy tại thư mục gốc `wattprint-nextjs`:

```powershell
pnpm --filter @workspace/auth test
pnpm --filter dashboard exec vitest run lib/__tests__/proxy.test.ts lib/__tests__/dal.test.ts features/privacy/__tests__/queries.test.ts app/api/copilot/__tests__/read-routes.test.ts
```

Kết quả ngày 2026-12-09: `@workspace/auth` 7 tệp / 38 test qua (gồm 11 test bảng giá trị `permissions.test.ts`); 4 tệp dashboard gồm `proxy.test.ts` (9), `dal.test.ts` (12), `privacy/queries.test.ts` (5), `read-routes.test.ts` (8) đều qua.
