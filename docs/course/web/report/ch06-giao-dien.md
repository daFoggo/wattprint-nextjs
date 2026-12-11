# Chương 6. Giao diện

## 6.1 Các màn hình chính

Dashboard dùng Tailwind với bộ thiết kế riêng (token màu, thang khoảng cách 7 bậc, breakpoint `sm`/`md`/`lg`, `docs/design-system.md`) và thành phần Hairline UI. Hình 6.1 chụp bốn màn hình trên giao diện thật với nhà demo "REFIT House 2", chủ đề tối, ở máy tính 1 440 px và điện thoại 375 px. Cách giao diện thích ứng:

- **Điều hướng.** Ở 1 440 px thanh bên cố định. Ở 375 px nó thu lại sau nút "Ẩn/hiện thanh bên" và nội dung chiếm hết chiều ngang.
- **Bố cục.** Trang Cảnh báo hai cột ở máy tính, một cột dọc ở điện thoại.
- **Bảng.** Trên web, danh sách thiết bị có sáu cột và đường xu hướng ở khổ máy tính. Ở khổ điện thoại, mỗi hàng hiện tên, trạng thái và chi phí ước tính.
- **Wappi.** Sau khi đồng ý cho Wappi gửi câu hỏi tới dịch vụ AI ngoài, ảnh cho thấy câu hỏi "Thiết bị nào tốn điện nhất?", câu trả lời, biểu đồ theo thiết bị và nhãn "Ước tính" (số liệu theo thiết bị là ước tính NILM).

![Hình 6.1 Bốn màn hình chính ở 1 440 px và 375 px](img/h6-hinh.png)

## 6.2 Cách chụp

Nhóm chụp bằng Puppeteer (1 440 × 1 000 và 375 × 812, tỉ lệ điểm ảnh 2 ở điện thoại) trên bản production, đăng nhập khách demo bằng luồng nút bấm; với Wappi, script đồng ý, gửi một câu hỏi và đợi trả lời xong mới chụp. Ở cả tám ảnh `scrollWidth` bằng `innerWidth`, nên không có cuộn ngang. Ảnh 375 px là giả lập viewport trên Chrome.
