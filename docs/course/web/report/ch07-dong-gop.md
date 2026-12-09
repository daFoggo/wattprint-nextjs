# Chương 7. Phân công và đóng góp

## 7.1 Phân công theo module

| Thành viên (MSV) | Vai trò | Module phụ trách |
|---|---|---|
| Nguyễn Trường Giang (B23DCCC055) | Trưởng nhóm, full-stack, AI/Data | Wappi Copilot, Tổng quan, Thống kê, Thiết bị; phần còn lại của dashboard, trang giới thiệu, thư viện UI |
| Lê Thị Hà (B23DCCC056) | Full-stack, tester | Hóa đơn, Cài đặt; theme Keycloak, đăng nhập demo; báo cáo Web, slide |
| Nguyễn Thị Quỳnh Trang (B23DCCC160) | Full-stack, tester, trưởng kiểm thử | Cảnh báo, Kế hoạch tiết kiệm; quy trình sdlc, nợ kỹ thuật, README chung |

Bảng 7.1. Phân công theo module.

## 7.2 Tỷ lệ theo lịch sử commit

Hai thước đo lấy từ git trên ba repo (`wattprint-nextjs`, `wattprint-fastapi`, `wattprint-expo`): số commit và số dòng thêm cộng xóa (không tính lockfile, JSON, ảnh, docx).

| Thành viên | Commit (3 repo) | % | Commit (repo Web) | % | Dòng thêm + xóa (3 repo) | % |
|---|---:|---:|---:|---:|---:|---:|
| Nguyễn Trường Giang | 462 | 57,9 | 110 | 61,5 | 411 694 | 59,5 |
| Lê Thị Hà | 171 | 21,4 | 40 | 22,3 | 183 727 | 26,5 |
| Nguyễn Thị Quỳnh Trang | 165 | 20,7 | 29 | 16,2 | 96 870 | 14,0 |
| Tổng | 798 | 100 | 179 | 100 | 692 291 | 100 |

Bảng 7.2. Tỷ lệ đóng góp theo lịch sử git.

Số liệu tính ngày 2026-12-09, chỉ ba thành viên (không tính 2 commit của tài khoản ngoài nhóm). Trung bình ba thước đo, làm tròn: Giang khoảng 60%, Hà khoảng 23%, Trang khoảng 17%.

## 7.3 Giới hạn

- **Dòng bị méo bởi tài liệu**: phần lớn dòng của Hà ở `wattprint-fastapi` là tài liệu và sơ đồ.
- **Commit không phải công sức**: commit tài liệu và tính năng đếm như nhau; khảo sát, họp nhóm, quay video, viết báo cáo không để lại commit.