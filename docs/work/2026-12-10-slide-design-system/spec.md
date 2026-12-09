# Slide design system cho các môn học

Lane M: thêm thư viện thành phần và một deck mẫu trong `docs/course`, không đụng app.

## Mục tiêu

Một deck mẫu (`slides-catalog.pptx`) chứa toàn bộ design system và các kiểu slide, để duyệt một lần rồi dùng lại cho Web, SOA, Mobile, BA, QA. Deck mở bằng 3 slide giới thiệu sản phẩm (bìa, bài toán, giải pháp). Ban đầu định giữ y hệt deck AI26. Sau khi xem bản mẫu, user cho làm lại cả 3 slide theo hệ mới để không bám thiết kế cũ.

## Hướng thiết kế: "sổ tay kỹ thuật một mực"

Rút từ bốn nguồn:

| Nguồn | Lấy gì |
|---|---|
| Gamma "Exploded View" | Một màu mực đậm làm chủ thể. Tint nhạt làm ngữ cảnh, hairline xám làm cấu trúc. Tiêu đề treo trên một hairline chạy hết khổ. Callout mono nối vào chi tiết bằng đường dẫn có chấm. |
| Gamma "Isoflow" | Đĩa số chỉ dùng khi thứ tự là thật. Connector chỉ ngang và dọc. Lật sang nền nhạt để đánh dấu một bước ngoặt trong câu chuyện. |
| Gamma "One Sheet" | Bảng BA một slide: canvas, swimlane, service blueprint, stakeholder map. Nhãn mono dạng "01 / KÊNH". Mỗi bảng có một module "đọc trước". |
| Notion /dev | Khối terminal và code đặt trên nền mực đặc. Sơ đồ fan-in/fan-out có nút giữa đặc màu, các nút xung quanh nhạt. Đường kẻ nét đứt kiểu bản vẽ. |
| wattprint-expo `DESIGN.md` | Bảng màu emerald và neutral. Mỗi họ chữ một việc. Số liệu luôn dùng Geist Mono. |
| skill diagram-design | Tối đa 9 nút và 12 mũi tên. Tối đa 2 điểm nhấn. Lưới 4px. Không bóng đổ. |

**Quy tắc lõi**

- Màu nhấn duy nhất là emerald. Trên mỗi slide, chỉ một thứ được tô đặc: chủ thể của slide.
- Không dùng bóng đổ hay gradient. Bo góc từ 8px trở xuống.

## Token

**Màu** (lấy từ expo `tokens.css`):

| Vai trò | Hex | Dùng cho |
|---|---|---|
| ink | `0E2019` | Chữ chính, nền tối (bìa, chương, kết) |
| ink-2 | `3A4641` | Chữ phụ đậm |
| muted | `656C68` | Chú thích, nguồn |
| rule | `E0E3E1` | Hairline, viền thẻ |
| paper | `FFFFFF` / `F4F4F4` | Nền slide / nền khối |
| brand | `0A9B54` | Khối đặc, cột chart, đĩa số |
| brand-text | `067A46` | Chữ màu thương hiệu, số lớn |
| tint | `E2F7E8` / `F1FCF4` | Nền khối nhấn nhẹ, hàng được chọn |
| grid | `658ED0` | Nguồn ngoài, hệ thống bên thứ ba (hạn chế) |
| warn / error | `965800` / `C8281E` | Chỉ cho trạng thái: rủi ro, bug |

**Chữ**: đã nhúng và kiểm tra đủ dấu tiếng Việt.

| Vai trò | Font | Cỡ (pt) |
|---|---|---|
| Display / tiêu đề | Geist SemiBold, tracking -1 | 44–54 |
| Thân bài | Geist | 18–22 |
| Eyebrow, nhãn, mã | Geist Mono Medium, chữ hoa, tracking +2 | 12–14 |
| Số liệu lớn | Geist Mono Medium | 48–96 |
| Số trong bảng hoặc chart | Geist Mono | 14–18 |
| Câu tuyên bố, trích dẫn, lời Wappi | Geist Serif | 40–64 |

Geist Serif chỉ xuất hiện tối đa một dòng trên một slide: slide tuyên bố, phụ đề chương, lời người dùng và lời chào của Wappi.

**Lưới**:

- Khung 1920×1080, lề 96, lưới 12 cột với gutter 24. Mọi kích thước là bội số của 8, riêng sơ đồ dùng lưới 4.
- Đầu slide: eyebrow mono ở y=64, tiêu đề ở y=96, nội dung từ y=240; khoảng trắng tách đầu slide, không kẻ hairline.
- Hairline chỉ dùng cho hàng bảng dữ liệu, lưới biểu đồ và trục route/timeline. Thẻ dùng nền hoặc viền, không cả hai; danh sách cách nhau bằng khoảng trắng.
- Cỡ chữ tối thiểu trên khổ 20 inch: nhãn mono 13 pt, dòng nguồn 14 pt, thân bài 17 pt.
- Chân slide: dòng nguồn ở y=984, rồi ở y=1020 là mã môn và nhóm (mono, `ds.COURSE`, mỗi deck tự gán) bên trái và số trang tự đếm bên phải. Logo PTIT và RIPT nằm ở góc trên phải.

## Thành phần (`ds.py`, xây trên `lib.py`)

`frame` (eyebrow, tiêu đề, logo, chân), `footer`, `logos`, `disc` (đĩa số, nhận số hoặc chuỗi như "R1"; route và timeline là đĩa trên một hairline), `bar`, `stat` (số mono kèm nhãn), `card` (thẻ phẳng, viền hairline), `rail` (cột ghi chú cạnh chart), `ledger` (bảng hairline, một hàng tint), `pill` (trạng thái), `code` (khối terminal), `browser` và `phone` (ảnh sản phẩm trong khung trình duyệt và iPhone 14 Pro, dựng sẵn bằng `frames.py` từ devices.css), `callout` (đường dẫn có chấm), `node` và `edge` (sơ đồ native, connector vuông góc).

Sơ đồ vẽ bằng shape native của PowerPoint nên sửa được ngay trong file, nhưng tuân theo luật của diagram-design.

## Danh mục slide (59, theo `catalog.py`)

| Phần | Slide |
|---|---|
| A. Giới thiệu | Bìa, bài toán, giải pháp, làm lại theo hệ mới |
| B. Design system | Màu và vai trò, thang chữ, lưới và khoảng cách, bảng thành phần, ngữ pháp sơ đồ |
| C. Dùng chung | Mục lục dạng route, chương (số outline), tuyên bố (serif), một con số lớn, hàng số liệu, chữ + ảnh, so sánh A/B, bảng ledger, chart + rail, timeline, vai trò nhóm, trích dẫn người dùng, đọc code, demo/QR, tài liệu tham khảo. Slide cảm ơn đóng deck. |
| D. Web | Kiến trúc tầng, bảng chiến lược render, ma trận RBAC, hiệu năng (Lighthouse), màn hình có chú thích (desktop và 375) |
| E. SOA | Bản đồ service (gateway fan-out), sequence diagram, deployment, hợp đồng API, SLA và quan sát hệ thống |
| F. Mobile | Hàng 4 điện thoại, user flow giữa các màn, ma trận trạng thái (offline, rỗng, lỗi), ma trận thiết bị test |
| G. BA | Stakeholder map, swimlane quy trình, use case, user story map, ma trận truy vết yêu cầu, lean canvas, user journey |
| H. QA | Tháp kiểm thử, phạm vi test plan, vòng đời bug (state machine), heatmap độ phủ, xu hướng lỗi theo mức độ, ma trận rủi ro, bảng test case, cổng chất lượng trước release |

Dữ liệu trong các mẫu là số thật của WattPrint nếu có. Chỗ nào là minh họa thì ghi rõ "minh họa" ở chân slide.

## Cấu trúc file

Bộ công cụ nằm ở `docs/course/slides/`, dùng chung cho mọi môn. Deck của từng môn nằm ở `docs/course/<môn>/slides/`. Bản mẫu cũ `sample.py` và `slide-mau-design-system.pptx` đã xóa, catalog thay thế. Thêm `ds.py` (token và thành phần) và `catalog.py` (deck mẫu). Font được nhúng bằng `embed-fonts.ps1` (PowerPoint COM, `SaveAs` với `EmbedTrueTypeFonts`), chạy sau mỗi lần build.

## Areas of concern

- **Font trên máy khác**: phải nhúng font thì máy chấm mới thấy đúng Geist. Phải kiểm tra file sau khi nhúng trên một máy chưa cài font, hoặc kiểm tra `ppt/fonts/*` có đủ các họ font.
- **Render cũ dùng font thay thế**: trước 2026-12-10, máy này chưa nạp Geist, nên mọi render của `final.py` và `web.py` dùng font thay thế. Phép so pixel 0,000 % ở phase 1 so hai bản cùng font thay thế, vẫn đúng như một phép so tương đối. Geist rộng hơn Arial, nên phải soát lại `web.py` xem có tràn chữ không.
