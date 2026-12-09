# Bộ công cụ slide dùng chung

Bộ này dựng deck cho mọi môn (Web, SOA, Mobile, BA, QA). `slides-catalog.pptx` là deck tham khảo: 60 slide trình bày design system và các kiểu slide. Khi làm deck cho một môn, chọn kiểu slide trong catalog rồi viết deck ở `docs/course/<môn>/slides/`. Ví dụ: `docs/course/web/slides/web.py`.

| File | Việc |
|---|---|
| `catalog.py` | Deck tham khảo 60 slide, ra `slides-catalog.pptx` |
| `ds.py` | Token (màu, chữ, lưới) và thành phần của design system |
| `lib.py` | Hàm vẽ: chữ, khối, ảnh, đường nối, bảng, biểu đồ |
| `frames.py` | Dựng ảnh sản phẩm trong khung iPhone và trình duyệt vào `frames/` cạnh ảnh chụp (`uv run frames.py <thư mục ảnh>`); chạy lại khi ảnh chụp đổi |
| `logos.py` | Tải logo công nghệ (Simple Icons, CC0) vào `assets/tech/`, bản màu hãng và bản trắng `-w` |
| `embed-fonts.ps1` | Nhúng font Geist vào deck bằng PowerPoint; chạy sau mỗi lần build |
| `verify.py` | Render deck bằng PowerPoint và so từng pixel |
| `test_lib.py` | Tự kiểm `lib.py` (`uv run test_lib.py`) |
| `final.py` | Deck chung kết AI26C0062, bản dựng lại để kiểm `lib.py` |
| `assets/` | `base.pptx` (theme), logo, logo công nghệ, định dạng biểu đồ |

```powershell
uv run catalog.py
```

```powershell
.\embed-fonts.ps1 slides-catalog.pptx
```

Deck của một môn thêm thư mục này vào `sys.path` rồi import `lib` và `ds`. Xem dòng import đầu `web/slides/web.py`.

- Tọa độ tính bằng px trên khung 1920×1080, cỡ chữ bằng pt. Thứ tự gọi hàm là thứ tự lớp.
- Sau mỗi lần build, chạy `embed-fonts.ps1` để máy khác không cần cài Geist. Máy build cần có font Geist. `verify.py` và `embed-fonts.ps1` cần Windows có PowerPoint.
- Ảnh mẫu và mã QR trong catalog lấy từ `../web/slides/img`. Slide đặt desktop cạnh điện thoại thì chụp hai màn khác nhau.
