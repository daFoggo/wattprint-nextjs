# Chương 7. Phân công và đóng góp

Đáp ứng mục g của đề (bảng công việc và tỷ lệ đóng góp, đối chiếu lịch sử commit).

## 7.1 Công việc theo người

Ba thành viên, mỗi người một tài khoản git: `dafoggo` (Giang), `hlee1405` (Hà), `tranglou1003` (Trang). Cột "Việc chính" được suy ra từ phạm vi (scope) và nội dung các commit của từng tài khoản trong repo `wattprint-nextjs`; không phải bản tự khai.

| Thành viên | Việc chính (bằng chứng: commit) | Repo |
|---|---|---|
| Giang (`dafoggo`) | Lõi dashboard (41 commit scope `dashboard`), trợ lý Wappi và store state (17 `copilot`), trang giới thiệu (17 `web`), thư viện UI Hairline (10 `ui`), quyền riêng tư (5 `privacy`); phần lớn commit backend (225/393) và ứng dụng di động (137/212); số đo hiệu năng và tài liệu môn học | NX, FA, EX |
| Hà (`hlee1405`) | Theme đăng nhập Keycloak (`feat(keycloak-theme)`, mật khẩu, di động), đăng nhập một chạm vào nhà demo, lịch sử hóa đơn và dự báo, sơ đồ kiến trúc và README; ở FA chủ yếu là tài liệu, báo cáo và slide SOA, dự án đánh giá NILM | NX, FA; một phần EX |
| Trang (`tranglou1003`) | Cảnh báo thật trên Tổng quan và so sánh nhà tương tự (`feat(insight)`), sửa proxy `/api/*` cho chat ở landing, quy trình sdlc và kỹ năng, nợ kỹ thuật và tài liệu bàn giao | NX; một phần FA, EX |

Bảng 7.1. Phân công theo bằng chứng git. Ghi chú: chương 1 của báo cáo có danh sách chức năng; phần xác nhận cuối cùng của từng thành viên cần nhóm kiểm lại trước khi nộp.

## 7.2 Tỷ lệ theo lịch sử commit

Hai thước đo, đều lấy từ git và đều chỉ là *dấu vết*, không phải khối lượng suy nghĩ hay công sức thật.

| Thành viên | Commit (3 repo) | % | Dòng thêm + xóa (3 repo, không tính lockfile, JSON, ảnh, docx) | % |
|---|---:|---:|---:|---:|
| `dafoggo` | 479 | 62,0 | 413 945 | 62,5 |
| `hlee1405` | 146 | 18,9 | 162 403 | 24,5 |
| `tranglou1003` | 148 | 19,1 | 85 767 | 13,0 |
| Tổng | 773 | 100 | 662 115 | 100 |

Bảng 7.2. Riêng `wattprint-nextjs` (repo của đề Web): 117 / 26 / 25 trên 168 commit, tức 69,6% / 15,5% / 14,9%. Tính đến commit `HEAD` ngày 2026-12-09.

Cách tính lại (từ thư mục chứa ba repo; `git shortlog` cho commit, `numstat` cho dòng):

```powershell
foreach ($r in 'wattprint-nextjs','wattprint-fastapi','wattprint-expo') {
  git -C $r shortlog -sne HEAD
  git -C $r log --no-merges --numstat --format='@@%an' -- . ':(exclude)*lock*' ':(exclude)*.svg' ':(exclude)*.png' ':(exclude)*.jpg' ':(exclude)*.docx' ':(exclude)*.json'
}
```

Số dòng ở bảng 7.2 là tổng hai cột thêm và xóa của `--numstat`, cộng theo tác giả bằng một vòng lặp PowerShell (`@@` đánh dấu đầu mỗi commit). Số commit trong `docs/course/web/09-architecture-decisions.md` (114, 26, 25) cũ hơn bảng này vì chưa tính các commit tài liệu cuối ngày 2026-12-09.

## 7.3 Giới hạn của con số này

- **Mỗi người một danh tính, không có danh tính trùng.** `git log --format='%an|%ae'` ở `wattprint-nextjs` chỉ cho ba cặp tên và email, và cùng ba tài khoản ở cả ba repo, nên không phải cộng dồn nhiều danh tính của một người.
- **Số dòng bị méo bởi dọn dẹp.** Dòng của `hlee1405` ở `wattprint-fastapi` (139 747) chủ yếu là tài liệu và sơ đồ: riêng commit `7d2d6c6` "rebuild the documentation from the running system" là 66 870 dòng, còn lại là báo cáo và slide SOA, dự án đánh giá NILM. Chia theo dòng thưởng cho người viết tài liệu dài và không phản ánh khối lượng mã. Vì thế báo cáo đưa cả hai thước đo thay vì chọn một.
- **Commit không phải công sức.** Một commit tài liệu và một commit tính năng đếm như nhau; khảo sát, họp nhóm, quay video, viết báo cáo không để lại commit.
- **Công cụ AI.** Nhiều commit, nhất là của `dafoggo`, tạo trong phiên làm việc có trợ lý AI (khai báo ở phần đầu báo cáo): tỷ lệ phản ánh ai giữ phiên và bấm lưu, chưa chắc ai viết dòng mã. Không dùng nhánh và pull request (D12), nên không có lịch sử review để đối chiếu.

Tỷ lệ cuối cùng nhóm tự khai trong báo cáo nộp cho giảng viên phải được cả ba thành viên xác nhận; bảng 7.2 là căn cứ đối chiếu, không thay thế xác nhận đó.
