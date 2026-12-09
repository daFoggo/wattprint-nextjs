# Intent: deck bảo vệ môn Lập trình Web nâng cao

Record: không có
Base: wattprint-nextjs `cbcd87b`, wattprint-fastapi `d87309a`

## Vấn đề

Deck Web cũ bám theo báo cáo 20 trang nên thiếu thông tin về sản phẩm, và ảnh lấy từ báo cáo bị cắt. Nhóm cần một deck mới làm từ đầu cho buổi bảo vệ.

## Kết quả mong muốn

- Buổi bảo vệ dài 20 phút: khoảng 12 phút trình bày, 8 phút vấn đáp.
- 17 slide chính kể theo mạch: vấn đề → sản phẩm → kiến trúc → quyết định kỹ thuật → chất lượng → demo live → kết.
- Demo live đặt sau phần chất lượng, dùng để kiểm chứng các khẳng định đã nói. Video demo dùng làm phương án dự phòng.
- Có slide dự phòng cho vấn đáp, để mỗi thành viên giải thích được code mình phụ trách.
- Deck phủ đủ 8 nhóm yêu cầu và mục a–h của đề (`docs/course/web/de-bai-web.pdf`), lồng vào mạch kể.

## Ràng buộc

- Dùng design system và layout trong `docs/course/slides/slides-catalog.pptx` (`lib.py`, `ds.py`). Viết deck ở `docs/course/web/slides/web.py`.
- Mọi số liệu và khẳng định phải kiểm từ code và dịch vụ đang chạy. Không lấy từ báo cáo cũ khi chưa kiểm lại.
- Ảnh sản phẩm phải chụp lại từ https://wattprint-dashboard.vercel.app/ và ghép vào khung trình duyệt hoặc khung điện thoại (`frames.py`). Không dùng ảnh cắt từ báo cáo.
- Văn phong theo `docs/writing-standard.md`: ít chữ, mỗi slide một hình chính, tiêu đề slide là tên chủ đề, không viết kiểu khẩu hiệu (người dùng sửa 10/12), giọng của nhóm.
- Xóa deck cũ: `docs/course/web/slide-web-wattprint.pptx`.

## Câu hỏi còn mở

- Đã chốt: Giang trình bày toàn bộ deck.
