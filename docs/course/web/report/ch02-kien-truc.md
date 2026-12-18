# Chương 2. Kiến trúc

## 2.1 Kiến trúc C và lý do chọn

WattPrint chọn kiến trúc C: Next.js làm giao diện, API là một dịch vụ riêng. Dữ liệu công tơ, mô hình NILM, hóa đơn và trợ lý Wappi đã là một hệ thống FastAPI nhiều dịch vụ (môn SOA dùng chung backend này); viết lại logic đó thành Route Handler sẽ nhân đôi mã và tách khỏi Python, nơi chạy mô hình. Web chỉ dựng giao diện, giữ phiên đăng nhập và chuyển lời gọi tới backend.

Backend là FastAPI (Python), đăng nhập qua Keycloak (OIDC); cả hai đã được giảng viên chấp nhận cho đề này. Dashboard Next.js và ứng dụng Android với Expo SDK 58, React Native 0.88.2 gọi cùng cổng Envoy. FastAPI xử lý nghiệp vụ và dữ liệu. Hình 2.1 trình bày monorepo web với các cổng phát triển.

- `apps/web` là trang giới thiệu dựng sẵn lúc build. Nó chuyển tiếp (`rewrites()`) đường dẫn đăng nhập, dashboard và API sang `apps/dashboard`, nên người dùng thấy một tên miền (`apps/web/next.config.ts:51-80`).
- Token Keycloak nằm trong cookie `httpOnly`. Dashboard gắn `Authorization: Bearer` khi gọi backend (`apps/dashboard/lib/http.ts:96`).
- `apps/keycloak-theme` chỉ tồn tại lúc build, đóng gói thành jar cho Keycloak nạp.

![Hình 2.1 Kiến trúc monorepo web](img/h2-1-kien-truc.png)

## 2.2 Cấu trúc thư mục và ranh giới

Monorepo dùng pnpm workspace và Turborepo: ba app (`web`, `dashboard`, `keycloak-theme`) và các package dùng chung (`auth`, `ui`, `ui-patterns`, `eslint-config`, `typescript-config`). Trong `apps/dashboard`, mã nghiệp vụ chia thành 9 feature (`auth`, `billing`, `copilot`, `energy`, `home`, `insight`, `plan`, `privacy`, `weather`). Mỗi feature có cùng bộ tệp, theo thứ tự dữ liệu đi qua:

| Tệp | Việc duy nhất | Ghi chú |
|---|---|---|
| `server.ts` | Gọi backend, parse phản hồi bằng Zod | `import "server-only"`; chỉ tệp này gọi mạng |
| `queries.ts` | Đọc cho Server Component | Kiểm quyền qua DAL, gộp lời gọi trùng bằng `React.cache` |
| `actions.ts` | Ghi (Server Action) | Kiểm phiên, kiểm đầu vào, gọi `refresh()` |
| `schemas.ts` | Schema Zod và kiểu | Dùng được cả hai phía |
| `components/`, `__tests__/` | Giao diện, test đặt cạnh | |

Trang trong `app/` chỉ ghép các feature. Ranh giới do máy kiểm: ESLint cấm feature import `app/` hoặc feature khác, và cấm component giao diện import `lib/dal`, `lib/http` (`apps/dashboard/eslint.config.js:8-18,119-120,159`; chạy trong `pnpm check`). Luồng chat và luồng `action_result` của hành động Wappi đi qua Route Handler `app/api/copilot/*`; kiểm quyền ở `proxy.ts` và `requirePermission` (`lib/dal.ts:51`, chương 3); báo lỗi ở 2.3.

## 2.3 Kiểu và lỗi API

**TypeScript.** `strict: true` bật ở cấu hình nền, mọi app và package kế thừa (`packages/typescript-config/base.json:18`) [15]. Mã nhóm viết không có `any`; chỗ duy nhất nằm trong tệp Hairline vendored (`packages/ui/src/components/hairline/filter-bar.tsx:61-62`, có `eslint-disable` nhưng chưa có dòng giải thích). Generic tự viết: `apiFetch<T>` (`lib/http.ts:52`), `ActionResult<T>` (`lib/action-result.ts:7`), `plannedDevices<A>` (`features/plan/math.ts:171`) và hai hook ở 4.2 [16]. Utility type như ma trận quyền `Record<MemberKind, readonly HomePermission[]>` (`packages/auth/src/permissions.ts:44`) [18]; type guard thu hẹp `unknown` ở `lib/errors.ts:17,35` [17]; schema Zod ở `features/*/schemas.ts` suy ra kiểu bằng `z.infer` [19]. Backend là Python nên không chia sẻ kiểu; ranh giới được kiểm lúc chạy bằng Zod ở `server.ts`.

**Đầu vào, đầu ra và mã lỗi.** Server Action và Route Handler kiểm đầu vào bằng Zod; phản hồi backend được parse qua schema trước khi tới giao diện; FastAPI kiểm bằng Pydantic. Lỗi có hai dạng: Route Handler `/api/copilot/*` trả `{ code, detail }` (`app/api/copilot/respond.ts:6-13`) với 401 hết phiên, 413 body quá lớn, 422 dữ liệu sai và chuyển tiếp 403, 404, 409, 429, 503 của backend; Server Action trả `ActionResult<T>` cho lỗi nghiệp vụ 4xx và để lỗi 5xx rơi vào `error.tsx` (`lib/action-result.ts:6-9`). Thẻ hành động của Wappi dùng một Server Action, `runWappiAction`, cho xác nhận, hủy và hoàn tác: backend từ chối (`action_conflict`, `undo_expired`) thì action trả `{ ok: false, code }` để thẻ hiện lý do (`features/copilot/actions.ts:69-95`).

## 2.4 Dữ liệu và sơ đồ cơ sở dữ liệu

Web không có cơ sở dữ liệu riêng: mọi dữ liệu nằm ở backend và web đọc qua REST (cộng một luồng SSE cho số đo trực tiếp). Backend tách theo dịch vụ: `db` (energy) giữ nhà, công tơ, thiết bị, số đo, hóa đơn, cảnh báo; `account-db` giữ người dùng, đồng ý, thành viên nhà; `copilot-db` giữ hội thoại Wappi (`wattprint-fastapi/docs/system/database/design.md:7-13`). Giữa các database không có khóa ngoại.

![Hình 2.2 Sơ đồ ER: tb_home là trung tâm](img/h2-3-er.png)

Hình 2.2 vẽ nhóm bảng mà màn hình web dùng nhiều nhất, hơn 5 bảng có quan hệ. Mọi bảng có `home_id` trong `db` đều `ON DELETE CASCADE` về `tb_home`, trừ `tb_meter` (không cascade) và `tb_ingest_batch` (`SET NULL`) (`design.md:54`); số đo, hóa đơn và cảnh báo có sơ đồ riêng ở `design.md`. Mỗi người thuộc tối đa một nhà và vai trò trong nhà quyết định quyền. Nhóm quy đổi chi phí thiết bị và phòng theo đơn giá bình quân của kỳ, lấy tổng tiền chia cho kWh của chính kỳ đó.
