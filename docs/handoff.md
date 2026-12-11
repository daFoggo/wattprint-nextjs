# Bàn giao WattPrint

Đặt ba repo dưới cùng một thư mục. Nhánh mặc định của cả ba repo là `main`.

| Thư mục local | Repo | Hướng dẫn chạy |
| --- | --- | --- |
| `wattprint-fastapi` (GitHub: `wattprint-backend`) | [wattprint-backend](https://github.com/daFoggo/wattprint-backend) | [Backend, Keycloak và dữ liệu demo](https://github.com/daFoggo/wattprint-backend#readme) |
| `wattprint-nextjs` | [wattprint-nextjs](https://github.com/daFoggo/wattprint-nextjs) | [Web, dashboard và Keycloak theme](../README.md) |
| `wattprint-expo` | [wattprint-expo](https://github.com/daFoggo/wattprint-expo) | [Ứng dụng mobile và cách chạy trên thiết bị](https://github.com/daFoggo/wattprint-expo#readme) |

Repo video nằm ở `wattprint-video/`.

Dashboard chạy ở `https://wattprint-dashboard.vercel.app/`. Dashboard và ứng dụng Android dùng chung cổng Envoy tại `https://api-wattprint.ript.vn` và đăng nhập qua Keycloak 26.4.7 tại `https://auth-wattprint.ript.vn`. Android dùng Expo SDK 58 và React Native 0.88.2. Dịch vụ `notification` gửi email cho web và thông báo đẩy cho Android qua FCM HTTP v1 với Application Default Credentials.

## Chạy trên máy mới

1. Tạo các file môi trường từ template của từng repo. Với dashboard, giá trị `KEYCLOAK_CLIENT_SECRET` phải khớp `WATTPRINT_WEB_CLIENT_SECRET` của backend.
2. Chạy stack FastAPI. API mặc định ở cổng 21093 và Keycloak ở cổng 21095. Làm theo README backend nếu cần nạp dữ liệu demo.
3. Nếu cần Wappi hỏi đáp số liệu: text2sql là service thứ năm trong stack FastAPI ([services/text2sql](https://github.com/daFoggo/wattprint-backend/tree/main/services/text2sql#readme)). Cấu hình `TEXT2SQL_SERVICE_KEY`, `TEXT2SQL_EXPORT_KEY` và đăng ký kết nối một lần để lấy `TEXT2SQL_CONNECTION_ID` theo README đó.
4. Chạy `pnpm install` và `pnpm dev` trong repo Next.js. Mở dashboard ở cổng 11092 hoặc trang giới thiệu ở cổng 11091.
5. Kiểm tra theo `AGENTS.md` và README của repo vừa sửa. Xem [debt.md](debt.md) để biết các việc còn mở.

[Kiến trúc hệ thống](https://github.com/daFoggo/wattprint-backend/blob/main/docs/system/architecture/README.md) nằm trong repo backend. Các spec và kết quả theo từng thay đổi của web nằm trong [docs/work](work/).
