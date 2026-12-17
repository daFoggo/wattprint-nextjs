# apps/dashboard

Đăng nhập và dashboard của WattPrint. Next.js 16.4, React 19, next-intl, Zod 4, Vitest và Playwright. Cổng dev 11092 (prod 11082).

Chạy và cấu hình môi trường: xem [README gốc](../../README.md#cài-đặt). Ứng dụng đọc `apps/dashboard/.env.local` (mẫu `.env.example`).

## Trang

Đường dẫn thật dưới `app/[locale]/` (hằng số ở `config/routes.ts`):

| Đường dẫn | Nội dung |
|---|---|
| `/sign-in`, `/forgot-password` | Đăng nhập (Keycloak), nút **Xem nhà demo** và yêu cầu đặt lại mật khẩu |
| `/dashboard` | Tổng quan |
| `/dashboard/statistics` | Thống kê |
| `/dashboard/devices`, `/dashboard/devices/[id]` | Thiết bị và chi tiết từng thiết bị |
| `/dashboard/alerts` | Cảnh báo |
| `/dashboard/plan`, `/dashboard/plan/history`, `/dashboard/plan/[id]` | Kế hoạch tiết kiệm |
| `/dashboard/bill` | Hóa đơn |
| `/dashboard/settings`, `/dashboard/settings/account`, `/dashboard/settings/members`, `/dashboard/settings/notifications`, `/dashboard/settings/privacy` | Cài đặt nhà, tài khoản, thành viên, thông báo và quyền riêng tư |
| `/dashboard/copilot` | Trò chuyện với Wappi (nhóm route `(chat)`), hỗ trợ liên kết `?conversation=<uuid>` và thẻ hành động (`actions_v1`) |
| `/auth/callback`, `/auth/expired` | Đổi mã OIDC lấy token; xóa phiên khi API trả 401 |
| `/api/copilot/chat`, `/api/copilot/actions/[id]/events`, `/api/copilot/conversations`, `/api/copilot/conversations/[id]`, `/api/copilot/consents`, `/api/copilot/voice/speech`, `/api/copilot/voice/speak`, `/api/copilot/voice/transcribe` | Cầu nối tới backend cho chat (SSE), luồng kết quả hành động (`action_result` SSE), lịch sử, đồng thuận và giọng nói. Kiểm quyền `account:view`, giữ token ở server |

## Cấu trúc

```
app/            route (App Router, [locale])
features/<tên>/ một thư mục cho mỗi miền: auth, home, energy, billing, insight, plan, privacy, weather, copilot
                (components, server.ts, queries.ts, actions.ts, schemas.ts, __tests__)
lib/            http.ts (apiFetch), dal.ts (phiên và quyền), env.ts, settled-actions.ts (hành động Wappi vừa hoàn tất)
config/         routes, navigation, auth
i18n/, messages/{vi,en}/
proxy.ts        làm mới token, chặn /dashboard khi chưa đăng nhập, next-intl
```

Quy ước từng thư mục: [features/README.md](features/README.md), [config/README.md](config/README.md), [lib/README.md](lib/README.md).

## Lệnh

```bash
pnpm --filter dashboard dev          # :11092
pnpm --filter dashboard build
pnpm --filter dashboard typecheck
pnpm --filter dashboard test         # vitest
pnpm --filter dashboard test:e2e     # playwright, cần BASE_URL
```
