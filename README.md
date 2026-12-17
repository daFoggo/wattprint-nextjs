# WattPrint web

Dashboard và trang giới thiệu của WattPrint: Next.js 16 và React 19 trong monorepo pnpm + Turborepo, giao diện shadcn/ui và Hairline UI, đăng nhập bằng Keycloak, dữ liệu từ backend WattPrint qua cổng Envoy.

- Production: [trang giới thiệu](https://wattprint-web.vercel.app/), [dashboard](https://wattprint-dashboard.vercel.app/), [API](https://api-wattprint.ript.vn) và [Keycloak](https://auth-wattprint.ript.vn).
- Ứng dụng [WattPrint Android](https://github.com/daFoggo/wattprint-expo) gọi cùng API và dùng chung vai trò trong nhà. Web nhận cảnh báo và tóm tắt tuần qua email. Android nhận thông báo đẩy qua Firebase Cloud Messaging (FCM).
- Backend: repo GitHub [`wattprint-backend`](https://github.com/daFoggo/wattprint-backend), thư mục local `wattprint-fastapi`. Web cần backend đang chạy (cổng Envoy `:21093` chuyển tới account, energy, copilot, notification; Keycloak `:21095`).
- Tài liệu đối chiếu đề môn Web: [docs/course/web/requirement-map.md](docs/course/web/requirement-map.md).
- [Bàn giao WattPrint](docs/handoff.md): các repo và thứ tự khởi động.
- Quy ước dự án nằm ở [docs/](docs/); mục lục ở [AGENTS.md](AGENTS.md).

## Kiến trúc

![Trình duyệt vào apps/web, chuyển tiếp sang apps/dashboard; dashboard gọi backend FastAPI và đăng nhập qua Keycloak, nơi apps/keycloak-theme được nạp dưới dạng jar; packages dùng chung](docs/diagrams/web-architecture.svg)

| Thư mục | Là gì | Cổng dev / prod |
|---|---|---|
| [`apps/dashboard`](apps/dashboard) | Đăng nhập và dashboard (tổng quan, thống kê, thiết bị, cảnh báo, kế hoạch, hóa đơn, cài đặt, Wappi) | 11092 / 11082 |
| [`apps/web`](apps/web) | Trang giới thiệu công khai. Chuyển tiếp `sign-in`, `forgot-password`, `dashboard`, `auth`, `/api/copilot/*` và `/dashboard-static/*` sang dashboard (multi-zone) | 11091 / 11081 |
| [`apps/keycloak-theme`](apps/keycloak-theme) | Giao diện đăng nhập, đăng ký và xử lý liên kết đặt lại mật khẩu của Keycloak 26.4.7. Build thành file jar | 11098 (xem trước) |
| [`wattprint-expo`](https://github.com/daFoggo/wattprint-expo) | Android với Expo SDK 58, React Native 0.88.2, React 19.3, Hermes, Expo Router, TanStack Query, Zod, Zustand và MMKV | API production |
| [`packages/auth`](packages/auth) | `@workspace/auth`: Keycloak OIDC, cookie phiên, kiểm tra JWT; chỉ dashboard import | |
| [`packages/ui`](packages/ui) | `@workspace/ui`: component shadcn/ui và Hairline UI, kiểu chung | |
| [`packages/ui-patterns`](packages/ui-patterns) | `@workspace/ui-patterns`: ThemeProvider, ThemeToggle, AppLogo, avatar Wappi | |
| `packages/eslint-config`, `packages/typescript-config` | Cấu hình dùng chung | |

Android dùng Uniwind 1.13 với Tailwind CSS 4 và gluestack-ui 5. Reanimated 4, Skia 2.14, Victory Native 42 và FlashList 2 dựng chuyển động, biểu đồ và danh sách. Expo SecureStore giữ token, Expo AuthSession và WebBrowser chạy PKCE, Expo Notifications nhận FCM, Expo Audio thu và phát giọng nói. i18next hỗ trợ tiếng Việt và tiếng Anh. Nhóm dùng `expo-dev-client` để phát triển và EAS để build bản phát hành.

Backend dùng FastAPI, Envoy 1.34.1, RabbitMQ 4, PostgreSQL 18, TimescaleDB 2.31, pgvector trên PostgreSQL 18 và Qdrant 1.20.1. `notification` gọi FCM HTTP v1 với Application Default Credentials. Wappi dùng OpenRouter để nhận dạng và tổng hợp giọng nói. Mailpit phục vụ môi trường dev.

`apps/` chứa thứ chạy được, `packages/` chứa thứ dùng chung; package có tên `@workspace/*`, khai báo bằng `workspace:*`, không lồng nhau và không import bằng `../`.

### Đăng nhập và lấy dữ liệu

![Đăng nhập PKCE: dashboard chuyển trình duyệt sang Keycloak, đổi code lấy token, lưu cookie httpOnly rồi gọi API bằng Bearer token](docs/diagrams/web-sign-in.svg)

- Chỉ hỗ trợ `AUTH_PROVIDER=keycloak`. Token nằm trong cookie `httpOnly` (`.access`, `.refresh`, `.id`, `.pkce`); `proxy.ts` làm mới token và chuyển người chưa đăng nhập khỏi `/dashboard`. JavaScript trong trình duyệt không đọc được cookie phiên.
- Dữ liệu: `features/<tên>/server.ts` gọi `apiFetch` (`lib/http.ts`, gộp mỗi đường dẫn GET một lần trong một request qua `React.cache`) với Bearer token rồi kiểm bằng schema Zod. Lỗi 401 từ API đưa người dùng tới `/auth/expired` để xóa cookie. Wappi phát trực tuyến chat qua `/api/copilot/chat` (SSE, kèm khả năng `actions_v1`), thực thi đề xuất qua Server Action `runWappiAction` (`confirm`, `cancel`, `undo`) và nhận kết quả hành động qua `/api/copilot/actions/[id]/events` (SSE `action_result`).
- **Xem nhà demo** (không cần tài khoản): dashboard gọi `POST /demo/homes/{key}/guest` của backend với `X-Demo-Secret` (chính là `KEYCLOAK_CLIENT_SECRET`); tài khoản khách bị xóa sau khoảng một ngày.
- Dashboard dùng Hairline UI cho `/dashboard/settings/account`. Người dùng đổi tên, email, mật khẩu, quản lý phiên, xác thực hai lớp và liên kết Google. Yêu cầu đặt lại mật khẩu bắt đầu ở `/forgot-password`. FastAPI gọi Keycloak Admin API cho các thao tác tài khoản.
- Chi tiết: [docs/providers.md](docs/providers.md), [docs/authentication.md](docs/authentication.md).

## Cài đặt

### Yêu cầu

- Node.js 22 (`.nvmrc`) và pnpm 12.29 (`corepack enable`; `packageManager` trong `package.json`).
- Backend đang chạy: `docker compose up -d` trong `wattprint-fastapi` (API `:21093`, Keycloak `:21095`).
- Java 21 và Maven, chỉ khi build lại giao diện Keycloak (`pnpm --filter keycloak-theme build:jar`).

### Các bước

```bash
pnpm install
cp apps/dashboard/.env.example apps/dashboard/.env.local
cp apps/web/.env.example apps/web/.env.local
```

Trong `apps/dashboard/.env.local` đặt `KEYCLOAK_CLIENT_SECRET` bằng `WATTPRINT_WEB_CLIENT_SECRET` của `.env` backend (bắt buộc, kể cả khi build). Các biến còn lại có giá trị mặc định chạy được trên máy phát triển:

| Biến | Ý nghĩa |
|---|---|
| `AUTH_PROVIDER` | Phải là `keycloak` |
| `KEYCLOAK_ISSUER` | URL realm, mặc định `http://localhost:21095/realms/wattprint`; phải trùng `iss` của token |
| `KEYCLOAK_CLIENT_ID` | `wattprint-web` |
| `KEYCLOAK_CLIENT_SECRET` | Bí mật của client, bắt buộc |
| `API_BASE_URL` | Cổng Envoy của backend, mặc định `http://localhost:21093/api/v1` |
| `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_LANDING_URL` | URL công khai của dashboard (`:11092`) và trang giới thiệu (`:11091`) |

`apps/web/.env.local`: `NEXT_PUBLIC_APP_URL` (`:11091`), `NEXT_PUBLIC_DASHBOARD_URL` và `DASHBOARD_ORIGIN` (`:11092`).

```bash
pnpm dev                                # web :11091 và dashboard :11092
pnpm turbo run dev --filter=dashboard   # chỉ dashboard
```

Mở http://localhost:11092, bấm **Xem nhà demo** hoặc đăng nhập bằng tài khoản đã nạp ở backend.

### Tài khoản demo theo vai trò và nạp dữ liệu mẫu

Dữ liệu mẫu và tài khoản demo do backend [`wattprint-backend`](https://github.com/daFoggo/wattprint-backend) (`wattprint-fastapi`) quản lý. Khi chạy `docker compose up -d --wait` trong `wattprint-fastapi`, container `seed` tự giải nén bộ REFIT House 2, nạp một năm dữ liệu đo và tạo đủ tài khoản cho nhà demo này.

Lấy mật khẩu demo từ các biến `DEMO_PASSWORD`, `WATTPRINT_ADMIN_PASSWORD` và `KEYCLOAK_ADMIN_PASSWORD` trong cấu hình dev của backend. Nguồn cấu hình tài khoản: `wattprint-fastapi/services/core/scripts/demo_homes.toml` và `wattprint-fastapi/keycloak/realm/wattprint-realm.json`.

| Vai trò | Tài khoản / Cách vào | Phạm vi quyền |
|---|---|---|
| Chủ nhà (`owner`) | `refit.house2@wattprint.local` / `DEMO_PASSWORD` | Xem đủ số liệu, chỉnh thông tin nhà, quản lý thành viên (`/dashboard/settings/members`), xóa lịch sử |
| Thành viên đủ giờ (`member`, `detail=full`) | `refit.house2.member@wattprint.local` / `DEMO_PASSWORD` | Xem đủ số liệu theo giờ, tạo và sửa cảnh báo, không quản lý thành viên hay thông tin nhà |
| Thành viên theo ngày (`member`, `detail=daily`) | `refit.house2.daily@wattprint.local` / `DEMO_PASSWORD` | Chỉ xem chuỗi số liệu theo ngày (API chi tiết hơn ngày trả 403 `detail_restricted`) |
| Khách xem (`viewer`, khách demo) | Bấm **Xem nhà demo** tại `/sign-in` (không cần mật khẩu) | Tạo tài khoản khách tạm sống một ngày qua `POST /api/v1/demo/homes/2/guest`, chỉ xem và chat Wappi không ghi |
| Quản trị ứng dụng (realm `wattprint`, role `admin`) | `admin` (`admin@wattprint.local`) / `WATTPRINT_ADMIN_PASSWORD` | Quyền `admin` cho API `GET /api/v1/users` ở backend |
| Quản trị Keycloak (realm `master`) | `admin` / `KEYCLOAK_ADMIN_PASSWORD` | Đăng nhập console quản trị tại http://localhost:21095 |

Lệnh nạp dữ liệu thủ công (chạy trong thư mục `wattprint-fastapi`):

```bash
# 1. Khởi động backend và tự chạy container seed cho REFIT House 2
docker compose up -d --wait

# 2. Hoặc chạy lại script seed nhà demo thủ công
(cd services/core && uv run python -m scripts.seed_demo_homes)

# 3. Nạp dữ liệu mô phỏng (240 cảnh báo, 240 tin nhắn Wappi) để kiểm tra phân trang và virtualization
docker compose exec -T api sh -c 'cd services/core && python -m scripts.seed_alerts_demo --home <home-uuid> --count 240'
docker compose cp services/copilot/scripts/seed_chat_demo.py copilot:/code/services/copilot/scripts/
docker compose exec -T copilot python -m scripts.seed_chat_demo --home <home-uuid> --user <user-uuid>
```

Dữ liệu sinh bởi `seed_alerts_demo` và `seed_chat_demo` là dữ liệu mô phỏng dùng cho kiểm thử danh sách dài, xóa lại bằng cờ `--purge`.

### Chạy bản build production trên máy phát triển

```bash
docker compose up -d --build
```

`compose.yaml` build một image (`Dockerfile`, Node 22) và chạy hai dịch vụ: `dashboard` ở `:11082` và `web` ở `:11081`, cả hai dùng mạng host và đọc `apps/*/.env.local` (đưa vào lúc build qua secret, không nằm trong layer). `apps/web/.env.local` phải có `NEXT_PUBLIC_APP_URL`, nếu không build dừng.

## Kiểm thử, lint và CI

```bash
pnpm check          # lint + typecheck + test (vitest) của mọi package
pnpm build
pnpm --filter dashboard test:e2e     # Playwright, BASE_URL mặc định http://localhost:11092
```

`.github/workflows/ci.yml` chạy `pnpm turbo run lint typecheck test --affected` rồi `pnpm turbo run build --affected` trên mỗi pull request và push lên `main`. Commit theo Conventional Commits (commitlint qua husky). Xem [CONTRIBUTING.md](CONTRIBUTING.md).

## Ngôn ngữ

Tiếng Việt là mặc định (không có tiền tố đường dẫn), tiếng Anh dưới `/en`. Chuỗi giao diện nằm ở `apps/dashboard/messages/{vi,en}/*.json`; múi giờ cố định `Asia/Ho_Chi_Minh`. Xem [docs/internationalization.md](docs/internationalization.md).

## Thêm component

```bash
pnpm dlx shadcn@latest add button -c apps/dashboard
```

Component shadcn vào `packages/ui/src/components/ui`, Hairline UI vào `packages/ui/src/components/hairline` (`pnpm --filter @workspace/ui hairline`). Ưu tiên Hairline; xem [docs/design-system.md](docs/design-system.md).

## Tài liệu

| Việc | Đọc |
|---|---|
| Thêm một tính năng từ đầu đến cuối | [docs/adding-a-feature.md](docs/adding-a-feature.md) |
| Cấu trúc thư mục, ranh giới ESLint | [docs/project-structure.md](docs/project-structure.md) |
| Tải dữ liệu, cache, mutation | [docs/data-fetching.md](docs/data-fetching.md) |
| Route, layout | [docs/routing-and-layouts.md](docs/routing-and-layouts.md) |
| Xác thực, phân quyền | [docs/authentication.md](docs/authentication.md), [docs/providers.md](docs/providers.md) |
| Giao diện, màu, khoảng cách | [docs/design-system.md](docs/design-system.md) |
| Hiệu năng | [docs/performance-optimization.md](docs/performance-optimization.md) |
| Nợ kỹ thuật | [docs/debt.md](docs/debt.md) |
