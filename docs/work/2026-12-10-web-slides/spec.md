# Spec: nội dung deck bảo vệ Web

Record: không có · Intent: [intent.md](intent.md) · Kiểm từ code ngày 2026-12-10, base `cbcd87b` (nextjs), `d87309a` (fastapi)

`NJ` = `wattprint-nextjs`, `D` = `NJ/apps/dashboard`, `FA` = `wattprint-fastapi`. Cột "Nguồn" để người dựng deck và người trả lời vấn đáp tra lại; không in lên slide.

## Khung trình bày

- 20 phút: 12 phút trình bày (17 slide chính, demo live 3 phút ở slide 16), 8 phút vấn đáp với slide dự phòng.
- Tiêu đề slide là tên chủ đề, không viết kiểu khẩu hiệu. Outline hiện hành: outline-v2.md. Mỗi slide một hình chính. Giọng của nhóm, tự tin; lựa chọn có chủ đích viết như quyết định (`docs/writing-standard.md`).
- Layout lấy từ `docs/course/slides/catalog.py`; tên hàm ghi ở cột "Layout".

## Approaches đã chọn

| Cách | Đánh đổi | Chọn |
|---|---|---|
| Kể theo 8 nhóm yêu cầu của đề | Dễ chấm, nhưng đọc như checklist, mất câu chuyện sản phẩm | Không |
| Kể theo mạch sản phẩm, lồng yêu cầu, có slide đối chiếu | Cần một slide bảng đối chiếu để giảng viên dò | **Có** |
| Demo live ở đầu | Có ngữ cảnh sớm, nhưng lỗi mạng ăn vào phần được chấm | Không; ảnh sản phẩm ở đầu, demo live ở cuối làm bước kiểm chứng |

## Slide chính

### Mở đầu và sản phẩm (2,5 phút)

| # | Tiêu đề | Nội dung đã kiểm | Nguồn | Layout |
|---|---|---|---|---|
| 1 | WattPrint | Đề tự chọn, nhóm 05, RIPT1411-20261-02, GV Ngô Văn Nhận; Giang B23DCCC055, Hà B23DCCC056, Trang B23DCCC160 | `FA/docs/course/phan-cong.md` | `cover` |
| 2 | Một công tơ, không biết thiết bị nào tốn điện | Nhà chỉ có số tổng ở tủ điện; đo từng thiết bị cần ổ cắm riêng | bài toán | `problem` |
| 3 | Tách điện từng thiết bị từ một đường đo | NILM: worker `nilm` chạy ensemble GRU (phát hiện bật/tắt) và NILMFormer (ước công suất); web hiện mỗi thiết bị kèm mức tin cậy cao/vừa/thấp bằng cột tín hiệu | `FA/services/core/app/modules/nilm/services/engine.py:9-48`; `D/features/energy/components/estimate-mark.tsx` | `solution` |
| 4 | Bốn vai trò dùng sản phẩm, một vai trò quản trị | Khách vãng lai (landing, "Xem nhà demo"); khách demo `viewer` (tài khoản Keycloak thật, tự xóa sau 24 giờ); thành viên `member` (mức chi tiết `full` hoặc `daily`); chủ nhà `owner`; `admin` realm gọi `GET /users`. Chín chức năng: tổng quan, thiết bị, hóa đơn, thống kê, cảnh báo, kế hoạch tiết kiệm, cài đặt và thành viên, riêng tư, trợ lý Wappi | `NJ/packages/auth/src/permissions.ts:8-49`; `FA/services/account/account_service/services/demo.py:48,257,308`; `routes/user.py:99-105`; 9 feature ở `D/features/*` | `table_slide` |
| 5 | Từ khách lạ đến câu trả lời của Wappi | Hành trình: landing → "Xem nhà demo" → tổng quan → thiết bị → cảnh báo → hỏi Wappi | luồng thật trên bản deploy | `user_flow` |
| 6 | Một giao diện, từ điện thoại đến desktop | Cùng màn hình trong khung trình duyệt và khung điện thoại; Wappi thành modal dưới 40rem | `D/features/copilot/components/copilot-panel.tsx:37,109` | `responsive` |

### Kiến trúc (1,5 phút)

| # | Tiêu đề | Nội dung đã kiểm | Nguồn | Layout |
|---|---|---|---|---|
| 7 | Kiến trúc C: Next.js trước, FastAPI sau một cổng Envoy | Hai app Next.js 16 (landing `web`, `dashboard`) trên Vercel → Envoy (kiểm JWT RS256 qua JWKS, `ext_authz` hỏi `account`) → `core`, `account`, `copilot`, `notification`; `text2sql` chỉ gọi nội bộ; worker `nilm`; Keycloak; hai DB `core-db`, `account-db`. FastAPI thay NestJS (giảng viên đã đồng ý) vì backend dùng chung với app di động và NILM bằng Python | `FA/envoy/envoy.yaml:86-87,215-257`; `FA/docker-compose.yml` | `layers` |
| 8 | Dữ liệu tách theo service, quan hệ rõ trong từng DB | ER 10 bảng trung tâm: `tb_users`, `tb_home_member` (account-db); `tb_home`, `tb_device`, `tb_meter`, `tb_series`, `tb_reading`, `tb_device_estimate`, `tb_bill` + `tb_tariff_version`, `tb_alert` (core-db). Nét đứt giữa hai DB: liên kết theo `home_id`, không có FK chéo. Kèm cây 9 feature, ranh giới do ESLint ép | agent backend mục 7; `D/eslint.config.js:8-27,86-148` | `text_image` (ER vẽ bằng diagram-design) |

### Quyết định kỹ thuật (2,5 phút)

| # | Tiêu đề | Nội dung đã kiểm | Nguồn | Layout |
|---|---|---|---|---|
| 9 | Zustand cho hội thoại, Context cho thứ ít đổi | Store Wappi tạo bằng factory, mỗi provider một store, giữ hội thoại, đồng ý, trạng thái hỏi; `adoptUser` làm mới store khi đổi người dùng. Thí nghiệm `ssr-leak.mjs`: store cấp module rò dữ liệu người trước, store theo provider không. Context: theme, sidebar, `DetailSheet`, panel Wappi | `D/features/copilot/store.ts:19-31,63-81`; `NJ/docs/course/web/evidence/ssr-leak.mjs`; `sidebar.tsx:22` | `compare` |
| 10 | Mỗi trang một chiến lược render | Landing: SSG + Metadata API, sitemap, robots, JSON-LD. Dashboard: PPR (`cacheComponents`), khung dựng sẵn, mỗi ô dữ liệu stream trong `<Suspense>` với skeleton riêng thay cho `loading.tsx` toàn trang. Wappi: khung PPR + hội thoại CSR (`next/dynamic`, `ssr: false`), trả lời qua SSE. Lỗi: `error.tsx`, `global-error.tsx`, `not-found.tsx`, `forbidden.tsx` | `D/next.config.ts:43`; `NJ/apps/web/app/sitemap.ts:9`, `robots.ts:9`; `structured-data.tsx:51`; `copilot-panel.tsx:16-22`; `D/app/api/copilot/chat/route.ts:35` | `render_table` |
| 11 | Hai nghiệp vụ vượt CRUD | Hóa đơn bậc thang: chia kỳ theo phiên bản biểu giá hiệu lực từng ngày, mỗi đoạn tính VAT theo thuế suất của nó, làm tròn từng bậc. Wappi: 17 công cụ dữ liệu (15 năng lượng + truy vấn dữ liệu + tìm tài liệu), chỉ chạy khi người dùng đồng ý, theo quyền của nhà | `FA/services/core/app/modules/billing/services/bill.py:34-130,261`; `FA/services/copilot/copilot_service/services/tools.py:249-275` | `statement` + sơ đồ |

### Chất lượng (2,5 phút)

| # | Tiêu đề | Nội dung đã kiểm | Nguồn | Layout |
|---|---|---|---|---|
| 12 | Ba lớp kiểm quyền, không chỉ ẩn nút | Ma trận 6 quyền × 4 mức (owner, member-full, member-daily, viewer). Lớp 1 `proxy.ts` chặn route và làm mới token; lớp 2 DAL `requirePermission` cạnh mỗi query và action; lớp 3 Envoy + `account` gắn danh tính, `core` chặn viewer ghi (403 `home_read_only`) và mức `daily` xem chi tiết | `NJ/packages/auth/src/permissions.ts:44-66`; `D/proxy.ts:35-86`; `D/lib/dal.ts:40-63`; `FA/services/core/app/modules/home/dependencies.py:17-61` | `rbac` |
| 13 | Mở hội thoại 240 tin nhanh gấp 7 lần | Virtualization (`useVirtualRows`): 3 916 → 550 ms, nút DOM 11 188 → 1 583, tác vụ dài nhất 2 082 → 242 ms (trung vị 3 lần, CPU chậm 4 lần). Lighthouse mobile 9 trang: hiệu năng 98–100, LCP ≤ 2,2 s, CLS 0. Cảnh báo phân trang ở server | `NJ/docs/course/web/evidence/perf/chat-runs.jsonl`, `sweep-after.jsonl`; `D/hooks/use-virtual-rows.ts:16` | `performance` |
| 14 | 470 test, độ phủ logic 91,76% | Web: dashboard 410 test / 82 file, `packages/auth` 38, landing 22. Độ phủ thư mục logic (`features/**/{math,schemas,actions,store,queries}.ts`, `lib/**`): lines 91,76%, statements 89,97%, branches 83,17%, functions 90,54% (ngưỡng 60%). Kiểu test: unit, component tương tác `userEvent` (7 file), bất đồng bộ có mock API (42 file). Backend: 174 file test pytest | chạy `pnpm turbo run test`, `vitest run --coverage` ngày 2026-12-10; `D/vitest.config.ts` | `pyramid` |
| 15 | Đủ tám nhóm yêu cầu của đề | Bảng 8 nhóm → slide; thêm Git (185 commit Conventional Commits, commitlint qua husky, CI lint/typecheck/test/build), `.env.example` ở hai app, triển khai Vercel | `NJ/commitlint.config.mjs`; `NJ/.github/workflows/ci.yml`; `apps/*/.env.example` | `table_slide` |

### Demo và kết (3,5 phút)

| # | Tiêu đề | Nội dung | Layout |
|---|---|---|---|
| 16 | Demo | Kịch bản bên dưới, trên https://wattprint-dashboard.vercel.app/ | `demo` |
| 17 | Ba người, ba mảng, một hệ thống | Giang: Wappi, tổng quan, thống kê, thiết bị (59,6% commit ba repo). Hà: hóa đơn, cài đặt (19,9%). Trang: cảnh báo, kế hoạch tiết kiệm (20,5%). Hướng phát triển: trang quản trị cho `admin`, nối nốt dữ liệu thật cho app di động, cập nhật cảnh báo thời gian thực | `FA/docs/course/phan-cong.md`; `node docs/course/web/evidence/contrib.mjs` | `team` |
| — | Hỏi đáp | | `qa_end` |

## Kịch bản demo (3 phút)

1. Landing → "Xem nhà demo" → vào dashboard dưới vai trò khách demo.
2. Tổng quan và thiết bị: mức tin cậy NILM từng thiết bị.
3. Khách demo không có nút ghi; chuyển sang phiên thành viên đã mở sẵn ở trình duyệt thứ hai, sửa một cảnh báo.
4. Cảnh báo: chuyển trang (`?page=2`).
5. Hỏi Wappi một câu, câu trả lời stream về kèm số liệu của nhà.
6. Thu cửa sổ về khổ điện thoại.

Dự phòng: video demo mở sẵn ở một tab.

## Slide dự phòng (vấn đáp)

| Chủ đề | Nội dung đã kiểm | Nguồn |
|---|---|---|
| TypeScript | `strict: true`; không `any` trong dashboard; generic tự viết `useDebouncedValue<T>`, `useVirtualRows<T>`, `resolve<T>`; `Partial`, `Record`, `Extract`, `ReturnType`; type guard `isExpectedDataError(e): e is ApiError`; DTO Zod parse ở `server.ts` | `NJ/packages/typescript-config/base.json:18`; `D/hooks/*.ts`; `D/lib/errors.ts:17`; `D/features/copilot/store.ts:7-84` |
| Compound Component | `DetailSheet` 8 phần chia một Context (độ rộng lưu `localStorage`); lý do: một API linh hoạt cho sheet một cột và hai cột | `D/components/shared/detail-sheet.tsx:69-281` |
| Luồng một request | RSC → DAL `requirePermission` → `apiFetch` (lỗi không 2xx thành `ApiError`, mất kết nối thành 503) → Envoy → service → Zod parse | `D/lib/http.ts:57-92` |
| Hợp đồng lỗi | Body `{detail, code}` dùng chung mọi service. 400 `invalid_grant`, 401 token sai, 403 `home_read_only`/`admin_required`, 404 `home_not_found`, 409 `demo_not_for_members`, 422 `validation_error` (chuẩn FastAPI/Pydantic cho dữ liệu sai kiểu); thêm 429, 503 `Retry-After` | `FA/libs/wattprint_common/wattprint_common/exceptions.py:34-158`; `FA/services/account/account_service/routes/demo.py:29,96` |
| Code-splitting, memo | `next/dynamic` cho panel Wappi và avatar; `useCallback` ở provider giữ tham chiếu cho thread; `useMemo` gom giá trị context | `copilot-panel.tsx:16`; `wappi-avatar.tsx:3`; `copilot-provider.tsx:195-406` |
| Khách demo | Tài khoản Keycloak thật, quyền `viewer` trên nhà mẫu; giới hạn 500 khách, 20/phút, 5/địa chỉ/phút; sweeper xóa sau 24 giờ, thử lại có backoff | `FA/services/account/account_service/services/demo.py:48-53,257-372` |
| Triển khai và CI | Vercel cho hai app; backend Docker Compose sau nginx của ript.vn; CI web: lint, typecheck, test, build | `NJ/.github/workflows/ci.yml` |

## Ảnh sản phẩm

- Chụp mới từ stack local (bản deploy hay ngắt sau vài giờ) bằng phiên khách demo, theme sáng. Không dùng ảnh trong `report/img`.
- Chụp đúng khổ viewport thật, không co giao diện: Puppeteer đặt viewport desktop 1440×900 và điện thoại 375×812, `deviceScaleFactor` 2 (mở rộng `docs/course/web/evidence/shot.mjs`). Không chụp từ pane trình duyệt của công cụ.
- Ghép ảnh vào khung trình duyệt và khung iPhone bằng `docs/course/slides/frames.py`, giữ nguyên tỉ lệ ảnh.
- Trang cần chụp: landing, tổng quan, thiết bị, cảnh báo, hóa đơn, Wappi (có câu trả lời).

## Areas of concern

1. **`loading.tsx`.** Đề mục 8 ghi "có loading.tsx/error.tsx". Code chọn `<Suspense>` từng ô thay cho `loading.tsx` (quyết định có tài liệu, `report/ch04` mục 4.2). Slide 10 trình bày như quyết định thiết kế. Nếu muốn khớp chữ của đề, thêm một `loading.tsx` cho nhóm route dashboard là thay đổi code riêng, cần đo lại để không phá static shell.
2. **Tài khoản thành viên cho demo.** Seed có sẵn `refit.house2.member@wattprint.local` và `refit.house2@wattprint.local` (mật khẩu `DEMO_PASSWORD` trong `wattprint-fastapi/.env.example`; `NJ/README.md:71-84`). Demo chạy trên stack local nếu bản deploy đang ngắt.
3. **Chú thích cũ.** `D/lib/http.ts:79` ghi RFC 7807, backend trả `{detail, code}`; code đọc `detail` nên chạy đúng. Sửa chú thích là lane S, ngoài phạm vi deck.
4. **Bản deploy hay ngắt.** Server host ngắt sau vài giờ. Ảnh chụp từ stack local (`docker compose` ở `wattprint-fastapi`, `pnpm dev` ở `wattprint-nextjs`); khách demo đã chạy được trên local ngày 2026-12-10. Trước buổi bảo vệ cần bật lại server hoặc demo trên local.
5. **Số liệu backend.** 174 file test đếm bằng glob, chưa chạy pytest; slide chỉ ghi số file.

## Để lại cho người dựng

Bố cục chi tiết trong từng layout, chọn icon, cách vẽ ER và sơ đồ kiến trúc (diagram-design, profile wattprint), lời nói kèm theo từng slide.
