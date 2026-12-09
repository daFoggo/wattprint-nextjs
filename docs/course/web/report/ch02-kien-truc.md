# Chương 2. Kiến trúc

## 2.1 Kiến trúc C và lý do chọn

Đáp ứng mục b của đề (kiến trúc), nhóm yêu cầu 2.

Đề gợi ý hai hướng: Next.js làm cả giao diện lẫn API (kiến trúc B), hoặc Next.js làm giao diện còn API là một dịch vụ riêng (kiến trúc C). WattPrint chọn C. Lý do nằm ở bài toán: dữ liệu công tơ, mô hình NILM, hóa đơn và trợ lý Wappi đã là một hệ thống FastAPI nhiều dịch vụ (môn SOA dùng chung backend này). Viết lại logic đó thành Route Handler trong Next.js sẽ nhân đôi mã và tách khỏi Python, nơi chạy mô hình. Web chỉ cần ba việc: dựng giao diện, giữ phiên đăng nhập, và chuyển lời gọi tới backend; phần dựng giao diện tận dụng việc Next.js 16.4 trộn khung dựng sẵn với phần stream theo request trong cùng một route [6].

Hai điểm lệch khỏi khung đề đã được chấp nhận và ghi ở `docs/course/web/requirement-map.md:5`: backend là FastAPI thay vì NestJS, đăng nhập dùng Keycloak (OIDC) thay vì Auth.js. Vì vậy các yêu cầu riêng của NestJS (Module, Controller, DI, Interceptor) không áp dụng; phần tương đương được trình bày ở 2.3 và chương 3.

![Hình 2.1 Trình duyệt chỉ gặp apps/web và apps/dashboard; token nằm trong cookie httpOnly của dashboard, dashboard gọi backend bằng Bearer](img/h2-1-kien-truc.png)

Hình 2.1 là kiến trúc monorepo (nguồn `docs/diagrams/web-architecture.svg`, `docs/diagrams/src/web-architecture.html`). Ba điểm cần nhìn:

- `apps/web` là trang giới thiệu, dựng sẵn lúc build. Nó chỉ chuyển tiếp (`rewrites()`) các đường dẫn đăng nhập, dashboard và API sang `apps/dashboard`, nên người dùng thấy một tên miền (`apps/web/next.config.ts:51-80`).
- Token Keycloak nằm trong cookie `httpOnly`, trình duyệt không đọc được. Dashboard gắn `Authorization: Bearer` khi gọi backend (`apps/dashboard/lib/http.ts:63`).
- `apps/keycloak-theme` chỉ tồn tại lúc build: nó đóng gói thành jar để Keycloak nạp, không chạy cùng web.

## 2.2 Cấu trúc thư mục và ranh giới

Đáp ứng mục b, nhóm yêu cầu 2 (tổ chức thư mục theo feature).

Monorepo dùng pnpm workspace và Turborepo: ba app (`web`, `dashboard`, `keycloak-theme`) và các package dùng chung (`auth`, `ui`, `ui-patterns`, `eslint-config`, `typescript-config`). Package chỉ được tạo khi có từ hai nơi dùng, quy tắc này ghi ở `CLAUDE.md` của repo.

Trong `apps/dashboard`, mã nghiệp vụ chia theo chiều dọc thành 9 feature: `auth`, `billing`, `copilot`, `energy`, `home`, `insight`, `plan`, `privacy`, `weather` (`ls apps/dashboard/features`). Mỗi feature có cùng bộ tệp, theo đúng thứ tự dữ liệu đi qua:

| Tệp | Việc duy nhất | Ghi chú |
|---|---|---|
| `server.ts` | Gọi backend, parse phản hồi bằng Zod | `import "server-only"`; chỉ tệp này gọi mạng |
| `queries.ts` | Đọc cho Server Component | Kiểm quyền qua DAL, gộp lời gọi trùng bằng `React.cache` |
| `actions.ts` | Ghi (Server Action) | Kiểm phiên, kiểm đầu vào, gọi `refresh()` |
| `schemas.ts` | Schema Zod và kiểu | Dùng được cả hai phía |
| `components/`, `__tests__/` | Giao diện, test đặt cạnh | |

Trang trong `app/` chỉ ghép các feature, không chứa nghiệp vụ. Ranh giới được máy kiểm chứ không dựa vào thói quen: ESLint cấm feature import `app/` hoặc feature khác, và cấm component giao diện import `lib/dal`, `lib/http` (`apps/dashboard/eslint.config.js:8-18` cho feature, `:119-120` cho component trong feature, `:159` cho `components/`; lệnh `pnpm --filter dashboard lint`, đã chạy trong `pnpm check`). Thứ tự phụ thuộc là một chiều: `app/` → `features/` → `lib/` và `components/` → `@workspace/ui` (mô tả đầy đủ ở `docs/project-structure.md`).

Với người đọc từng dùng NestJS, bảng sau cho thấy phần tương đương. Đây là ánh xạ vai trò, không phải một-một.

| NestJS | WattPrint | Lý do |
|---|---|---|
| Controller | Route Handler `app/api/copilot/*`, Server Action `actions.ts` | Điểm vào HTTP của web |
| Service | `server.ts` + FastAPI ở backend | Nghiệp vụ nặng nằm ở backend |
| DTO + pipe kiểm đầu vào | Schema Zod trong `schemas.ts` | Một schema dùng ở server, action và UI |
| Guard | `proxy.ts`, `requirePermission` (`lib/dal.ts:51`) | Chương 3 |
| Exception filter | `ActionResult<T>` và `{ code, detail }` (`lib/action-result.ts:6-9`, `app/api/copilot/respond.ts:6-13`) | Một dạng lỗi thống nhất |

## 2.3 Dữ liệu và sơ đồ cơ sở dữ liệu

Đáp ứng mục b (sơ đồ CSDL) và điều kiện đề tự chọn (từ 5 thực thể có quan hệ).

Web không có cơ sở dữ liệu riêng: mọi dữ liệu nằm ở backend và web đọc qua REST (cộng một luồng SSE cho số đo trực tiếp). Backend tách dữ liệu theo dịch vụ: `db` (energy) giữ nhà, công tơ, thiết bị, số đo, hóa đơn, cảnh báo; `account-db` giữ người dùng, đồng ý, thành viên nhà; `copilot-db` giữ hội thoại Wappi (`wattprint-fastapi/docs/system/database/design.md:7-13`). Giữa các database không có khóa ngoại.

![Hình 2.2 tb_home là trung tâm: thành viên, lời mời, công tơ và thiết bị cùng trỏ về nhà; đường chấm sang account-db](img/h2-3-er.png)

Hình 2.2 vẽ nhóm bảng mà màn hình web dùng nhiều nhất. Mọi bảng có `home_id` trong `db` đều `ON DELETE CASCADE` về `tb_home`, trừ `tb_meter` (không cascade, xóa nhà không xóa công tơ) và `tb_ingest_batch` (`SET NULL`) (`design.md:54`). Còn lại, số đo (`tb_reading`, hypertable TimescaleDB), hóa đơn (`tb_bill`, `tb_tariff_*`) và cảnh báo (`tb_alert`) có sơ đồ riêng ở `design.md` mục "Quan hệ giữa các bảng" (hình 1-4 của tệp đó). Hơn 5 bảng quan hệ, đạt điều kiện của đề tự chọn.

Hai điều ảnh hưởng thiết kế web:

- **Dữ liệu theo nhà, không theo người dùng.** Một người thuộc tối đa một nhà (`tb_home_member`, `user_id` duy nhất), vai trò trong nhà quyết định quyền (chương 3). Vì vậy web luôn hỏi "nhà đang chọn" trước khi hỏi dữ liệu.
- **Chỉ đọc số đo từ aggregate.** Màn hình đọc `reading_1m/1h/1d`, không quét bảng gốc, trừ điểm mới nhất và luồng SSE (`design.md:105`).

Giới hạn: sơ đồ ER thuộc backend nên nằm ở repo `wattprint-fastapi`; báo cáo này chỉ tóm tắt phần web cần.

## 2.4 Kiểu và lỗi API

Đáp ứng nhóm yêu cầu 1 (TypeScript) và 7 (backend và API); chi tiết ở `docs/course/web/01-typescript.md` và `07-backend-api.md`.

**TypeScript.** `strict: true` bật ở cấu hình nền, mọi app và package kế thừa (`packages/typescript-config/base.json:18`) [15]. Không có `any` trong mã nhóm viết; duy nhất một chỗ nằm trong tệp Hairline vendored, có `eslint-disable` nhưng chưa có dòng giải thích bằng chữ (`packages/ui/src/components/hairline/filter-bar.tsx:61-62`). Generic tự viết: `apiFetch<T>` (`lib/http.ts:29`), `ActionResult<T>` (`lib/action-result.ts:8`), `plannedDevices<A>` (`features/plan/math.ts:171`) và hai hook ở 4.2 [16]. Utility type `Record`, `Pick`, `Omit`, `Partial`, `ReturnType` dùng xuyên suốt, ví dụ ma trận quyền `Record<MemberKind, readonly HomePermission[]>` (`packages/auth/src/permissions.ts:44`) [18]. Type guard thu hẹp `unknown` (`isExpectedDataError`, `errorCode`, `lib/errors.ts:17,35`) [17]. Kiểu dùng chung giữa tầng: schema Zod ở `features/*/schemas.ts` suy ra kiểu bằng `z.infer` cho `server.ts`, `actions.ts`, `queries.ts` và component [19]. Backend là Python nên không chia sẻ kiểu trực tiếp; ranh giới được kiểm lúc chạy bằng Zod ở `server.ts`. Kiểm chứng: `pnpm turbo run typecheck`.

**Đầu vào, đầu ra và mã lỗi.** Server Action và Route Handler kiểm đầu vào bằng Zod; mọi phản hồi backend được parse qua schema trước khi tới giao diện; FastAPI kiểm bằng Pydantic. Lỗi có hai dạng thống nhất: Route Handler `/api/copilot/*` trả `{ code, detail }` (`app/api/copilot/respond.ts:6-13`) với 401 hết phiên, 413 body quá lớn, 422 dữ liệu sai và chuyển tiếp 403, 404, 409, 429, 503 của backend; Server Action trả `ActionResult<T>`, tức `{ ok: true }` hoặc `{ ok: false, error }`, cho lỗi nghiệp vụ 4xx và để lỗi 5xx rơi vào `error.tsx` (`lib/action-result.ts:6-9`). `apiFetch` gói mọi phản hồi không phải 2xx thành `ApiError` (`lib/http.ts:48-92`). Hai điểm lệch cần nói: dữ liệu sai trả 422 theo chuẩn FastAPI chứ không phải 400, và chú thích ở `lib/http.ts:79` còn ghi RFC 7807 trong khi backend trả `{ detail, code }`. Kiểm chứng: `pnpm --filter dashboard exec vitest run lib/__tests__/http.test.ts lib/__tests__/errors.test.ts` (đã chạy trong 399 test của dashboard).