# Debt

Shortcuts and deferred findings. Each entry: what, why it was left, when to pay it.

## Open

Nợ của backend nằm ở `wattprint-fastapi/docs/debt.md` (chuyển ngày 2026-12-03).

### Backlog (cập nhật 2026-11-26)

Ưu tiên: P3 = khi còn thời gian. Độ khó: Dễ (dưới nửa ngày), Vừa (1-2 ngày), Khó (nhiều ngày hoặc cần thứ ngoài code).
Quy tắc cho phần số liệu: chỉ ghi số đo thật; chỗ chưa đo thì ghi "chưa đo", không điền số.

| # | Việc | Ưu tiên | Khó | Hiện trạng (đã kiểm chứng trong code) |
|---|------|---------|-----|----------------------------------------|
| 12 | Video motion graphic giới thiệu | P3 | Vừa | Chưa có; việc ngoài code (kịch bản, dựng) |

### Việc chờ triển khai hoặc bên ngoài

- Trang Quyền riêng tư và Điều khoản chưa được luật sư đọc. Trả trước khi mở cho người dùng thật.
- nginx: cấu hình `X-Forwarded-For` chỉ có hiệu lực sau `sudo ./apply.sh` trên máy nginx; sau đó kiểm Keycloak ghi đúng IP người dùng. Trả khi triển khai.
- `packages/ui-patterns/src/ajv-browser.ts` chấp nhận mọi dữ liệu (`shortcut:`); khi nâng `avatar-core` phải kiểm lại alias, nếu không lỗi CSP quay lại.

### Chi tiết các mục cũ

- 2026-11-24 (docs/work/2026-11-24-savings-plan):
  - The advice range reuses the device forecast's error %; the always-on default cut is a quarter of the load
    (`shortcut:` in `features/plan/math.ts`). Pay: when real plans show what is usual.

### Giới hạn quy mô cố ý

Deliberate scale limits stay as `shortcut:` comments in the code, each with its trigger
(wattprint-fastapi: SSE polling, per-process copilot rate counts, per-process demo guest rate windows
(`services/account/account_service/services/demo.py` `_quota`), pattern-only privacy, hourly
bill recompute, CPU
torch index, on/off thresholds from the NILM bundle; wattprint-nextjs: the Hairline `action-receipt` type exclusion).
