# Chương 7. Phân công và đóng góp

## 7.1 Phân công theo module

| Thành viên (MSV) | Vai trò | Module phụ trách |
|---|---|---|
| Nguyễn Trường Giang (B23DCCC055) | Trưởng nhóm, full-stack, AI/Data | Wappi, Tổng quan, Thống kê, Thiết bị; trang giới thiệu, thư viện UI |
| Lê Thị Hà (B23DCCC056) | Full-stack, tester | Hóa đơn, Cài đặt; theme Keycloak, đăng nhập demo |
| Nguyễn Thị Quỳnh Trang (B23DCCC160) | Full-stack, tester, trưởng kiểm thử | Cảnh báo, Kế hoạch tiết kiệm; quy trình sdlc, README |

Bảng 7.1. Phân công theo module.

## 7.2 Tỷ lệ theo lịch sử commit

Số commit và số dòng thêm cộng xóa trên ba repo (`wattprint-nextjs`, `wattprint-fastapi`, `wattprint-expo`), không tính lockfile, JSON, ảnh, docx.

| Thành viên | Commit (3 repo) | % | Commit (repo Web) | % | Dòng thêm + xóa (3 repo) | % |
|---|---:|---:|---:|---:|---:|---:|
| Nguyễn Trường Giang | 736 | 69,7 | 157 | 69,8 | 557 571 | 68,7 |
| Lê Thị Hà | 158 | 15,0 | 40 | 17,8 | 165 424 | 20,4 |
| Nguyễn Thị Quỳnh Trang | 162 | 15,3 | 28 | 12,4 | 88 106 | 10,9 |
| Tổng | 1 056 | 100 | 225 | 100 | 811 101 | 100 |

Bảng 7.2. Tỷ lệ đóng góp theo lịch sử git.

Số liệu do `evidence/contrib.mjs` tính ngày 18/12/2026 (`git log --no-merges`); bảng loại 4 commit ngoài nhóm.

## 7.3 Giới hạn

- Phần lớn dòng của Hà ở `wattprint-fastapi` là tài liệu và sơ đồ.
- Commit tài liệu và tính năng đếm như nhau; họp nhóm, quay video, viết báo cáo không để lại commit.