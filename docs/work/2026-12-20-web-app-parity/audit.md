# Soát parity web và app Android (2026-12-20)

Đọc code, không chạy server. Nguồn: route FastAPI trong `wattprint-fastapi/services/*` và `wattprint-fastapi/envoy/envoy.yaml`,
API client của web (`wattprint-nextjs/apps/dashboard`) và app (`wattprint-expo/src`), plan parity
`wattprint-expo/docs/work/2026-12-11-expo-web-parity/`.

Viết tắt đường dẫn: **W** = `wattprint-nextjs/apps/dashboard/`, **A** = `wattprint-expo/src/`. Endpoint viết sau `/api/v1`.
Route trang web dưới `W app/[locale]/(dashboard)/(pages)/dashboard/` viết là `W …/dashboard/`.

## Kết luận

| | Số tính năng |
| --- | --- |
| Cả hai | 54 |
| Chỉ app | 2 (1 có chủ đích: đăng ký thiết bị đẩy) |
| Web có một phần | 0 |
| Không bên nào | 3 |
| Chỉ web | 0 |

Phần lớn điều chủ project nghi là web thiếu thì web đã có: theo dõi theo thiết bị, giọng nói, tìm/ghim/đổi tên hội thoại,
quyền riêng tư, giao diện sáng tối, thành viên, kế hoạch, hộ tương tự, điện chờ, mẹo thiết bị. Khoảng trống thật của web
là hộp thư thông báo và xác nhận thẻ Wappi bằng giọng. Hộp thư kéo theo hai loại tin chỉ đi qua kênh đẩy (nhắc kế hoạch,
đề xuất chủ động của Wappi): người chỉ dùng web không bao giờ thấy hai loại này.

Cập nhật 2026-12-20: web đã có hộp thư (`docs/work/2026-12-20-notification-inbox/spec.md`), nên #1 và #2 xong. Sau đó #3 và #4 cũng xong (`docs/work/2026-12-20-web-parity-followups/spec.md`).

Text2SQL không qua gateway (`envoy.yaml` không có route tới service này), nên không tính.

## Bảng parity

| Miền | Tính năng | Endpoint | Web (file) | App (file) | Trạng thái | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| Tài khoản | Hồ sơ, đổi tên | `GET /users/me`, `GET /users/me/account`, `PATCH /users/me` | W `features/auth/server.ts:37,42` | A `features/profile/api.ts:22-28` | Cả hai | |
| Tài khoản | Phiên đăng nhập: xem, đăng xuất một phiên, các phiên khác | `GET /users/me/sessions`, `DELETE /users/me/sessions/{id}`, `POST …/sign-out-others` | W `features/auth/server.ts:52-63` | A `features/profile/api.ts:35-44`, `app/(app)/settings/sessions.tsx` | Cả hai | |
| Tài khoản | Xác thực lại (step-up) | `POST /users/me/step-up`, `…/verify` | W `features/auth/server.ts:70,84` | A `features/profile/api.ts:50,57` | Cả hai | |
| Tài khoản | Đổi mật khẩu | `PUT /users/me/password` | W `features/auth/server.ts:99` | A `features/profile/api.ts:64` | Cả hai | |
| Tài khoản | Đổi email | `POST /users/me/email`, `…/confirm` | W `features/auth/server.ts:116,129` | A `features/profile/api.ts:72,80` | Cả hai | |
| Tài khoản | Gỡ Google, tắt TOTP | `DELETE /users/me/identities/google`, `DELETE /users/me/totp` | W `features/auth/server.ts:139,147` | A `features/profile/api.ts:87,94` | Cả hai | |
| Tài khoản | Quên mật khẩu | `POST /users/password-reset` | W `features/auth/server.ts:177` | A `features/auth/api.ts:6` | Cả hai | |
| Tài khoản | Xoá tài khoản | `DELETE /users/me` | W `features/auth/server.ts:155` | A `features/profile/api.ts:103` | Cả hai | |
| Tài khoản | Giao diện sáng/tối | (client) | W `…/dashboard/settings/account/page.tsx:119`, `components/layout/sidebar/user-menu.tsx:91` | A `screens/settings/components/appearance.tsx` | Cả hai | |
| Tài khoản | Ngôn ngữ | (client) | W `components/shared/locale-switch.tsx` | A `screens/settings/components/account-language-sheet.tsx` | Cả hai | |
| Demo | Danh sách nhà demo, xem nhà demo | `GET /demo/homes`, `POST /demo/homes/{key}/view` | W `features/auth/server.ts:25,30` | A `features/household/api.ts:59,67` | Cả hai | |
| Demo | Phiên khách | web `POST /demo/homes/{key}/guest`; app `…/guest/mobile`, `POST /demo/guest/refresh`, `/logout` | W `features/auth/server.ts:193` | A `lib/auth/service.ts:186,207` | Cả hai | Khác endpoint có chủ đích: web dùng cookie, app giữ token |
| Hộ | Hồ sơ nhà, tỉnh | `GET/PATCH /homes/current`, `GET /homes/provinces` | W `features/home/server.ts:20,25,58` | A `features/household/api.ts:23,34,43` | Cả hai | |
| Hộ | Mời thành viên | `POST /homes/current/invites` | W `features/privacy/server.ts:62` | A `features/household/api.ts:88` | Cả hai | Chỉ chủ nhà |
| Hộ | Nhận mã mời | `POST /homes/invites/accept` | W `features/home/server.ts:49` | A `features/household/api.ts:51` | Cả hai | |
| Hộ | Thành viên: xem, đổi mức dữ liệu, gỡ | `GET/PATCH/DELETE /homes/current/members[/{id}]` | W `features/privacy/components/members.tsx`, `…/dashboard/settings/members/page.tsx` | A `screens/settings/components/home-members-section.tsx` | Cả hai | |
| Hộ | Tìm thành viên | (client) | W `features/privacy/components/members.tsx` | A `screens/settings/components/member-search.ts` | Cả hai | |
| Hộ | Rời nhà | `DELETE /homes/current/membership` | W `features/privacy/server.ts:87` | A `features/household/api.ts:104` | Cả hai | |
| Riêng tư | Đồng ý `wappi`, `email` | `GET /users/me/consents`, `PUT …/{purpose}` | W `features/copilot/server.ts:82,92` | A `features/privacy/api.ts:21,24` | Cả hai | |
| Riêng tư | Mức dữ liệu AI của nhà | `GET /homes/current/privacy`, `PATCH /homes/current` | W `features/privacy/server.ts:23,40` | A `features/privacy/api.ts:44-50` | Cả hai | Chỉ chủ nhà sửa |
| Riêng tư | Nhật ký gửi ra ngoài | `GET /users/me/outbound` | W `features/privacy/server.ts:36` | A `features/privacy/api.ts:32` | Cả hai | |
| Riêng tư | Xoá lịch sử năng lượng | `DELETE /homes/current/history` | W `features/privacy/server.ts:51` | A `features/privacy/api.ts:58` | Cả hai | |
| Riêng tư | Xuất dữ liệu JSON | `GET /users/me`, `/homes/current`, `/users/me/preferences`, `/users/me/consents` | W `app/dashboard/settings/privacy/export/route.ts`, `features/privacy/server.ts:101-114` | A `features/privacy/api.ts:67-76` | Cả hai | |
| Riêng tư | Xoá mọi hội thoại | `DELETE /copilot/conversations` | W `features/copilot/server.ts:63` | A `features/copilot/api.ts:54` | Cả hai | |
| Thông báo | 3 công tắc: bất thường, sắp lên bậc, tổng kết tuần | `GET/PATCH /users/me/preferences` | W `features/home/server.ts:31,40`, `…/dashboard/settings/notifications/page.tsx` | A `features/notifications/api.ts:16,36`, `screens/settings/notifications-screen.tsx` | Cả hai | Một bộ công tắc áp cho cả email và đẩy (decisions.md D2) |
| Thông báo | Hộp thư thông báo, chấm chưa đọc | `GET /notifications` | W `features/notifications/server.ts`, `…/dashboard/notifications/page.tsx`, badge ở `session-nav.tsx` | A `features/notifications/api.ts:22`, `screens/notifications/notifications-screen.tsx`, `screens/layout/app-header.tsx:33` | Cả hai | Danh sách gồm cả dòng kênh `email` (`USER_CHANNELS = ("email","push")`, notification `services/notification.py:13`), nên web dùng được |
| Thông báo | Đánh dấu đã đọc một, tất cả | `POST /notifications/{id}/read`, `POST /notifications/read-all` | W `features/notifications/actions.ts` | A `features/notifications/api.ts:26` | Cả hai | |
| Thông báo | Đăng ký thiết bị nhận đẩy | `PUT/DELETE /notifications/devices` | không áp dụng | A `lib/auth/session.ts:171,179` | Chỉ app | Có chủ đích (FCM) |
| Thông báo | Gửi thử | `POST /notifications/test` | không có | không có | Không bên nào | Chỉ để kiểm thử (spec §5) |
| Thông báo | Xoá thông báo | không có endpoint | không có | không có | Không bên nào | Backend chưa có route xoá |
| Năng lượng | Tổng quan | `GET /energy/overview` | W `features/energy/server.ts:19` | A `features/energy/api.ts:36` | Cả hai | |
| Năng lượng | Chuỗi công suất theo khoảng | `GET /energy/series` | W `features/energy/server.ts:42` | A `features/energy/api.ts:107,142` | Cả hai | |
| Năng lượng | Mức thường ngày | `GET /expected` | W `features/energy/server.ts:78` | A `features/energy/api.ts:43` | Cả hai | |
| Năng lượng | Khoảng vắng nhà | `GET /energy/away` | W `features/energy/server.ts:90` | A `features/energy/api.ts:192` | Cả hai | |
| Năng lượng | Dòng hoạt động | `GET /energy/activity` | W `…/dashboard/page.tsx:117` (ô trên tổng quan) | A `app/(app)/activity.tsx` (màn riêng) | Cả hai | |
| Năng lượng | Thời tiết | `GET /energy/weather` | W `features/weather/server.ts:10` | A `features/weather/api.ts:8` | Cả hai | |
| Năng lượng | Công suất trực tiếp | `GET /energy/stream` | không có | không có | Không bên nào | Spec §5: web không dùng |
| Thiết bị | Danh sách, chi tiết, lượt chạy | `GET /energy/devices`, `GET /energy/devices/{id}` | W `features/energy/server.ts:48,55`, `features/energy/components/device-timeline.tsx` | A `features/devices/api.ts:15,23`, `app/(app)/devices/[id]/runs.tsx` | Cả hai | |
| Thiết bị | Mẹo và lời khuyên | field `tip` của chi tiết, `advice` của `GET /billing/devices/forecast` | W `features/energy/components/device-about.tsx`, `features/billing/components/device-forecast.tsx` | A `screens/devices/components/device-tip-card.tsx` | Cả hai | |
| Tiền | Hoá đơn kỳ này, bậc giá | `GET /billing/current` | W `features/billing/server.ts:15`, `features/billing/components/tier-ladder.tsx` | A `features/billing/api.ts:48` | Cả hai | |
| Tiền | Dự báo cuối kỳ | `GET /billing/forecast` | W `features/billing/server.ts:25` | A `features/billing/api.ts:61`, `app/(app)/money/forecast.tsx` | Cả hai | |
| Tiền | Các kỳ trước | `GET /billing/history` | W `features/billing/components/past-bills.tsx` | A `app/(app)/money/bills.tsx` | Cả hai | |
| Tiền | Dự báo theo thiết bị | `GET /billing/devices/forecast` | W `features/billing/server.ts:30` | A `features/billing/api.ts:87` | Cả hai | |
| Thống kê | So hộ tương tự | `GET /insights/cohort` | W `features/insight/components/peer-compare.tsx` | A `app/(app)/stats/peers.tsx` | Cả hai | |
| Thống kê | Điện chờ | (client, từ `/energy/series`) | W `features/energy/components/standby.tsx` | A `app/(app)/stats/standby.tsx` | Cả hai | |
| Thống kê | Theo phòng | (client) | W `features/energy/components/room-spending.tsx` | A `app/(app)/stats/rooms.tsx` | Cả hai | |
| Cảnh báo | Danh sách phân trang, lọc đang mở, đánh dấu đã xem | `GET /insights/alerts`, `PATCH /insights/alerts/{id}` | W `features/insight/server.ts:26,36` | A `features/alerts/api.ts:27,61` | Cả hai | |
| Cảnh báo | Phản hồi cảnh báo | `POST /insights/alerts/{id}/feedback` | W `features/insight/server.ts:49` | A `features/alerts/api.ts:69` | Cả hai | |
| Cảnh báo | Theo dõi (10 metric, theo thiết bị), huỷ | `GET/POST /insights/watches`, `DELETE …/{id}` | W `features/insight/components/{add-alert,device-alerts,watch-list}.tsx` | A `screens/alerts/add-watch-screen.tsx`, `screens/devices/components/device-alert-options.tsx` | Cả hai | Cả 10 metric của `WatchCreate` có ở hai bên |
| Kế hoạch | Tạo, gợi ý, đang chạy, dừng, lịch sử, chi tiết | `POST /insights/plans`, `GET …/basis`, `…/current`, `DELETE …/current`, `GET …/history`, `…/{id}` | W `features/plan/server.ts:14-47` | A `features/plan/api.ts` | Cả hai | |
| Kế hoạch | Nhắc tiến độ giữa kỳ | sự kiện `energy.plan.checkin` → dòng `plan_checkin` kênh `push` | không có | A hộp thư + đẩy | Chỉ app | Không có email (notification `services/consumers.py:59`); web nhận được qua hộp thư |
| Wappi | Chat SSE, các bước, widget, nguồn | `POST /copilot/chat` | W `features/copilot/server.ts:102`, `app/api/copilot/chat/route.ts` | A `features/copilot/api.ts:74` | Cả hai | |
| Wappi | Thẻ hành động: xác nhận, huỷ, hoàn tác, kết quả | `POST /copilot/actions/{id}/{confirm,cancel,undo}`, `GET …/events` | W `features/copilot/server.ts:117,130` | A `features/copilot/api.ts:140,148` | Cả hai | |
| Wappi | Lịch sử: tìm, đổi tên, ghim, xoá | `GET/PATCH/DELETE /copilot/conversations[/{id}]` | W `features/copilot/components/copilot-workspace.tsx:41`, `features/copilot/server.ts:21-64` | A `features/copilot/api.ts:23-57`, `screens/wappi/components/conversation-sheet.tsx` | Cả hai | |
| Wappi | Đánh giá câu trả lời | `PUT /copilot/messages/{id}/feedback` | W `features/copilot/server.ts:74` | A `features/copilot/api.ts:60` | Cả hai | |
| Wappi | Giọng: ghi âm thành chữ, đọc câu trả lời, rảnh tay | `POST /copilot/voice/transcribe`, `POST …/speak`, `GET /copilot/messages/{id}/speech` | W `features/copilot/server.ts:144,159,174`, `features/copilot/components/voice-mode.tsx` | A `features/copilot/api.ts:94,120,131`, `app/(app)/wappi/voice.tsx` | Cả hai | |
| Wappi | Xác nhận thẻ bằng giọng | `POST /copilot/voice/classify-reply` | W `app/api/copilot/voice/classify-reply/route.ts`, `features/copilot/voice-confirm.ts`, `features/copilot/components/voice-mode.tsx` | A `features/copilot/api.ts:174`, `features/copilot/voice/use-voice-session.ts` | Cả hai | |
| Wappi | Đề xuất chủ động khi theo dõi tiền chạm ngưỡng | hội thoại do copilot tạo (`services/proactive.py`) + dòng `wappi` kênh `push` | W hộp thư mở đúng hội thoại (`/dashboard/copilot?conversation=<id>`) | A hộp thư mở đúng hội thoại (`conversation_id`) | Cả hai | Đề xuất hết hạn sau `SYSTEM_PROPOSAL_TTL_HOURS` |
| Wappi | Lệnh giao diện từ Wappi (đổi theme, ngôn ngữ, mở trang) | SSE `ui` commands | W `features/copilot/components/ui-commands.tsx` | A `features/copilot/actions/ui-command.ts` | Cả hai | |

## Quyền theo vai trò

| Vai trò | Web | App | Khác nhau |
| --- | --- | --- | --- |
| Chủ nhà | Sửa nhà, mời, đổi mức dữ liệu (W `features/home/components/home-settings.tsx:49`, `features/privacy/components/members.tsx:49`) | `isOwner = role === 'owner' && !isDemo` (A `screens/settings/home-screen.tsx:98`) | App thêm điều kiện `!isDemo`; chỉ khác khi tài khoản chủ của nhà demo đăng nhập |
| Thành viên | Xem danh sách, rời nhà (W `members.tsx:201`) | Rời nhà khi không phải nhà demo (A `home-screen.tsx:157`) | Không |
| Người xem (demo) | Ẩn đã xem, phản hồi, theo dõi (W `…/dashboard/alerts/page.tsx:101`, `devices/[id]/page.tsx:225`) | `canWrite = role !== 'viewer'` (A `screens/alerts/alerts-screen.tsx:52`, `device-detail-screen.tsx:62`); `add-watch` chuyển hướng (A `add-watch-screen.tsx:101`) | Không |
| Người xem | Link "đặt tỉnh" trên ô thời tiết chỉ hiện với chủ nhà (W `…/dashboard/page.tsx`, `isHomeOwner`) | Chỉ chủ nhà được đặt tỉnh (A `screens/now/now-screen.tsx:160`) | Không |
| Khách demo | Chặn ở server action (W `features/auth/account-actions.ts`, `isGuest`) | Tắt nút và hiện gợi ý (A `screens/settings/components/account-details.tsx:95`, `notifications-screen.tsx:107`) | Không về kết quả |

## Khoảng trống của web (xếp theo giá trị)

| # | Việc | Công | Endpoint web cần gọi | Ghi chú |
| --- | --- | --- | --- | --- |
| 1 | Trang hộp thư `/dashboard/notifications` và chấm chưa đọc ở sidebar | M | `GET /api/v1/notifications`, `POST /api/v1/notifications/{id}/read`, `POST /api/v1/notifications/read-all` | Gateway đã định tuyến (`envoy.yaml`, regex `^/api/v1/notifications(/.*)?$`). Bấm dòng mở theo `target`: `alerts`, `bill`, `plan`, `stats`, `wappi` + `conversation_id`. Chép logic nhóm ngày từ A `screens/notifications/components/inbox-groups.tsx` |
| 2 | Nhắc kế hoạch và đề xuất chủ động của Wappi tới được người dùng web | S (sau #1) | như #1 | Hai loại tin chỉ có kênh `push` nhưng vẫn nằm trong danh sách khi không có thiết bị (`consumers.py:60`). Có #1 là đủ |
| 3 | Xác nhận, huỷ thẻ hành động bằng giọng trong chế độ giọng | M | `POST /api/v1/copilot/voice/classify-reply` `{transcript, action_id, locale}` → `{label, confidence, modify_hint}`; sau đó `POST /api/v1/copilot/actions/{id}/confirm` hoặc `/cancel` | Cần route proxy mới `W app/api/copilot/voice/classify-reply/route.ts` như các route giọng khác. Logic mẫu: A `features/copilot/voice/use-voice-session.ts` |
| 4 | Ẩn link "đặt tỉnh" với người không phải chủ nhà | S | không đổi | `W …/dashboard/page.tsx:146`, theo A `now-screen.tsx:160` |
| 5 | Xoá thông báo (nếu muốn) | L | chưa có | Cần route `DELETE /notifications/{id}` ở backend trước; app cũng chưa có |

## Khoảng trống của app

Không có. Mọi endpoint và tính năng người dùng của web đều có trên app (khớp kết luận spec §4 ngày 2026-12-11). Những gì
web có mà app không có đều là chủ đích, ghi ở spec §5: landing, điều khoản, trang Keycloak, bố cục desktop (sidebar, panel
Wappi cạnh trang), nút thiết bị trước/sau. `POST /notifications/test` và `GET /energy/stream` không bên nào dùng.

## Chưa kiểm

- Chỉ đọc code; không gọi API, không mở web hay app. Ảnh chụp app đã xem: `17-inbox.jpg`, `18-notification-settings.jpg`.
- Không so từng field hiển thị trên mỗi màn (ví dụ web có hiện đủ `typical_w`, `home_share` như app không); chỉ so endpoint
  được gọi và màn có tồn tại.
