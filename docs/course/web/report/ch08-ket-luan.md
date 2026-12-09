# Chương 8. Kết luận

## 8.1 Kết quả

Đáp ứng mục h của đề (kết quả, hạn chế, hướng phát triển).

WattPrint Web là một hệ thống chạy được: trang giới thiệu hai ngôn ngữ, dashboard có đăng nhập Keycloak, năm vai trò, chín feature (tổng quan, thiết bị, hóa đơn, cảnh báo, kế hoạch, thống kê, riêng tư, cài đặt, trợ lý Wappi), nói chuyện với backend FastAPI qua REST và SSE. Với tám nhóm yêu cầu kỹ thuật, bản đối chiếu `docs/course/web/requirement-map.md` ghi: 6 nhóm đạt đầy đủ (TypeScript, pattern React, state, kiểm thử, xác thực và phân quyền, backend và API), 2 nhóm đạt một phần (hiệu năng, render và SEO).

Các con số dùng được, đã chạy lại khi viết báo cáo:

| Nội dung | Kết quả | Lệnh |
|---|---|---|
| Test | 468 test, 97 tệp qua | `pnpm -r test` |
| Độ phủ logic chính của dashboard | 91,76% lines (635/692), đề yêu cầu 50% | `pnpm --filter dashboard test:coverage` |
| Mở hội thoại 240 tin (mô phỏng) | 3 916 ms → 550 ms | chương 5, bảng 5.3 |
| Cách ly state giữa hai người dùng | 10 test qua, thí nghiệm SSR minh họa | chương 4, bảng 4.2 |

## 8.2 Hạn chế

Ghi theo mức độ ảnh hưởng tới điểm và tới người dùng.

- **Hiệu năng.** Phân trang cảnh báo không làm trang nhanh hơn (Lighthouse 99 → 98 là nhiễu); nó chỉ mở được 220 cảnh báo còn lại. Chỉ chat Wappi có cải thiện đo được. Không có flame graph Profiler. Các số đo là trung vị 3 lần trên một máy, trên dữ liệu mô phỏng.
- **Render.** Không có `loading.tsx` và không có route ISR theo URL, có chủ ý (4.3). `forbidden()` trong `<Suspense>` có thể trả HTTP 200 với giao diện 403 (W4).
- **Phân quyền.** Dashboard mới có một route chặn theo vai trò nhà; chưa có trang quản trị cho vai trò `admin`; `proxy.ts` không đọc vai trò nhà.
- **Giao diện điện thoại.** Ảnh 375 px là giả lập viewport, chưa thử trên máy thật, chưa có test tự động cho điện thoại, chưa chụp chủ đề sáng.
- **Thủ tục nộp bài.** Chưa lưu biên bản giảng viên duyệt đề tự chọn; mã nhóm còn là chỗ trống `<MãNhóm>_LTWNC_CuoiKy` trong README; video và liên kết triển khai do trưởng nhóm làm ở bước sau; git commit thẳng `main`, không nhánh và pull request (D12).
- **Kiểm thử.** `apps/keycloak-theme` và `packages/ui-patterns` chưa có test; độ phủ chỉ tính logic chính. Hai phiên bản `vitest` và `@vitest/coverage-v8` lệch bản phụ nên in cảnh báo khi chạy độ phủ.
- **Ứng dụng di động.** Là một phần của hệ thống nhưng ngoài phạm vi đề Web; chưa chạy trên điện thoại, và nhiều màn hình còn dữ liệu giả.

## 8.3 Hướng phát triển

Đề xuất, theo thứ tự ưu tiên (chưa có cam kết thời gian):

1. Thêm kiểm tra vai trò ở các trang ghi (kế hoạch, thiết bị, cảnh báo) để `viewer` thấy trạng thái chỉ-xem ngay trên giao diện, thay vì chỉ nhận 403 từ backend.
2. Chụp React Profiler ở bản production và thêm kiểm thử e2e ở khung 375 px.
3. Chuyển các màn hình ứng dụng di động đang dùng dữ liệu giả sang API thật.
