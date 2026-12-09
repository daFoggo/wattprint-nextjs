# Chương 6. Giao diện

## 6.1 Các màn hình chính

Đáp ứng mục f của đề (giao diện dùng được trên điện thoại).

Dashboard dùng Tailwind với bộ thiết kế riêng (token màu, thang khoảng cách 7 bậc, breakpoint `sm`/`md`/`lg`, quy tắc trong `docs/design-system.md`) và thành phần Hairline UI; kích thước thành phần đi qua prop, không dùng giá trị Tailwind tùy ý. Ảnh dưới chụp bốn màn hình ở hai bề rộng: máy tính 1 440 px và điện thoại 375 px. Mọi ảnh là giao diện thật chạy với nhà demo "REFIT House 2" của một khách demo, chủ đề tối.

![Hình 6.1 Tổng quan và Cảnh báo, máy tính 1 440 px (trái) và 375 px (phải)](img/h6-hinh1.png)

![Hình 6.2 Thiết bị và Wappi, máy tính 1 440 px (trái) và 375 px (phải)](img/h6-hinh2.png)

Cách thích ứng, đọc từ ảnh:

- **Điều hướng.** Ở 1 440 px thanh bên cố định hiện đầy đủ mục, nhà đang chọn và tài khoản. Ở 375 px thanh bên thu lại sau nút "Ẩn/hiện thanh bên", nội dung chiếm hết chiều ngang, nút "Hỏi Wappi" vẫn ở góc.
- **Bố cục.** Trang Cảnh báo là hai cột (đã xảy ra, đang bật) ở máy tính; ở điện thoại các khối xếp thành một cột dọc.
- **Bảng.** Danh sách thiết bị là bảng bảy cột có đường xu hướng ở máy tính; ở điện thoại mỗi thiết bị thành một hàng gọn gồm tên, trạng thái và chi phí tháng.
- **Wappi.** Hộp thoại xin đồng ý gửi dữ liệu cho dịch vụ AI bên ngoài hiện trước khi trò chuyện, trên cả hai bề rộng; khách demo mới chưa đồng ý nên ảnh chụp dừng ở bước này. Đây là hành vi đúng của tính năng riêng tư, không phải lỗi.

Một số mục trong ảnh cần đọc đúng: số liệu theo thiết bị trong "Điện năng theo thiết bị" là *ước tính* NILM từ công tơ tổng (nhãn "Ước tính · tin cậy thấp" hiện ngay trên giao diện), chứ không đo riêng từng thiết bị. Nhà demo "REFIT House 2" là dữ liệu mẫu, không phải nhà của người dùng nào. Chữ "N" tròn ở góc dưới phải là chỉ báo của chế độ phát triển Next.js, vì ảnh chụp từ máy dev.

## 6.2 Cách chụp và giới hạn

Đáp ứng yêu cầu bằng chứng giao diện điện thoại.

Ảnh chụp bằng `puppeteer-core` điều khiển Chrome đã cài, đăng nhập khách demo bằng đúng luồng nút bấm (`/vi/sign-in` → "Xem nhà demo" → "REFIT House 2"), viewport 1 440 × 900 và 375 × 812 (hệ số 2, chế độ điện thoại, có cảm ứng). Lý do không dùng công cụ trình duyệt Claude in Chrome như dự định: cửa sổ Chrome đang chạy ở chế độ phóng to, `resize_window` không đổi `innerWidth` (vẫn 1 707) và một cửa sổ popup bị chặn. Script chụp là `docs/course/web/evidence/shot.mjs` (chạy lại: `npm i puppeteer-core` ở một thư mục ngoài repo, sửa `out` rồi `node shot.mjs` khi dashboard chạy ở cổng 11092); cùng một phiên mỗi bề rộng, chờ 2,5 giây sau khi mạng rỗi để các ô stream xong. Kiểm tra tràn ngang: ở cả tám trang chụp, `scrollWidth` bằng `innerWidth` (1 440/1 440 và 375/375), nên không có cuộn ngang.

Giới hạn trung thực:

- Chỉ chụp bốn màn hình và một chủ đề (tối); chưa chụp chủ đề sáng, các trang Hóa đơn, Kế hoạch, Cài đặt và màn đăng nhập ở 375 px.
- Chưa có kiểm thử tự động cho điện thoại: bộ e2e Playwright chỉ cấu hình trình duyệt desktop (`apps/dashboard/playwright.config.ts`).
- Chưa thử trên máy thật. Ảnh 375 px là giả lập viewport trong Chrome, không phải màn hình điện thoại.
- Ứng dụng di động `wattprint-expo` là một phần của hệ thống nhưng không thuộc đề Web; phần Hóa đơn và Thiết bị của nó chỉ đọc API thật, chưa chạy trên điện thoại trong phạm vi báo cáo này.
