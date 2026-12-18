# Ghi chú ôn vấn đáp (Web)

Chỉ ghi chi tiết **không có** trong [báo cáo](report/) (`report/ch01..ch08`). Đường dẫn tính từ gốc `wattprint-nextjs`; `D/` = `apps/dashboard/`.

## 1. TypeScript

- 10 type guard (`x is T`) trong `apps/dashboard` (grep `is [A-Z]`), trong đó: `D/lib/errors.ts:17,35`, `D/features/auth/account.ts:27`, `D/i18n/client-messages.ts:33`, `D/features/insight/components/watch-list.tsx:33`, `D/features/copilot/components/copilot-panel.tsx:68`. `errorCode` đọc mã lỗi từ `unknown` không ép `as`.
- Ngoại lệ ngoài `any` vendored: `apps/keycloak-theme/src/kc.gen.tsx` có `@ts-nocheck` do keycloakify sinh.

## 2. Pattern React

- Ranh giới feature: `D/eslint.config.js:8-18`. `billing`, `energy`, `weather` chỉ đọc nên không có `actions.ts`; `copilot` đọc qua Route Handler nên không có `queries.ts`.
- `DetailSheet` (`D/components/shared/detail-sheet.tsx`): `DetailSheetContext` (`:69-73`) chỉ giữ `storageKey`, `width`, `onWidthCommit`, và chỉ `DetailSheetResizeHandle` nội bộ đọc (`:117,126`); độ rộng lưu `localStorage`.
- **Nói thật khi bị hỏi:** nơi dùng duy nhất (`add-alert.tsx:119-126`) chỉ dùng 3/8 phần (`Content`, `Header`, `Close`). 5 phần hai cột (`Split`, `List`, `Main`, `PaneHeader`, `PaneBody`) chưa màn hình nào dùng.
- `useShake`, `useInteractionActivity` ở `packages/ui` là mã Hairline vendored, không tính.

## 3. State

- Luồng đổi người dùng: `CopilotUser` trong `<Suspense>` gọi `adoptUser(userId)` (`components/copilot-provider.tsx:116-117`) vì layout không được `await` session ở trên cùng (giữ PPR).
- Đánh đổi: fetch, SSE, Server Action vẫn nằm trong `CopilotProvider`; store dễ test nhưng provider gánh lớp mạng.

## 4. Hiệu năng

- `next/dynamic` còn ở `wappi-avatar.tsx:15` và `apps/web/components/landing/wappi-band.tsx:26`.
- Landing chỉ gửi namespace `common` và `landing` xuống client, giữ `legal` ở server (`apps/web/app/[locale]/layout.tsx:43,52`).
- Quy trình đo, ảnh, log: [evidence/evidence.md](evidence/evidence.md).

## 5. Kiểm thử

- Môi trường mặc định `node`; test component khai `// @vitest-environment jsdom`, setup `D/test/setup-jsdom.ts`.
- Coverage (18/12/2026): 91,50% số dòng, 90,19% câu lệnh, 83,26% nhánh, 90,35% hàm (`pnpm --filter dashboard test:coverage`). Tổng 623 test trong 119 tệp: dashboard 549, auth 39, web 24, ui 11 (`pnpm -r test`).
- `vitest` 5.0.4 và `@vitest/coverage-v8` 5.1.2 lệch bản phụ nên in cảnh báo.

## 6. Xác thực và phân quyền

- `features/auth/queries.ts` đọc danh sách nhà demo công khai nên **không** đòi phiên; đây là ngoại lệ của "mọi query gọi `requirePermission`".
- Test: `packages/auth` 39 (11 là bảng quyền), `proxy.test.ts` 9, `dal.test.ts` 12, `privacy/queries.test.ts` 5, `read-routes.test.ts` 8.

## 7. Backend và API

- Thứ tự trong Server Action: kiểm quyền rồi mới kiểm đầu vào. Route Handler đọc body có giới hạn kích thước; endpoint âm thanh kiểm `content-type` và dung lượng.
- `apiFetch` đổi mọi phản hồi không 2xx thành `ApiError(status, detail, body)`; mất kết nối thành 503 (`D/lib/http.ts:84-128`).
- Dữ liệu sai trả **422** (mặc định FastAPI), không phải 400.
- Chỗ yếu: `features/privacy/actions.ts:44` dùng `.parse()` nên đầu vào bị sửa sẽ rơi vào `error.tsx`.

## 8. Render

- `/` của dashboard chỉ redirect, `instant = false` (`D/app/[locale]/page.tsx:7`); landing có `[...rest]` luôn `notFound()`.
- `error.tsx`, `global-error.tsx` ở cả hai app; `forbidden.tsx` chỉ dashboard.
- Chuyển trang trong dashboard là CSR: tải RSC payload, hiện skeleton từng ô.

## Wappi hành động trên web

- Thẻ lấy từ `message.actions`: sự kiện `action_proposal` trước, `reply.actions` lúc `done` ghi đè; mở lại hội thoại thấy trạng thái cuối của thẻ (`features/copilot/schemas.ts`, `stream.ts`).
- `409 action_running`: client đọc `GET /api/copilot/actions/[id]/events` (`actionResultEvent`, `stream.ts:67`), áp kết quả lên thẻ rồi `router.refresh()`.
- Sự kiện lạ hoặc `action_proposal`, `ui_command` không đọc được bị bỏ qua, không làm hỏng câu trả lời. `ui_command` gồm `navigate`, `set_theme`, `set_language`; `set_language` chỉ chạy khi bấm.
- `lib/settled-actions.ts` là nơi duy nhất ngoài Wappi có store phía client: hàng "đang lưu" ở `WatchList`, thông báo ở `PlanSettled`, xóa khi trang đã liệt kê hoặc đổi người dùng.
- Test: `features/copilot/__tests__/wappi-actions.test.ts`, `action-card.test.tsx`, `ui-commands.test.tsx`, `lib/__tests__/http-dedupe.test.ts`.

## Đề tự chọn và nộp bài

- Wappi gọi 19 công cụ năng lượng, 2 công cụ dữ liệu và văn bản, cùng 4 công cụ giao diện và thông báo (25 công cụ khi client bật `actions_v1`), có kiểm quyền, đồng ý và luồng đề xuất, xác nhận, hoàn tác hành động.
- **Còn thiếu:** repo chưa lưu bằng chứng giảng viên duyệt đề tự chọn; video 5–10 phút.

## Quyết định kiến trúc W1–W13

| Mã | Quyết định | Vì sao |
|---|---|---|
| W1 | Đọc tươi bằng `React.cache`, làm mới bằng `refresh()`; không `"use cache: private"` + `updateTag` | Công tơ đổi dữ liệu từ ngoài dashboard; private cache từng treo |
| W2 | `await io()` trước `getDemoHomes` | Build CI không có backend, tránh lỗi prerender |
| W3 | Refresh token ở `proxy.ts`, chỉ khi còn dưới 60 giây | Server Component không ghi được cookie |
| W4 | Chấp nhận HTTP 200 cho `forbidden()` trong `<Suspense>` | Shell đã stream; người chưa đăng nhập vẫn nhận 3xx |
| W5 | Wappi đọc qua `/api/copilot/*` khi cần | Không kéo lịch sử chat vào mọi trang khi panel đóng |
| W6 | Một múi giờ `Asia/Ho_Chi_Minh` (`D/lib/time.ts`) | Loại lệch hydrate |
| W7 | Landing chỉ gửi `common`, `landing` | Giảm JS gửi xuống |
| W8 | `connection()` trong Route Handler, `io()` trong Server Component | Buộc chạy theo request thật |
| W9 | `adoptUser(userId)` làm rỗng store, hủy request cũ | Đổi người dùng không cần tải lại trang |
| W10 | CSP không nonce, hai chính sách riêng cho `web` và `dashboard` | Nonce vô hiệu Partial Prerendering |
| W11 | Nút và toggle dùng `useTransition` + action có kiểu; truyền action qua prop khi cần | Tắt ghi cho khách demo, dễ test |
| W12 | `apiFetch` đọc mỗi đường dẫn GET một lần mỗi request (`React.cache`, khóa theo số lần ghi và đường dẫn); token nằm trong bản ghi và được so sánh, không làm tham số cache | Trang Cảnh báo từ 15 xuống 7 lần đọc; token trong khóa cache sẽ giữ dữ liệu của người khác |
| W13 | Xác nhận, hủy, hoàn tác thẻ Wappi là một Server Action `runWappiAction`; lỗi 4xx trả `{ ok: false, code }`; kết quả đang chạy nhận qua SSE `action_result` | Thẻ hiện lý do từ chối; bản production che nội dung lỗi ném ra |

## Lệnh tái lập

```powershell
# Dựng lại báo cáo và deck (Windows có Word, PowerPoint, uv)
cd docs/course/web/report; uv run build_docx.py
cd ../slides; uv run web.py; cd ../../slides; .\embed-fonts.ps1 ..\web\slide-web-wattprint.pptx
# Số liệu chương 7
node docs/course/web/evidence/contrib.mjs
pnpm check
pnpm -r test
pnpm --filter dashboard test:coverage
```
