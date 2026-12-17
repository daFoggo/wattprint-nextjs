# Ghi chú ôn vấn đáp (Web)

Chỉ ghi chi tiết **không có** trong [báo cáo](report/) (`report/ch01..ch08`). Đường dẫn tính từ gốc `wattprint-nextjs`; `D/` = `apps/dashboard/`.

## 1. TypeScript

- Type guard (`is`): `D/lib/errors.ts:17,35`, `D/features/auth/account.ts:18`, `D/i18n/client-messages.ts:33`, `D/features/insight/components/watch-list.tsx:31`, `D/features/copilot/components/copilot-panel.tsx:68`. `errorCode` đọc mã lỗi từ `unknown` không ép `as`.
- Ngoại lệ ngoài `any` vendored: `apps/keycloak-theme/src/kc.gen.tsx` có `@ts-nocheck` do keycloakify sinh.

## 2. Pattern React

- Ranh giới feature: `D/eslint.config.js:8-18`. `billing`, `energy`, `weather` chỉ đọc nên không có `actions.ts`; `copilot` đọc qua Route Handler nên không có `queries.ts`.
- `DetailSheet` (`D/components/shared/detail-sheet.tsx`): `DetailSheetContext` (`:69-73`) chỉ giữ `storageKey`, `width`, `onWidthCommit`, và chỉ `DetailSheetResizeHandle` nội bộ đọc (`:117,126`); độ rộng lưu `localStorage`.
- **Nói thật khi bị hỏi:** nơi dùng duy nhất (`add-alert.tsx:102-125`) chỉ dùng 3/8 phần (`Content`, `Header`, `Close`). 5 phần hai cột (`Split`, `List`, `Main`, `PaneHeader`, `PaneBody`) chưa màn hình nào dùng.
- `useShake`, `useInteractionActivity` ở `packages/ui` là mã Hairline vendored, không tính.

## 3. State

- Luồng đổi người dùng: `CopilotUser` trong `<Suspense>` gọi `adoptUser(userId)` (`copilot-provider.tsx:99-100`) vì layout không được `await` session ở trên cùng (giữ PPR).
- Đánh đổi: fetch, SSE, Server Action vẫn nằm trong `CopilotProvider`; store dễ test nhưng provider gánh lớp mạng.

## 4. Hiệu năng

- `next/dynamic` còn ở `wappi-avatar.tsx:15` và `apps/web/components/landing/wappi-band.tsx:26`.
- Landing chỉ gửi namespace `common` và `landing` xuống client, giữ `legal` ở server (`apps/web/app/[locale]/layout.tsx:43,52`).
- Quy trình đo, ảnh, log: [evidence/evidence.md](evidence/evidence.md).

## 5. Kiểm thử

- Môi trường mặc định `node`; test component khai `// @vitest-environment jsdom`, setup `D/test/setup-jsdom.ts`.
- Coverage: 90,98% số dòng, 89,60% câu lệnh, 82,90% nhánh, 89,70% hàm (`pnpm --filter dashboard test:coverage`).
- `vitest` 5.0.4 và `@vitest/coverage-v8` 5.1.2 lệch bản phụ nên in cảnh báo.

## 6. Xác thực và phân quyền

- `features/auth/queries.ts` đọc danh sách nhà demo công khai nên **không** đòi phiên; đây là ngoại lệ của "mọi query gọi `requirePermission`".
- Test: `packages/auth` 38 (11 là bảng quyền), `proxy.test.ts` 9, `dal.test.ts` 12, `privacy/queries.test.ts` 5, `read-routes.test.ts` 8.

## 7. Backend và API

- Thứ tự trong Server Action: kiểm quyền rồi mới kiểm đầu vào. Route Handler đọc body có giới hạn kích thước; endpoint âm thanh kiểm `content-type` và dung lượng.
- `apiFetch` đổi mọi phản hồi không 2xx thành `ApiError(status, detail, body)`; mất kết nối thành 503 (`D/lib/http.ts:68-92`).
- Dữ liệu sai trả **422** (mặc định FastAPI), không phải 400.
- Chỗ yếu: chú thích `lib/http.ts:79` còn ghi RFC 7807, thực tế backend trả `{detail, code}`; `features/privacy/actions.ts:44` dùng `.parse()` nên đầu vào bị sửa sẽ rơi vào `error.tsx`.

## 8. Render

- `/` của dashboard chỉ redirect, `instant = false` (`D/app/[locale]/page.tsx:7`); landing có `[...rest]` luôn `notFound()`.
- `error.tsx`, `global-error.tsx` ở cả hai app; `forbidden.tsx` chỉ dashboard.
- Chuyển trang trong dashboard là CSR: tải RSC payload, hiện skeleton từng ô.

## Đề tự chọn và nộp bài

- Wappi gọi 19 công cụ năng lượng, 2 công cụ dữ liệu và văn bản, cùng 4 công cụ giao diện và thông báo (25 công cụ khi client bật `actions_v1`), có kiểm quyền, đồng ý và luồng đề xuất, xác nhận, hoàn tác hành động.
- **Còn thiếu:** repo chưa lưu bằng chứng giảng viên duyệt đề tự chọn; video 5–10 phút.

## Quyết định kiến trúc W1–W11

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

## Lệnh tái lập

```powershell
pnpm check
pnpm -r test
pnpm --filter dashboard test:coverage
```
