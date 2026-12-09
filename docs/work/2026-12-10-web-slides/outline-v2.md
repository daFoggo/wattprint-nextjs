# Outline v2: pitch deck (duyệt 2026-12-10)

Người dùng duyệt: kể như pitch kỹ thuật cho một sản phẩm mới, không bám mục lục báo cáo. Mỗi tính năng/nhóm một slide, ảnh thật là hình chính. Kỹ thuật kể theo "bài toán → quyết định → kết quả". Không dùng ảnh động.

| # | Slide | Hình chính |
|---|---|---|
| 1 | Bìa | |
| 2 | Vấn đề: một công tơ, không biết máy nào tốn | (giữ ý cũ, vẽ lại) |
| 3 | Ý tưởng 1 · NILM: một đường đo tách ra từng máy, kèm mức tin cậy | sơ đồ tín hiệu tổng → thiết bị |
| 4 | Ý tưởng 2 · Energy copilot Wappi: hỏi tiếng Việt, nhận số thật và việc cần làm | dòng chảy câu hỏi → công cụ SQL → trả lời + biểu đồ → kế hoạch |
| 5 | Theo dõi điện năng (Tổng quan, Thiết bị, Thống kê) | tổng quan desktop + điện thoại |
| 6 | Hóa đơn bậc thang | hóa đơn |
| 7 | Cảnh báo và kế hoạch tiết kiệm | cảnh báo + kế hoạch (chụp mới) |
| 8 | Wappi: chat và giọng nói | chat + voice bubble lúc nói (chụp mới) |
| 9 | Gia đình và quyền riêng tư | thành viên / riêng tư (chụp mới) |
| 10 | Dùng thử ngay: nhà demo 24 giờ, hai ngôn ngữ, sáng/tối | landing |
| 11 | Kiến trúc | sơ đồ có logo |
| 12 | Dữ liệu | ER sửa đúng schema (nét đứt cho liên kết mềm, 3 hypertable, DB chung core) |
| 13 | Thách thức: số hiện ngay dù backend chậm | PPR/streaming/SSG |
| 14 | Thách thức: AI không bịa số | SQL tính, LLM diễn giải; Zustand giữ hội thoại |
| 15 | Thách thức: cả nhà dùng chung một nhà | ma trận vai trò + 3 lớp kiểm quyền |
| 16 | Thách thức: hội thoại dài không giật | virtualization ×7 |
| 17 | Chất lượng: test, độ phủ, CI | |
| 18 | Hướng tiếp: NILM tự học hộ mới | slide nghiên cứu |
| 19 | Demo | |
| 20 | Nhóm | |
| 21 | Hỏi đáp | |

Dự phòng: đối chiếu 8 nhóm yêu cầu của đề, TypeScript, compound component, một request, hợp đồng lỗi, code-splitting, khách demo, CI.

Bỏ: slide Hành trình, slide Vai trò + pill.

Sản phẩm không có (không nhắc): tạo nhà, quản lý thiết bị, luồng công suất trực tiếp, xuất hóa đơn.

## Sự thật DB (đã kiểm `wattprint-fastapi`)

- core `db` (TimescaleDB): tb_home ở đây. FK: alert/meter/device/bill/series.home_id → tb_home; series.meter_id → meter; series.device_id → device; bill.tariff_version_id → tariff_version; bill_item.bill_id → bill. tb_reading.series_id và tb_device_estimate là liên kết mềm, không FK. Hypertable: tb_reading, tb_device_estimate, tb_device_cycle.
- api, insight, nilm, replay dùng chung core `db`. Copilot đọc core qua role chỉ đọc.
- account-db: tb_users → tb_home_member (FK), tb_home_invite, tb_consent, tb_guest_provision… Nối với core bằng home_id, không FK chéo.
- copilot-db (pgvector), notification-db, text2sql-db + Qdrant, keycloak-db riêng.

## Bản cuối

Deck nộp có 39 slide: 23 slide chính (slide 23 là lời cảm ơn và hỏi đáp) và 16 slide dự phòng (24 đến 39). Danh sách và thứ tự đúng nằm trong `BUILD` của `docs/course/web/slides/web.py`; bảng trên là outline đã duyệt, không cập nhật theo từng lần sửa.
