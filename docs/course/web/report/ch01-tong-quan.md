# Chương 1. Tổng quan và bản đồ yêu cầu

## 1.1 Đề tài và vai trò người dùng

**Bài toán.** Một hộ gia đình chỉ có một công tơ thông minh ở tủ điện tổng, đo tổng công suất cả nhà. Chủ nhà không biết điều hòa, máy giặt hay tủ lạnh dùng bao nhiêu điện; ổ cắm đo từng thiết bị thì tốn tiền và không gắn được vào đèn hay điều hòa treo tường. WattPrint giải quyết bằng **NILM** (Non-Intrusive Load Monitoring, giám sát tải không xâm lấn): từ một đường công suất tổng, mô hình ở backend tách ra thiết bị nào đang chạy và mỗi thiết bị tốn bao nhiêu kWh, không cần cảm biến riêng. Kết quả là ước tính, nên giao diện luôn gắn nhãn mức tin cậy (hình 6.1).

**Phần web.** Chủ nhà nhận kết quả đó qua web: điện năng từng thiết bị, hóa đơn bậc thang theo kỳ, cảnh báo bất thường (ví dụ điện nền ban đêm tăng), kế hoạch tiết kiệm và trợ lý Wappi trả lời bằng ngôn ngữ tự nhiên từ chính dữ liệu của nhà. NILM chạy ở backend FastAPI; báo cáo này nói về ứng dụng web quanh nó, theo kiến trúc C (Next.js App Router, FastAPI, Keycloak; chương 2). Đây là **đề tự chọn** (mục 4 của đề), điều kiện tối thiểu đạt như sau:

| Điều kiện | WattPrint |
|---|---|
| Từ 3 vai trò, tính cả khách chưa đăng nhập | 5 vai trò (bảng 1.1) |
| Từ 5 thực thể có quan hệ | Hơn 5 bảng quan hệ (hình 2.2) |
| Một nghiệp vụ khó ngoài CRUD | Phân tách điện từng thiết bị từ công tơ tổng (NILM); hóa đơn bậc thang có VAT đổi giữa kỳ; trợ lý Wappi trả lời bằng dữ liệu của nhà |

| Vai trò | Làm được gì |
|---|---|
| Khách vãng lai | Xem trang giới thiệu (vi/en), đăng nhập, bấm "Xem nhà demo" để vào dưới vai trò khách demo |
| Khách demo (`viewer`) | Xem toàn bộ số liệu của nhà mẫu, không ghi được; tự xóa sau 24 giờ |
| Thành viên (`member`) | Xem số liệu của nhà mình (mức `full`: có theo giờ và luồng trực tiếp; mức `daily`: chỉ theo ngày); sửa cảnh báo, tạo kế hoạch, hỏi Wappi |
| Chủ nhà (`owner`) | Mọi quyền của thành viên, cộng sửa nhà, mời và quản lý thành viên, xóa lịch sử |
| Quản trị (`admin`, realm) | Gọi `GET /users` ở backend; dashboard chưa có trang cho vai trò này |

Bảng 1.1. Năm vai trò người dùng.

Chức năng đã làm: tổng quan, thiết bị (ước tính NILM), hóa đơn và dự báo, thống kê, cảnh báo (có phân trang), kế hoạch tiết kiệm, riêng tư và quản lý thành viên, cài đặt nhà, trợ lý Wappi (chat SSE). **Chưa hoàn thành:** trang quản trị cho `admin`, một phần màn hình ứng dụng di động Expo còn dữ liệu giả, và bước nộp bài (video, liên kết triển khai); đầy đủ ở mục 8.2.

## 1.2 Bản đồ yêu cầu

| # | Nhóm yêu cầu của đề | Trạng thái | Chương | Điểm chính |
|---|---|---|---|---|
| 1 | TypeScript | Có | 2.3 | `strict: true`; không `any` trong mã nhóm; generic, utility type, type guard; kiểu suy từ Zod |
| 2 | Kiến trúc và pattern React | Có | 2.2, 4.2 | Thư mục theo 9 feature, ESLint ép ranh giới; 2 hook generic; component ghép phần (Compound) ở 7 tệp, trong đó `DetailSheet` 8 phần do nhóm viết |
| 3 | Quản lý state | Có | 4.1 | Zustand cho hội thoại Wappi, Context cho theme và sidebar; thí nghiệm rò state khi SSR |
| 4 | Hiệu năng | Có | 5.1 đến 5.3 | Code-splitting, phân trang, virtualization; Lighthouse hiệu năng 98–100 ở cả 9 trang; chat Wappi mở 3 916 → 550 ms |
| 5 | Kiểm thử | Có | 5.4 | 480 test, độ phủ logic chính 91,76% (đề: 50%) |
| 6 | Xác thực và phân quyền | Có | 3 | Keycloak OIDC; ma trận 4 cột quyền; 3 lớp bảo vệ |
| 7 | Backend và API | Có | 2.3 | Zod ở web, Pydantic ở FastAPI; mã 401, 403, 404, 409, 422; lỗi `{code, detail}` |
| 8 | Render và SEO | Có | 4.3 | SSG, PPR, CSR theo từng trang; Metadata API, sitemap, robots, JSON-LD |

Bảng 1.2. Trạng thái của tám nhóm yêu cầu kỹ thuật.

Phần "ngoài ra" của đề: Git có 179 commit Conventional Commits ở repo Web (798 ở ba repo, chia ở chương 7) và commit thẳng `main` (**có**); `.env.example` có ở `apps/dashboard` và `apps/web`, không commit secret (**có**); dùng được trên điện thoại có ảnh 375 px giả lập viewport, không cuộn ngang (**có**, chương 6); README hướng dẫn cài đặt và nạp dữ liệu mẫu, kèm tài khoản demo cho từng vai trò (**có**); triển khai: web `wattprint-web.vercel.app`, dashboard `wattprint-dashboard.vercel.app`, backend sau `api-wattprint.ript.vn` và `auth-wattprint.ript.vn` (**có**; ngày 09/12/2026 web trả 200, dashboard chuyển hướng 307 sang đăng nhập, API trả 401 khi chưa có token).
