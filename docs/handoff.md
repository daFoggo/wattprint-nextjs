# Bàn giao WattPrint

Đặt bốn repo dưới cùng một thư mục. Nhánh mặc định của cả bốn repo là `main`.

| Thư mục local | Repo | Hướng dẫn chạy |
| --- | --- | --- |
| `wattprint-fastapi` (GitHub: `wattprint-backend`) | [wattprint-backend](https://github.com/daFoggo/wattprint-backend) | [Backend, Keycloak và dữ liệu demo](https://github.com/daFoggo/wattprint-backend#readme) |
| `wattprint-agent` | [wattprint-agent](https://github.com/daFoggo/wattprint-agent) | [Agent Text2SQL và cấu hình gọi từ WattPrint](https://github.com/daFoggo/wattprint-agent#readme) |
| `wattprint-nextjs` | [wattprint-nextjs](https://github.com/daFoggo/wattprint-nextjs) | [Web, dashboard và Keycloak theme](../README.md) |
| `wattprint-expo` | [wattprint-expo](https://github.com/daFoggo/wattprint-expo) | [Ứng dụng mobile và cách chạy trên thiết bị](https://github.com/daFoggo/wattprint-expo#readme) |

Trong workspace nội bộ, `wattprint-document/AI26C0062/final-review/` giữ bản slide bàn giao. Repo video local nằm ở `wattprint-video/`.

## Chạy trên máy mới

1. Tạo các file môi trường từ template của từng repo. Với dashboard, giá trị `KEYCLOAK_CLIENT_SECRET` phải khớp `WATTPRINT_WEB_CLIENT_SECRET` của backend.
2. Chạy stack FastAPI. API mặc định ở cổng 11093 và Keycloak ở cổng 11095. Làm theo README backend nếu cần nạp dữ liệu demo.
3. Nếu cần Wappi hỏi đáp số liệu, chạy thêm agent Text2SQL. Cấu hình `TEXT2SQL_URL`, `TEXT2SQL_CONNECTION_ID`, `TEXT2SQL_SERVICE_KEY` và `TEXT2SQL_EXPORT_KEY` ở backend theo README hai repo; text2sql là service thứ năm, chạy bằng `compose.wattprint.yaml` của repo agent.
4. Chạy `pnpm install` và `pnpm dev` trong repo Next.js. Mở dashboard ở cổng 11092 hoặc trang giới thiệu ở cổng 11091.
5. Kiểm tra theo `AGENTS.md` và README của repo vừa sửa. Xem [debt.md](debt.md) để biết các việc còn mở.

[Kiến trúc hệ thống](https://github.com/daFoggo/wattprint-backend/blob/main/docs/system/architecture/README.md) nằm trong repo backend. Các spec và kết quả theo từng thay đổi của web nằm trong [docs/work](work/).
