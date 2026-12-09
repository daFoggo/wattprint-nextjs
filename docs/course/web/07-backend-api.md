# Nhóm 7: Backend và API

Tài liệu đối chiếu yêu cầu nhóm 7 của `docs/course/web/de-bai-web.pdf` với mã nguồn phía web (`wattprint-nextjs`) và hợp đồng gọi backend (`wattprint-fastapi`). Kiểm ngày 2026-12-09.

## Đề yêu cầu

Đề yêu cầu kiểm tra đầu vào ở server bằng DTO và ValidationPipe hoặc Zod, trả mã lỗi HTTP đúng (400, 401, 403, 404), và định dạng lỗi thống nhất. Yêu cầu riêng của NestJS (Module, Controller, Service, DI, Interceptor, Exception Filter) không áp dụng vì backend dùng FastAPI (kiến trúc C đã được chấp nhận).

## Kiểm tra đầu vào và đầu ra ở server

| Biên dữ liệu | Công cụ kiểm tra | Vị trí |
|---|---|---|
| Đầu vào Server Action | Kiểm quyền trước rồi kiểm đầu vào bằng Zod `safeParse` hoặc `parse` | `apps/dashboard/features/plan/actions.ts:15-18`, `apps/dashboard/features/home/actions.ts:30-37`, `apps/dashboard/features/privacy/actions.ts:43-44,93-112` |
| Đầu vào Route Handler | Đọc body có giới hạn kích thước rồi `safeParse` bằng Zod; riêng endpoint tải âm thanh kiểm `content-type` và dung lượng nhị phân | `apps/dashboard/app/api/copilot/chat/route.ts:25`, `apps/dashboard/app/api/copilot/conversations/[id]/route.ts`, `apps/dashboard/app/api/copilot/voice/transcribe/route.ts` |
| Phản hồi từ backend FastAPI | Mọi hàm đọc trong 9 tệp `features/*/server.ts` đều parse phản hồi qua schema Zod trước khi trả về UI | `apps/dashboard/features/insight/server.ts`, `apps/dashboard/features/home/server.ts` |
| Đầu vào tại backend FastAPI | Schema Pydantic tại các route của 5 service | `wattprint-fastapi`: `services/{core,account,copilot,notification,text2sql}/` |

## Mã lỗi HTTP và định dạng lỗi thống nhất

| Tầng | Dạng phản hồi lỗi | Mã HTTP chính | Vị trí |
|---|---|---|---|
| Route Handler `/api/copilot/*` | JSON thống nhất `{ "code": "...", "detail": "..." }` qua hàm `failure(error)` | 401 (hết phiên từ `requireApiPermission`), 413 (body quá lớn), 422 (Zod không hợp lệ), và chuyển tiếp 403, 404, 409, 429, 503 từ backend | `apps/dashboard/app/api/copilot/respond.ts:6`, `apps/dashboard/lib/dal.ts:63` |
| Server Action | Kiểu thống nhất `ActionResult<T>` (`{ ok: true }` hoặc `{ ok: false, error: string }`) | Trả giá trị có kiểu cho lỗi nghiệp vụ 4xx dự kiến; ném lỗi thật ra `error.tsx` cho 5xx | `apps/dashboard/lib/action-result.ts:7`, `apps/dashboard/features/plan/actions.ts:12`, `apps/dashboard/features/privacy/actions.ts:21-22` |
| Lớp gọi HTTP `apiFetch` | Gói mọi phản hồi không phải 2xx thành `ApiError(status, detail, body)`; lỗi mất kết nối thành `ApiError(503)` | 400, 401, 403, 404, 409, 422, 429, 503 | `apps/dashboard/lib/http.ts:68-92`, `apps/dashboard/lib/errors.ts:17,35` |
| Backend FastAPI | `AppError` trả `{ "detail": "...", "code": "..." }`; handler chung thêm `code: "not_found"` cho 404 và `code: "validation_error"` kèm mảng `detail` cho 422 | 400, 401, 403, 404, 409, 422, 429, 503, 504 | `wattprint-fastapi`: `libs/wattprint_common/wattprint_common/exceptions.py` |

Lưu ý: lỗi dữ liệu đầu vào sai ở cả Zod Route Handler lẫn Pydantic FastAPI trả mã 422 thay vì 400. Đây là quy ước mặc định của FastAPI cho lỗi kiểm tra schema, trong khi 400 dùng cho yêu cầu sai ngữ nghĩa ở tầng giao thức.

## Hạn chế đã biết

- Chú thích cũ ở `apps/dashboard/lib/http.ts:79` vẫn ghi backend trả RFC 7807 (`{ title, detail, status }`), trong khi backend thực tế trả `{ detail, code }`. Mã xử lý vẫn đọc đúng `body.detail` và `errorCode(error)` đọc đúng `body.code`.
- Một số Server Action ở `features/privacy/actions.ts:44` vẫn dùng `.parse()` thay vì `.safeParse()` cho tham số dạng union đã được kiểm kiểu lúc biên dịch; nếu đầu vào bị sửa ở tầng mạng, lỗi sẽ rơi vào `error.tsx` thay vì trả `{ ok: false, error }`.

## Tài liệu chính thức

- [Zod Documentation](https://zod.dev/)
- Tài liệu Next.js 16.4.6 đóng gói trong repo: `apps/dashboard/node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md`, `apps/dashboard/node_modules/next/dist/docs/01-app/01-getting-started/07-mutating-data.md`

## Bằng chứng và lệnh tái lập

Chạy tại thư mục gốc `wattprint-nextjs`:

```powershell
pnpm --filter dashboard exec vitest run lib/__tests__/http.test.ts lib/__tests__/errors.test.ts app/api/copilot/__tests__/read-routes.test.ts app/api/copilot/__tests__/conversation-route.test.ts features/plan/__tests__/actions.test.ts features/home/__tests__/actions.test.ts features/privacy/__tests__/privacy.test.ts
```

Kết quả ngày 2026-12-09: 7 tệp test qua (44 test).
