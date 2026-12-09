# Chương 3. Phân quyền và bảo vệ

## 3.1 Xác thực

Đáp ứng mục c của đề, nhóm yêu cầu 6 (đăng ký, đăng nhập).

Đăng ký, đăng nhập và đặt lại mật khẩu do Keycloak 26.2 xử lý (OIDC, luồng mã xác thực có PKCE), giao diện đăng nhập là theme riêng `apps/keycloak-theme`. Sau khi đăng nhập, token lưu trong cookie `httpOnly` (`.access`, `.refresh`, `.id`, `.pkce`) nên mã JavaScript trong trình duyệt không đọc được. Việc làm mới token chỉ diễn ra ở `proxy.ts` qua `updateSession` (`apps/dashboard/proxy.ts:35-37`), vì Server Component không ghi được cookie.

Có một lối vào thứ hai cho giám khảo: nút "Xem nhà demo" ở trang đăng nhập tạo một khách demo vai trò `viewer`, chỉ xem, tự xóa sau 24 giờ (hiện ở ảnh chương 6, thanh bên ghi "Nhà demo · chỉ xem").

## 3.2 Ma trận vai trò

Đáp ứng nhóm yêu cầu 6 (từ 2 vai trò, ma trận RBAC) và điều kiện đề tự chọn (từ 3 vai trò).

Có năm vai trò: khách vãng lai (chưa đăng nhập), khách demo (`viewer`), thành viên (`member`, mức `full` hoặc `daily`), chủ nhà (`owner`), và quản trị realm (`admin`). Bốn vai trò đầu quyết định quyền trong một nhà. Web ghi ma trận này thành dữ liệu có kiểu `HOME_PERMISSIONS` và hàm `can(member, permission)` (`packages/auth/src/permissions.ts:34-66`); mức chi tiết `full` hay `daily` tách một vai trò `member` thành hai cột.

| Quyền | `owner` | `member-full` | `member-daily` | `viewer` (khách demo) |
|---|:-:|:-:|:-:|:-:|
| `home:view` (xem số liệu theo ngày) | Có | Có | Có | Có |
| `home:fine-detail` (theo giờ, luồng trực tiếp) | Có | Có | Không | Có |
| `home:write` (sửa cảnh báo, tạo watch, kế hoạch) | Có | Có | Có | Không |
| `home:manage` (sửa nhà, xóa lịch sử) | Có | Không | Không | Không |
| `members:manage` (mời, đổi mức, xóa thành viên) | Có | Không | Không | Không |

Bảng 3.1. Ma trận quyền trong nhà, đọc từ `permissions.ts:42-47`. Khi bị từ chối, backend trả 403 kèm mã ổn định: `detail_restricted`, `home_read_only`, `home_owner_required`.

Vai trò `admin` chỉ mở `GET /api/v1/users` ở backend; dashboard chưa có trang quản trị cho vai trò này (hạn chế, xem 8.2). Ma trận phía web chỉ để báo sớm trên giao diện; quyền thật do backend ép (3.3).

Kiểm chứng: `pnpm --filter @workspace/auth test` chạy 7 tệp, 38 test, trong đó `permissions.test.ts` có 11 test duyệt bảng giá trị (đã chạy lại ngày 2026-12-09, 38/38 qua).

## 3.3 Ba lớp bảo vệ

Đáp ứng nhóm yêu cầu 6 (chặn ở route và kiểm lại ở tầng dữ liệu).

Đề đòi bảo vệ nhiều lớp: chặn ở route, rồi kiểm lại lúc xử lý dữ liệu. WattPrint có ba lớp, mỗi lớp đúng một việc.

| Lớp | Chặn gì | Cách làm | Vị trí |
|---|---|---|---|
| 1. Route | Người chưa đăng nhập vào trang riêng; người thiếu quyền vào trang quản lý thành viên | `proxy.ts` chuyển về `/sign-in` nếu đường dẫn thuộc `PROTECTED_PREFIXES`; trang `settings/members` gọi `forbidden()` khi `can(home, "members:manage")` sai | `apps/dashboard/proxy.ts:35-74`, `.../settings/members/page.tsx:22-26` |
| 2. Dữ liệu (DAL) | Gọi trực tiếp query, action hoặc API mà bỏ qua trang | `requirePermission` ở mọi `queries.ts`/`actions.ts`; `getMembersToManage` kiểm lại `members:manage`; Route Handler `/api/copilot/*` dùng `requireApiPermission` trả 401/403 JSON thay vì chuyển hướng | `apps/dashboard/lib/dal.ts:40-78`, `features/privacy/queries.ts:35-38` |
| 3. Backend | Mọi lời gọi tới API | Envoy xác thực JWT và hỏi `/internal/authz`; FastAPI kiểm lại vai trò nhà | `wattprint-fastapi`: `envoy/envoy.yaml`, `services/*/dependencies.py` |

Bảng 3.2. Ba lớp bảo vệ. Lớp 1 chỉ tối ưu trải nghiệm; lớp 2 và 3 mới là chốt chặn.

Vì sao lớp 1 không đọc vai trò nhà: nó chạy trước mỗi lần render, thêm một lời gọi mạng sẽ làm chậm mọi trang. Việc kiểm vai trò nằm ở trang và DAL, và backend vẫn kiểm lần cuối. Ví dụ cụ thể: một thành viên `member-daily` mở thẳng `/dashboard/settings/members` thấy trang 403 chứ không thấy danh sách; nếu tự gọi action, DAL từ chối; nếu tự gọi API, backend trả 403.

Kiểm chứng: `pnpm --filter dashboard exec vitest run lib/__tests__/proxy.test.ts lib/__tests__/dal.test.ts features/privacy/__tests__/queries.test.ts app/api/copilot/__tests__/read-routes.test.ts` (9 + 12 + 5 + 8 test, ghi ở `docs/course/web/06-auth-rbac.md`; chưa chạy lại riêng bốn tệp này, nhưng `pnpm -r test` toàn bộ 399 test dashboard qua lúc viết chương này).

## 3.4 Hạn chế

- `forbidden()` nằm trong `<Suspense>` (PPR) nên giao diện 403 đúng nhưng mã HTTP có thể là 200, vì shell đã stream trước khi quyền được kiểm (quyết định W4, `docs/course/web/09-architecture-decisions.md`). Người chưa đăng nhập không bị ảnh hưởng: họ nhận chuyển hướng 3xx ở `proxy.ts`.
- Mới có một route chặn theo vai trò nhà (`settings/members`). Ở các trang còn lại, quyền ghi bị chặn ở backend (`home_read_only` với `viewer`); web chưa kiểm lại ở từng trang.
