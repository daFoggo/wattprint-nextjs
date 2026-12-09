# Chương 8. Kết luận

## 8.1 Kết quả

WattPrint Web chạy được: trang giới thiệu hai ngôn ngữ, dashboard đăng nhập qua Keycloak, năm vai trò, chín feature, nói chuyện với backend FastAPI qua REST và SSE. Cả tám nhóm yêu cầu kỹ thuật có bằng chứng ở chương 2 đến 5; 468 test qua, độ phủ 91,76% (đề: 50%).

## 8.2 Giới hạn và phạm vi

- **Hiệu năng.** Lighthouse hiệu năng 98–100 ở cả 9 trang, ảnh 375 px là giả lập chưa thử máy thật; chat Wappi là thay đổi duy nhất cải thiện đo được. Số đo là trung vị 3 lần, dữ liệu mô phỏng, chưa có flame graph React Profiler.
- **Render.** Nhóm không dùng `loading.tsx` và ISR theo URL, có chủ ý (4.3). `forbidden()` trong `<Suspense>` có thể trả HTTP 200 với giao diện 403 vì shell đã stream trước khi kiểm quyền.
- **Phân quyền.** Web chỉ tự kiểm vai trò nhà ở `settings/members`; trang khác ẩn thao tác ghi cho khách demo bằng `isDemoViewer()`; quyền ghi thật do backend chặn (`home_read_only`). Chưa có trang quản trị cho `admin`.

## 8.3 Hướng phát triển

1. Kiểm tra vai trò ở các trang ghi để `viewer` thấy trạng thái chỉ-xem.
2. Chụp React Profiler ở bản production và thêm e2e ở khung 375 px.
