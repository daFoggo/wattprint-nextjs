# Intent: Wappi lỗi trên domain web
Triệu chứng (2026-12-05): chat báo "Có lỗi khi trả lời"; `POST wattprint-web.vercel.app/api/copilot/chat` 404, trên dashboard 307.
Yêu cầu: tìm gốc, audit ghép nối dashboard ↔ backend sau refactor, sửa, test, build, push. Không đụng env Vercel, không sửa repo backend.
Approval: người dùng giao quyền ("xử lí ... rồi push lên hết").
