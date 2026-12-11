# Chương 3. Phân quyền và bảo vệ

## 3.1 Xác thực

Web và Android đăng nhập qua Keycloak 26.4.7 với OIDC và PKCE, hoặc vào nhà mẫu với vai trò `viewer`. Trên web, `proxy.ts` làm mới token trong cookie `httpOnly` [1]. Dashboard dùng Hairline UI cho trang `/dashboard/settings/account` và có trang `/forgot-password`. Người dùng quản lý tên, phiên, mật khẩu, email, xác thực hai lớp, liên kết Google và xóa tài khoản. Thao tác nhạy cảm cần mã email sáu số hoặc phiên mới trong 300 giây. Người dùng bật xác thực hai lớp đăng nhập lại trong trình duyệt.

## 3.2 Ma trận vai trò

Có năm vai trò: khách vãng lai (chưa đăng nhập), khách demo (`viewer`), thành viên (`member`, mức `full` hoặc `daily`), chủ nhà (`owner`), và quản trị realm (`admin`). Bốn vai trò đầu quyết định quyền trong một nhà. Web ghi ma trận thành dữ liệu có kiểu `HOME_PERMISSIONS` và hàm `can(member, permission)` (`packages/auth/src/permissions.ts:44-66`); mức `full` hay `daily` tách vai trò `member` thành hai cột.

| Quyền | `owner` | `member-full` | `member-daily` | `viewer` (khách demo) |
|---|:-:|:-:|:-:|:-:|
| `home:view` (xem số liệu theo ngày) | Có | Có | Có | Có |
| `home:fine-detail` (theo giờ, luồng trực tiếp) | Có | Có | Không | Có |
| `home:write` (sửa cảnh báo, tạo watch, kế hoạch) | Có | Có | Có | Không |
| `home:manage` (sửa nhà, xóa lịch sử) | Có | Không | Không | Không |
| `members:manage` (mời, đổi mức, xóa thành viên) | Có | Không | Không | Không |

Bảng 3.1. Ma trận quyền trong nhà.

Ma trận đọc từ `permissions.ts:44-49`. Khi bị từ chối, backend trả 403 kèm mã ổn định: `detail_restricted`, `home_read_only`, `home_owner_required`.

Vai trò `admin` mở `GET /api/v1/users` ở backend. Web dùng ma trận để hiển thị thao tác theo quyền. Backend kiểm quyền khi nhận yêu cầu.

## 3.3 Ba lớp bảo vệ

WattPrint có ba lớp, mỗi lớp đúng một việc.

| Lớp | Chặn gì | Cách làm | Vị trí |
|---|---|---|---|
| 1. Route | Người chưa đăng nhập vào trang riêng; người thiếu quyền vào trang quản lý thành viên | `proxy.ts` chuyển về `/sign-in` nếu đường dẫn thuộc `PROTECTED_PREFIXES`; trang `settings/members` gọi `forbidden()` khi `can(home, "members:manage")` sai | `apps/dashboard/proxy.ts:35-74`, `.../settings/members/page.tsx:22-26` |
| 2. Dữ liệu (DAL) | Gọi trực tiếp query, action hoặc API mà bỏ qua trang | Mọi `queries.ts`/`actions.ts` gọi `requirePermission("account:view")`, chỉ kiểm có phiên; vai trò trong nhà chỉ kiểm lại ở `getMembersToManage`. Route Handler `/api/copilot/*` dùng `requireApiPermission`, trả 401/403 JSON | `apps/dashboard/lib/dal.ts:40-78`, `features/privacy/queries.ts:35-38` |
| 3. Backend | Mọi lời gọi tới API | Envoy xác thực JWT và hỏi `/internal/authz`; FastAPI kiểm lại vai trò nhà | `wattprint-fastapi`: `envoy/envoy.yaml`, `services/*/dependencies.py` |

Bảng 3.2. Ba lớp bảo vệ.

Lớp 1 không đọc vai trò nhà vì nó chạy trước mỗi lần render, thêm một lời gọi mạng sẽ làm chậm mọi trang; các action ghi (`features/privacy/actions.ts:71-107`) chỉ yêu cầu `account:view`, nên backend là nơi từ chối. Ví dụ: một `member-daily` mở thẳng `/dashboard/settings/members` thấy trang 403; nếu tự gọi `removeMemberAction`, web cho đi tiếp và backend trả 403 `home_owner_required`.

Hạn chế của phân quyền ở web nằm ở mục 8.2.
