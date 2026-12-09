# Spec
- R1: mọi Route Handler của apps/dashboard gọi được qua domain apps/web.
- R2: các path đó nhận CSP của dashboard, không nhận CSP landing; path khác của landing giữ nguyên.
- R3: chỉ rewrite `api/copilot`, không rewrite cả `/api`; không thêm bản `en/`.
- R4: test đỏ khi dashboard thêm Route Handler mà web không rewrite.
Areas of concern: SSE qua rewrite hai tầng và thời hạn function chưa kiểm được khi chưa đăng nhập; Vercel giới hạn body 4.5 MB trong khi route transcribe cho 10 MB (voice chạy qua OpenRouter, từ 2026-12-09).
- R5 (phát hiện khi audit, commit riêng): mã mời của nhà đang bị xoá (`409 home_closing`) có thông báo riêng.
