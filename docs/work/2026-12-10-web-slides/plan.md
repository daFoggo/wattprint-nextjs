# Deck bảo vệ Web: plan

**Goal:** dựng lại `docs/course/web/slide-web-wattprint.pptx` từ đầu theo [spec.md](spec.md): 17 slide chính, 1 slide hỏi đáp, 7 slide dự phòng.

**Architecture:** `docs/course/web/slides/web.py` viết lại theo cách của `docs/course/slides/catalog.py`: import `ds` và `lib`, mỗi slide một hàm, danh sách `BUILD` quyết định thứ tự. Ảnh sản phẩm chụp mới bằng Puppeteer từ stack local, `frames.py` ghép khung, `ds.browser`/`ds.phone` đặt lên slide. Sơ đồ kiến trúc và ER vẽ bằng `ds.node`/`ds.edge`/`ds.boundary` để giữ một design system và sửa được trong PowerPoint.

**Tech stack:** Python 3.12 + `python-pptx==1.0.2` (uv script), `puppeteer-core` + Chrome, Microsoft Edge (frames.py), PowerPoint (embed-fonts, render).

**Spec:** [spec.md](spec.md) · Intent: [intent.md](intent.md)

## Global constraints

- Khung 1920×1080 px, cỡ chữ pt; chỉ dùng token và thành phần của `ds.py` (`frame`, `ledger`, `stat`, `rail`, `node`, `edge`, `pill`, `code`, `browser`, `phone`). Không thêm màu hay font ngoài `ds.py`.
- `ds.COURSE = "Lập trình Web nâng cao · RIPT1411-20261-02 · Nhóm 05"`.
- Tiêu đề slide là tên chủ đề, không viết kiểu khẩu hiệu; thứ tự slide theo outline-v2.md. Mọi số liệu lấy đúng từ spec; không lấy từ `report/`.
- Giọng tự tin theo `docs/writing-standard.md`: lựa chọn có chủ đích viết như quyết định; giới hạn chỉ ở slide 17.
- Ảnh chụp đúng khổ viewport thật, không co: desktop 1440×900, điện thoại 375×812, `deviceScaleFactor` 2. Không dùng ảnh trong `report/img`.
- Dòng nguồn (`source`) của mỗi slide ghi file hoặc lệnh đã kiểm, ngắn. Speaker notes ghi ý nói chính.
- Chỉ commit khi người dùng bảo.

## Review focus

1. Chữ tràn khung hoặc đè lên ảnh khi câu tiếng Việt dài hơn mẫu catalog: kiểm từng PNG render ở Task 6.
2. Ảnh chụp bị bắt khi skeleton còn đang tải hoặc trang lỗi: Task 1 chờ hết skeleton và log `innerWidth/scrollWidth`; kiểm bằng mắt từng ảnh.
3. Máy khác mở deck thiếu font Geist: Task 6 chạy `embed-fonts.ps1`.
4. Số trên slide lệch spec do gõ tay: Task 6 rà chéo từng số với spec.
5. Ảnh ghép khung bị kéo méo: `ds.browser`/`ds.phone` tính chiều cao theo tỉ lệ ảnh; không truyền chiều cao tự đặt.

## File structure

| File | Việc |
|---|---|
| `docs/course/web/evidence/shot.mjs` | Sửa: nhận thư mục ra và base cho landing, chụp 6 trang ở hai khổ mới |
| `docs/course/slides/frames.py` | Sửa: thư mục ảnh nguồn lấy từ tham số dòng lệnh, mặc định giữ nguyên |
| `docs/course/web/slides/img/h6-<id>-{desktop,375}.png` | Tạo: ảnh chụp mới |
| `docs/course/slides/assets/frames/{browser,phone}-<id>.png` | Ghi đè: ảnh đã ghép khung |
| `docs/course/web/slides/web.py` | Viết lại từ đầu |
| `docs/course/web/slide-web-wattprint.pptx` | Xóa bản cũ, build lại |

## Task 1: Ảnh sản phẩm đúng khổ

**Files:** sửa `docs/course/web/evidence/shot.mjs`, `docs/course/slides/frames.py:17,59-62`; tạo `docs/course/web/slides/img/`.

**Interfaces.** Produces: `img/h6-{landing,tong-quan,thiet-bi,canh-bao,hoa-don,wappi}-desktop.png` (2880×1800) và `img/h6-{tong-quan,thiet-bi,canh-bao,wappi}-375.png` (750×1624); `assets/frames/browser-<id>.png`, `assets/frames/phone-<id>.png`. Task 2–4 gọi `browser(d, IMG / "h6-<id>-desktop.png", ...)` và `phone(d, IMG / "h6-<id>-375.png", ...)` với `IMG = HERE / "img"`.

- [ ] Cài `puppeteer-core` vào thư mục tạm ngoài repo (`npm i puppeteer-core` trong scratchpad), chạy script với `NODE_PATH` trỏ tới đó.
- [ ] Sửa `shot.mjs`:
  - `node shot.mjs <dashboardBase> <landingBase> <outDir>`.
  - Viewport `desktop` `{width:1440,height:900,deviceScaleFactor:2}`, `375` `{width:375,height:812,deviceScaleFactor:2,isMobile:true,hasTouch:true}`.
  - Thêm trang `hoa-don` (`/vi/dashboard/bill`) và `landing` (`<landingBase>/vi`, chỉ desktop).
  - Theme sáng.
  - Trước khi chụp, chờ không còn phần tử skeleton (`[data-slot=skeleton]` hoặc `.animate-pulse`).
- [ ] Chạy `node shot.mjs http://localhost:11092 http://localhost:11091 D:/Dev_Projects/project-wattprint/wattprint-nextjs/docs/course/web/slides/img`. Kết quả đúng: mỗi dòng log có `innerWidth/scrollWidth` bằng nhau, và đủ 10 file với kích thước như trên.
- [ ] Mở từng ảnh xem bằng mắt: có dữ liệu, không skeleton, không lỗi. Câu trả lời Wappi hiện đủ.
- [ ] Sửa `frames.py`: `IMG = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parent / "web" / "report" / "img"`.
- [ ] Chạy `uv run frames.py ../web/slides/img` trong `docs/course/slides`. Kết quả đúng: in danh sách có `browser-landing.png`, `browser-hoa-don.png`, `phone-wappi.png`.

## Task 2: Khung deck, slide 1–6

**Files:** viết lại `docs/course/web/slides/web.py`; xóa `docs/course/web/slide-web-wattprint.pptx`.

**Interfaces.**
- Consumes: ảnh của Task 1; `ds.frame(d, eyebrow, title, source, notes)` và các thành phần khác của `ds`; `lib.Deck`.
- Produces: `BUILD: list[Callable[[Deck], None]]`. Mỗi slide là một hàm `def s01_cover(d)` đến `def s17_team(d)`, `def qa(d)`, và `def b1_typescript(d)` đến `def b7_deploy(d)`. `__main__` build, `assert len(deck.prs.slides._sldIdLst) == 25`, rồi lưu ra `HERE.parent / "slide-web-wattprint.pptx"`.

Header uv script giống `catalog.py` (`python-pptx==1.0.2`, `pillow`). Dòng import: `sys.path.insert(0, str(Path(__file__).parents[2] / "slides"))` rồi `import ds; from ds import *; from lib import Deck, P, R`.

| Hàm | Mẫu catalog | Nội dung riêng |
|---|---|---|
| `s01_cover` | `cover` | Tên đề, nhóm 05, ba thành viên có mã SV, GV |
| `s02_problem` | `problem` | Một công tơ tổng → nhiều thiết bị không biết số |
| `s03_solution` | `solution` | NILM: GRU phát hiện bật/tắt, NILMFormer ước công suất; ảnh `phone-tong-quan` cho thấy mức tin cậy |
| `s04_roles` | `table_slide` | Bảng 5 vai trò × việc làm được; dòng dưới liệt kê 9 chức năng |
| `s05_journey` | `user_flow` | 6 bước: landing → Xem nhà demo → tổng quan → thiết bị → cảnh báo → Wappi, mỗi bước một ảnh `browser-*` nhỏ |
| `s06_responsive` | `responsive` | `browser-tong-quan` + `phone-tong-quan`, nhãn "≥ 1024" và "375" |

- [ ] Xóa pptx cũ, viết khung và 6 hàm, tạm sửa assert thành `== 6`.
- [ ] `uv run web.py` trong `docs/course/web/slides`. Kết quả đúng: in đường dẫn pptx và số `6`.

## Task 3: Slide 7–11 (kiến trúc, quyết định)

**Files:** sửa `web.py`.

| Hàm | Mẫu catalog | Nội dung riêng |
|---|---|---|
| `s07_architecture` | `architecture` + `layers` | `boundary` "Vercel" chứa `node` web và dashboard. `node` Envoy (JWT JWKS, ext_authz). Bốn `node` service: core, account, copilot, notification. `node` text2sql (nội bộ) và worker nilm. `node` Keycloak và hai kho core-db, account-db. Thẻ `rail` "Vì sao FastAPI": dùng chung với app di động và NILM Python |
| `s08_data` | `text_image` | ER 10 bảng bằng `node` kind `store`. Hai `boundary` "account-db" và "core-db". Một `edge` nét đứt (dash) nối `tb_home_member` với `tb_home`, nhãn "home_id, không FK". Bên phải là cây 9 feature trong khung `code` |
| `s09_state` | `compare` | Hai cột Zustand và Context; một dòng `stat`: thí nghiệm `ssr-leak.mjs` cho kết quả store cấp module rò dữ liệu, store theo provider thì không |
| `s10_render` | `render_table` | 4 dòng `ledger`: Landing SSG; Dashboard PPR + `<Suspense>` từng ô; Wappi khung PPR + CSR + SSE; Trang lỗi gồm `error`, `global-error`, `not-found`, `forbidden` |
| `s11_hard` | `statement` | Hai khối: (1) hóa đơn bậc thang, kỳ chia theo phiên bản biểu giá, VAT riêng từng đoạn, sơ đồ 3 đoạn; (2) Wappi 17 công cụ, chạy khi đã đồng ý, theo quyền của nhà |

- [ ] Viết 5 hàm, sửa assert thành `== 11`, chạy `uv run web.py`. Kết quả đúng: in `11`.

## Task 4: Slide 12–17, hỏi đáp

**Files:** sửa `web.py`.

| Hàm | Mẫu catalog | Nội dung riêng |
|---|---|---|
| `s12_rbac` | `rbac` | Ma trận 6 quyền × 4 cột (owner, member-full, member-daily, viewer), đúng bảng của spec. `rail` ba lớp: `proxy.ts`, DAL `requirePermission`, Envoy + account → core 403 |
| `s13_perf` | `performance` | Ba `stat`: 550 ms (trước 3 916), 1 583 node (trước 11 188), 242 ms (trước 2 082). `ledger` kỹ thuật: `next/dynamic`, `useCallback`/`useMemo`, phân trang server, `useVirtualRows`. `rail` Lighthouse 9 trang 98–100 |
| `s14_tests` | `pyramid` | Tháp: unit, component `userEvent` (7 file), bất đồng bộ có mock API (42 file). Ba `stat`: 470 test, 91,76% lines, 174 file pytest. Phần chú thích ghi phạm vi độ phủ |
| `s15_coverage` | `table_slide` | `ledger` 8 dòng: nhóm yêu cầu → slide → điểm chính. Một dòng "Ngoài ra" nêu Git 185 commit, commitlint, CI, `.env.example`, Vercel |
| `s16_demo` | `demo` | 6 bước kịch bản, URL local và URL deploy, ghi "video dự phòng" |
| `s17_team` | `team` | Ba người, mảng phụ trách, % commit; dải dưới ghi hướng phát triển: trang quản trị, dữ liệu thật cho app di động, cảnh báo thời gian thực |
| `qa` | `qa_end` | |

- [ ] Viết 7 hàm, sửa assert thành `== 18`, chạy `uv run web.py`. Kết quả đúng: in `18`.

## Task 5: Slide dự phòng

**Files:** sửa `web.py`. Eyebrow của mỗi slide bắt đầu bằng "Dự phòng /".

| Hàm | Mẫu catalog | Nội dung riêng |
|---|---|---|
| `b1_typescript` | `code_walk` | Đoạn `isExpectedDataError(e): e is ApiError` và chữ ký `useVirtualRows<T>`; `rail` strict, không any, utility type |
| `b2_compound` | `code_walk` | Cây 8 phần của `DetailSheet` và Context chung |
| `b3_request` | `sequence` | RSC → DAL → `apiFetch` → Envoy → service → Zod |
| `b4_errors` | `contract` | Body `{detail, code}` mẫu; `ledger` các mã 400, 401, 403, 404, 409, 422, 429, 503 với `code` |
| `b5_splitting` | `stat_row` hoặc `ledger` | `next/dynamic` (2 chỗ), `useCallback` ở provider, `useMemo` context |
| `b6_guest` | `timeline` | Bấm nút → tạo tài khoản Keycloak → gắn `viewer` → dùng 24 giờ → sweeper xóa; giới hạn 500, 20/phút, 5/địa chỉ |
| `b7_deploy` | `release_gate` | CI: lint → typecheck → test → build; deploy Vercel; backend Docker Compose |

- [ ] Viết 7 hàm, sửa assert về `== 25`, chạy `uv run web.py`. Kết quả đúng: in `25`.

## Task 6: Font, render, kiểm bằng mắt

- [ ] Trong `docs/course/slides`, chạy `.\embed-fonts.ps1 ..\web\slide-web-wattprint.pptx`. Kết quả đúng: không lỗi.
- [ ] Render ra PNG bằng PowerPoint: `uv run python -c "from verify import render; ..."` (hàm `render(src, out)` của `verify.py`) ra scratchpad.
- [ ] Mở từng ảnh trong 25 PNG. Kiểm: chữ không tràn hay đè ảnh, tiêu đề tối đa 2 dòng, ảnh không méo, số khớp spec. Sửa rồi build lại tới khi sạch.
- [ ] Stop hook verify của repo xanh (`pnpm check`), vì không đụng code app.

## Review (sdlc)

- Ngân sách: R1 full (Opus) trên package từ base `cbcd87b`, tối đa hai vòng scoped.
- Không dùng verifier: deck không có hành vi chạy được. Phần kiểm bằng mắt ở Task 6 thay cho verifier.
- Lưu kết quả vào `review.md`.

## Ghi chú cho người dựng

- Giang trình bày toàn bộ deck (người dùng chốt 2026-12-10). Speaker notes chỉ ghi ý nói chính, không ghi tên người.
- Build chạy inline theo sdlc.json, không dùng subagent.
