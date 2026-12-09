# Review: slide builder (docs/course/web/slides)

Base: c071690. R1 snapshot: 517ed294d9d7600b8fe1f0dfb61bda7db35501eb. Budget: R1 full + tối đa 2 scoped.

## R1 (full)

| # | Mức | Phát hiện | Xử lý |
|---|---|---|---|
| 1 | Must | `lib.py` `R()`: ký tự không hợp lệ XML (vd `\x0b`) làm build crash | Sửa: xuống dòng thành `<a:br/>`, bỏ ký tự điều khiển; `test_lib.py` đỏ trước |
| 2 | Should | Template Word chuyển sang `docs/course/web/template` làm gãy link | Ruling: việc di chuyển có sẵn trước task này, không phải của thay đổi; chỉ cập nhật link ở `requirement-map.md`. Rủi ro nếu sai: link trỏ nhầm |
| 3 | Minor | `_id()` trùng id shape | Sửa, có test |
| 4 | Minor | `chart()` nhúng thừa một workbook | Sửa, có test |
| 5 | Minor | `verify.py` `--out` chứa `$` bị PowerShell nở | Sửa (nháy đơn + `Join-Path`) |

Không xét: link `wattprint.ptitai.org`, đường dẫn cục bộ và email trong notes được giữ nguyên theo deck gốc.

Sau sửa: `uv run test_lib.py` ok; `uv run verify.py` 11/11 slide 0.000 % khác, chữ và notes giống.

## R2 (scoped)

Verdict: ship. Must #1 và ba Minor đã xử lý. Minor mới: `\r\n` trong `R()` để lại ký tự thừa; đã sửa, có test. Dùng 2/3 vòng.
