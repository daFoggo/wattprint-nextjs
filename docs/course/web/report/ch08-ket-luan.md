# Chương 8. Kết luận

## 8.1 Kết quả

WattPrint vận hành trang giới thiệu hai ngôn ngữ, dashboard và ứng dụng Android. Web và Android dùng chung API FastAPI qua Envoy, đăng nhập qua Keycloak và dùng chung vai trò trong nhà. Bộ kiểm thử web có 623 test qua với độ phủ logic chính 91,50%.

## 8.2 Giới hạn và phạm vi

- **Hiệu năng.** Ảnh 375 px là giả lập, chưa thử máy thật; chat Wappi là thay đổi duy nhất cải thiện đo được. Số đo là trung vị 3 lần trên dữ liệu mô phỏng, chưa có flame graph React Profiler, và Lighthouse chưa quét lại sau các thay đổi từ 12/12/2026 (thẻ hành động Wappi, đọc một lần mỗi request).
- **Render.** Nhóm không dùng `loading.tsx` và ISR theo URL, có chủ ý (4.3). `forbidden()` trong `<Suspense>` có thể trả HTTP 200 với giao diện 403 vì shell đã stream trước khi kiểm quyền.
- **Phân quyền.** Web chỉ tự kiểm vai trò nhà ở `settings/members`; trang khác ẩn thao tác ghi cho khách demo bằng `isDemoViewer()`; quyền ghi thật do backend chặn (`home_read_only`). Chưa có trang quản trị cho `admin`.

## 8.3 Hướng phát triển

1. Kiểm tra vai trò ở các trang ghi để `viewer` thấy trạng thái chỉ-xem.
2. Chụp React Profiler ở bản production và thêm e2e ở khung 375 px.
