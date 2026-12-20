"""Slide catalog: every layout of the design system on WattPrint content, reused by each course deck.

Run: uv run catalog.py, then .\\embed-fonts.ps1 slides-catalog.pptx
Spec: wattprint-nextjs/docs/work/2026-12-10-slide-design-system/spec.md
Figures are WattPrint's own where they exist; a slide whose figures are not measured says "minh họa" in its source line.
"""
# /// script
# requires-python = ">=3.12"
# dependencies = ["python-pptx==1.0.2", "pillow"]
# ///

import ds
from ds import *  # noqa: F403
from lib import HERE, Deck, P, R

IMG = HERE.parent / "web" / "slides" / "img"  # sample screenshots and the demo QR code
ASSET = HERE / "assets"
MINH_HOA = "Số liệu minh họa cách trình bày, thay bằng số thật của môn trước khi dùng."


# ============================================================ A. Giới thiệu
def cover(d):
    d.slide()
    logos(d, M)
    # Tên đề tài đầy đủ như đăng ký, chữ serif; desktop và điện thoại chụp hai màn khác nhau.
    d.text(M, 216, 820, 28, P(mono("Đề tài tự chọn · Lập trình Web nâng cao", 14, BRAND_T)), inset=False)
    d.text(M - 6, 256, 860, 170, P(R("WattPrint", 128, INK, font=SEMI, spacing=-6)), inset=False)
    d.text(M, 436, 840, 100, P(R("Hệ thống theo dõi tiêu thụ thiết bị và Trợ lý năng lượng cá nhân hóa cho gia đình",
                                 30, BRAND_T, font=SERIF), line=40), inset=False)
    d.text(M, 712 + 6, 200, 28, P(mono("Giảng viên")), inset=False)
    d.text(M + 216, 712, 600, 36, P(R("ThS. Ngô Văn Nhận", 20, INK)), inset=False)
    people = [("Nguyễn Trường Giang", "B23DCCC055"), ("Lê Thị Hà", "B23DCCC056"),
              ("Nguyễn Thị Quỳnh Trang", "B23DCCC160")]
    d.text(M, 776 + 6, 200, 28, P(mono("Thành viên")), inset=False)
    for i, (n, sid) in enumerate(people):
        y = 776 + i * 40
        d.text(M + 216, y, 480, 36, P(R(n, 20, INK)), inset=False)
        d.text(M + 560, y + 6, 240, 28, P(mono(sid, 12, MUTED)), inset=False)
    d.text(M, 1020, 860, 24, P(mono("RIPT1411-20261-02 · Nhóm 05 · Học kỳ 1 · 2026–2027")), inset=False)
    browser(d, IMG / "h6-tong-quan-desktop.png", 976, 208, 820, alt="Tổng quan trên desktop")
    phone(d, IMG / "h6-voice-375.png", 1588, 400, 248, alt="Wappi đang nghe trên điện thoại")

def problem(d):
    frame(d, "01 / Bài toán", "Hộ gia đình chỉ thấy điện tổng, nên khó biết nên tiết kiệm ở đâu",
          "[1] Ta, IGC, 2025. [2] Attari et al., PNAS, 2010. [3] SGGP, 22/06/2026. [4] Tuya.vn, ổ cắm TC1. "
          "[5] Home Assistant Green.")
    stats = [("45.000", "hộ", "hộ Việt Nam: nhóm xem hóa đơn ước tính theo ngày đã chủ động dùng ít điện hơn [1]"),
             ("2,8", "lần", "người dùng đoán thấp điện năng của thiết bị; thiết bị càng tốn càng đoán sai [2]"),
             ("10", "điểm đo", "trung bình mỗi hộ, nếu muốn đo riêng từng thiết bị"),
             ("4–10", "triệu đồng", "chi phí thiết bị đo tối thiểu, chưa kể lắp đặt và kết nối [4][5]")]
    for i, (v, u, label) in enumerate(stats):
        x = M + i * 432
        stat(d, x, 240, 400, v, label, u, size=56)
    card(d, M, 600, 840, 200, fill=PAPER2, line=None)
    d.pic("evn-app.png", M + 32, 632, 136, 136, alt="Ứng dụng EVN CSKH")
    d.text(M + 200, 640, 600, 28, P(mono("Hiện có", 11, MUTED)), inset=False)
    d.text(M + 200, 672, 600, 100, P(R("Ứng dụng EVN CSKH chỉ cho xem tổng điện của cả hộ trong ngày [3].", 20, INK),
                                       line=30), inset=False)
    d.text(1008, 600, 816, 28, P(mono("Câu hỏi", 11, BRAND_T)), inset=False)
    d.text(1008, 640, 816, 160, P(R("Có cách nào biết điện từng thiết bị mà rẻ hơn nhiều không?", 40, INK, font=SERIF),
                                  line=52), inset=False)


def solution(d):
    frame(d, "02 / Giải pháp", "Từ điện tổng ra điện từng thiết bị, rồi ra việc nên làm",
          "Nguồn: README backend và báo cáo Chặng 1. Dữ liệu demo phát lại từ bộ công khai, chưa phải hộ Việt Nam.")
    steps = [("Theo dõi", "Điện tổng, điện thiết bị, tiền điện"), ("Giải thích", "Cảnh báo và Wappi trả lời bằng số"),
             ("Lập kế hoạch", "Chọn tối đa 3 việc, tính tiền dự kiến"), ("Đo lại", "So cuối kỳ với mức kỳ vọng")]
    d.shape(M + 24, 280, 3 * 432, 2, fill=RULE)
    for i, (t, s) in enumerate(steps):
        x = M + i * 432
        disc(d, x + 24, 281, i + 1)
        d.text(x, 328, 400, 32, P(R(t, 22, INK, font=SEMI)), inset=False)
        d.text(x, 364, 400, 28, P(R(s, 16, INK2)), inset=False)
    # exploded view: one aggregate signal fans out into appliances
    d.text(M, 456, 440, 24, P(mono("Aptomat · điện tổng", 11)), inset=False)
    d.pic("sig-agg.png", M, 496, 440, 83, alt="Tín hiệu điện tổng")
    node(d, 600, 496, 200, 84, "NILM", "2Stage", "focal")
    edge(d, [(M + 448, 538), (600, 538)])
    devices = [("sig-ac.png", "Điều hòa"), ("sig-fr.png", "Tủ lạnh"), ("sig-wh.png", "Bình nóng lạnh"),
               ("sig-wm.png", "Máy giặt")]
    for i, (f, n) in enumerate(devices):
        y = 440 + i * 104
        d.text(880, y, 300, 24, P(mono(n, 11, INK2)), inset=False)
        d.pic(f, 880, y + 32, 320, 28, alt=n)
        edge(d, [(800, 538), (840, 538), (840, y + 46), (872, y + 46)], color=BRAND, width=1.25)
    d.text(M, 640, 680, 200, P(R("Ước tính điện từng thiết bị từ công suất tổng, kèm độ tin cậy và phần “Khác”.",
                                 18, INK2), line=28), inset=False)
    card(d, 1296, 432, 528, 512, fill=INK, line=None)
    d.pic("wappi-greeting-t-avatar-g-c-c-.png", 1336, 472, 72, 76, alt="Wappi")
    d.text(1424, 480, 360, 32, P(R("Wappi", 24, PAPER, font=SEMI)), inset=False)
    d.text(1424, 516, 360, 24, P(mono("Trợ lý năng lượng", 10, TINT3)), inset=False)
    d.text(1336, 576, 456, 100, P(R("Biểu đồ cho biết dùng bao nhiêu. Wappi nói vì sao.", 26, TINT3, font=SERIF),
                                  line=36), inset=False)
    for i, (k, v) in enumerate([("17", "công cụ tính số liệu"), ("SQL", "chỉ đọc, giới hạn theo nhà"),
                                ("RAG", "biểu giá và quy định, có nguồn")]):
        y = 720 + i * 64
        d.text(1336, y + 16, 96, 32, P(R(k, 20, BRAND, font=MONO_M)), inset=False)
        d.text(1440, y + 18, 344, 32, P(R(v, 17, PAPER)), inset=False)


# ============================================================ B. Design system
def colours(d):
    frame(d, "00 / Design system", "Một màu mực, ba họ chữ, lưới 12 cột",
          "Token lấy từ wattprint-expo/docs/design-system/tokens.css. Mỗi slide chỉ tô đặc một chủ thể.")
    d.text(M, 240, 600, 24, P(mono("Màu theo vai trò")), inset=False)
    swatches = [
        (INK, "ink", "Chữ chính, nền tối"), (BRAND, "brand", "Khối đặc, chủ thể"),
        (BRAND_T, "brand-text", "Số lớn, chữ nhấn"), (TINT, "tint", "Nền khối nhấn nhẹ"),
        (RULE, "rule", "Hairline, viền"), (PAPER2, "paper-2", "Nền khối phụ"),
        (WARN, "warn", "Rủi ro, sắp vượt bậc"), (ERR, "error", "Lỗi, xóa"),
    ]
    for i, (hexv, name, role) in enumerate(swatches):
        x, y = M + (i % 2) * 432, 288 + (i // 2) * 120
        card(d, x, y, 88, 88, fill=hexv, line=RULE if hexv in (PAPER2, RULE, TINT) else None)
        d.text(x + 112, y + 4, 300, 28, P(R(name, 17, INK, font=SEMI)), inset=False)
        d.text(x + 112, y + 34, 300, 24, P(mono(hexv, 11, MUTED)), inset=False)
        d.text(x + 112, y + 60, 300, 24, P(R(role, 14, INK2)), inset=False)
    x0, w0 = 1008, RIGHT - 1008
    rows = [
        ("Display · Geist SemiBold 44", R("Điện tổng của cả nhà", 44, INK, font=SEMI, spacing=-1), 120),
        ("Thân bài · Geist 20", R("Wappi giải thích bằng số liệu của chính ngôi nhà.", 20, INK2), 88),
        ("Số liệu · Geist Mono 60", R("1.234,5", 60, BRAND_T, font=MONO_M, spacing=-2), 140),
        ("Nhấn · Geist Serif 36, một dòng", R("Hôm nay nhà mình dùng ít hơn.", 36, INK, font=SERIF), 112),
        ("Nhãn · Geist Mono 13", mono("01 / Kiến trúc · 17 công cụ", 13, BRAND_T), 72),
    ]
    y = 240
    for label, run, h in rows:
        d.text(x0, y + 12, w0, 24, P(mono(label, 10)), inset=False)
        d.text(x0, y + 40, w0, h - 40, P(run), inset=False)
        y += h + 16


def type_scale(d):
    frame(d, "00 / Thang chữ", "Mỗi họ chữ làm một việc, cỡ chữ đi theo vai trò")
    rows = [("Số lớn", "Mono Medium 96", R("550", 96, BRAND_T, font=MONO_M, spacing=-3), 160),
            ("Tiêu đề bìa", "SemiBold 54", R("Kiến trúc hướng dịch vụ", 54, INK, font=SEMI, spacing=-1.5), 96),
            ("Tiêu đề slide", "SemiBold 40", R("Mọi request đi qua một cổng", 40, INK, font=SEMI, spacing=-1), 80),
            ("Tuyên bố", "Serif 40", R("Mỗi service một việc.", 40, INK, font=SERIF), 80),
            ("Thân bài", "Regular 20", R("Phân trang phía server, 5 dòng mỗi trang.", 20, INK2), 56),
            ("Nhãn", "Mono 13, chữ hoa", mono("Nguồn · docker-compose.yml", 13, BRAND_T), 48)]
    y = 240
    for role, spec, run, h in rows:
        d.text(M, y + 16, 240, 28, P(R(role, 17, INK, font=SEMI)), inset=False)
        d.text(M, y + 44, 272, 48, P(mono(spec, 10), line=18), inset=False)
        d.text(384, y + 8, RIGHT - 384, h, P(run), inset=False, anchor="ctr")
        y += h + 16


def grid(d):
    frame(d, "00 / Lưới", "Lề 96, 12 cột, gutter 24, mọi kích thước là bội số của 8")
    col = (RIGHT - M - 11 * 24) / 12
    for i in range(12):
        x = M + i * (col + 24)
        d.shape(x, 256, col, 640, fill=TINT2)
        d.text(x, 264, col, 24, P(mono(f"{i + 1:02d}", 10, BRAND_T), align="ctr"), inset=False)
    card(d, M + 2 * (col + 24), 400, 4 * col + 3 * 24, 240, fill=PAPER, line=BRAND, width=2)
    d.text(M + 2 * (col + 24) + 24, 424, 4 * col, 200,
           P(mono("Ví dụ", 10, BRAND_T)), P(R("Thẻ rộng 4 cột", 22, INK, font=SEMI), line=36),
           P(R("Bắt đầu ở cột 3, cách nhau một gutter.", 16, INK2), line=24), inset=False)
    d.text(M, 912, 1200, 28, P(R("Eyebrow y 64 · tiêu đề y 96 · nội dung từ y 240 · nguồn y 984 · chân y 1020. Khoảng dọc: 16, 24, 32, 48.", 16, INK2)),
           inset=False)


def components(d):
    frame(d, "00 / Thành phần", "Bộ thành phần dùng lại cho mọi môn")
    d.text(M, 240, 400, 24, P(mono("stat")), inset=False)
    stat(d, M, 264, 400, "91,76", "Độ phủ dòng lệnh", "%", size=48, before="80 %")
    d.text(560, 240, 400, 24, P(mono("pill")), inset=False)
    x = 560
    for t, c, f in [("Pass", BRAND_T, TINT), ("Rủi ro", WARN, WARN_T), ("Lỗi", ERR, ERR_T), ("Ngoài", "4E6B98", BLUE_T)]:
        x += pill(d, x, 280, t, c, f) + 12
    d.text(560, 336, 400, 24, P(mono("route")), inset=False)
    d.shape(584, 400, 288, 2, fill=RULE)
    for i in range(4):
        disc(d, 584 + i * 96, 401, i + 1, BRAND if i == 1 else PAPER, PAPER if i == 1 else INK, 20)
    d.text(1024, 240, 400, 24, P(mono("card + focus")), inset=False)
    card(d, 1024, 272, 360, 152, fill=TINT2, line=BRAND)
    focus_edge(d, 1024, 288, 120)
    d.text(1056, 292, 300, 120, P(mono("C2", 10, BRAND_T)), P(R("Khối đọc trước", 20, INK, font=SEMI), line=32),
           P(R("Mỗi slide tối đa một.", 15, INK2), line=22), inset=False)
    d.text(1440, 240, 380, 24, P(mono("rail")), inset=False)
    rail(d, 1440, 272, 384, [("Cách đo", "Trung vị 3 lần, CPU chậm 4 lần."), ("Nguồn", "evidence/evidence.md")])
    d.text(M, 496, 600, 24, P(mono("code")), inset=False)
    code(d, M, 528, 800, ["$ pnpm check", "# 17 tác vụ lint, typecheck, test", "Tasks: 17 successful, 17 total"],
         size=14, title="terminal")
    d.text(960, 496, 600, 24, P(mono("ledger")), inset=False)
    ledger(d, 960, 528, [280, 584], ["Trạng thái", "Điều kiện"],
           [["Mới", "Có bước tái hiện"], ["Chờ kiểm tra", "PR đã merge"], ["Đóng", "Tester xác nhận"]],
           row_h=56, size=15, hi=1)
    d.text(M, 800, 600, 24, P(mono("callout")), inset=False)
    card(d, 480, 832, 240, 96, fill=PAPER2, line=None)
    callout(d, M, 880, "Ngưỡng 30 tin", 480, 880)


def grammar(d):
    frame(d, "00 / Ngữ pháp sơ đồ", "Năm loại nút, bốn loại đường, không quá hai điểm nhấn",
          "Theo skill diagram-design: tối đa 9 nút và 12 mũi tên mỗi sơ đồ, lưới 4 px, không bóng đổ.")
    kinds = [("focal", "Chủ thể", "một mỗi sơ đồ"), ("service", "Service", "khối thường"),
             ("store", "Kho dữ liệu", "DB, hàng đợi"), ("external", "Hệ ngoài", "nét đứt"),
             ("muted", "Ngữ cảnh", "không tương tác")]
    for i, (k, n, s) in enumerate(kinds):
        x = M + i * 352
        node(d, x, 264, 320, 96, n, s, k)
        d.text(x, 376, 320, 24, P(mono(k, 10), align="ctr"), inset=False)
    lines = [(MUTED, None, "Luồng chính", "gọi, đọc, ghi"), (BRAND, None, "Luồng nhấn", "đường đang nói tới"),
             (MUTED, "dash", "Bất đồng bộ", "sự kiện, phụ thuộc yếu"), (ERR, None, "Lỗi, quay lại", "chỉ cho thất bại")]
    for i, (c, dash, n, s) in enumerate(lines):
        y = 496 + i * 96
        edge(d, [(M, y + 20), (M + 320, y + 20)], color=c, dash=dash, width=2 if c == BRAND else 1.5)
        d.text(M + 368, y, 400, 32, P(R(n, 18, INK, font=SEMI)), inset=False)
        d.text(M + 368, y + 32, 400, 24, P(R(s, 15, INK2)), inset=False)
    rail(d, 1056, 496, 768, [
        ("Nhãn", "Mono chữ hoa, tối đa 14 ký tự, đặt trên nền giấy để đường không cắt qua chữ."),
        ("Đường", "Chỉ ngang và dọc. Mũi tên ở đoạn cuối. Không đường chéo trừ biểu đồ cảm xúc."),
        ("Nhấn", "Một nút đặc và một đường emerald. Thứ hai, nếu có, dùng tint."),
    ])


# ============================================================ C. Dùng chung
def agenda(d):
    frame(d, "Mục lục", "Năm phần, đi từ bài toán đến kết quả đo được")
    items = [("Bài toán và giải pháp", "Vì sao hộ gia đình cần biết điện từng thiết bị", "03"),
             ("Kiến trúc", "Next.js, Envoy và các service FastAPI", "08"),
             ("Tính năng chính", "Tổng quan, thiết bị, cảnh báo, Wappi", "14"),
             ("Hiệu năng và kiểm thử", "Lighthouse, ảo hóa danh sách, 468 test", "20"),
             ("Demo và hỏi đáp", "Chạy trên bản triển khai thật", "26")]
    d.shape(M + 24, 288, 2, 4 * 136, fill=RULE)
    for i, (t, s, p) in enumerate(items):
        y = 288 + i * 136
        disc(d, M + 25, y, i + 1, BRAND if i == 0 else PAPER, PAPER if i == 0 else INK)
        d.text(M + 80, y - 24, 1200, 40, P(R(t, 28, INK, font=SEMI)), inset=False)
        d.text(M + 80, y + 18, 1200, 32, P(R(s, 18, INK2)), inset=False)
        d.text(RIGHT - 200, y - 16, 200, 32, P(mono(f"tr. {p}", 12), align="r"), inset=False)


def divider(d, num="02", title="Kiến trúc hướng dịch vụ", sub="Mỗi service một việc, một cơ sở dữ liệu.",
            items=("Bản đồ service", "Một request đi qua cổng", "Hợp đồng API", "Triển khai và quan sát")):
    d.slide(bg=INK)
    d.text(M, 180, 900, 440, P(R(num, 220, BRAND, font=MONO_M, spacing=-12)), inset=False)
    d.text(M, 660, 1000, 100, P(R(title, 60, PAPER, font=SEMI, spacing=-2)), inset=False)
    d.text(M, 780, 1000, 60, P(R(sub, 32, TINT3, font=SERIF)), inset=False)
    for i, t in enumerate(items):
        y = 420 + i * 88
        d.text(1200, y + 24, 120, 40, P(mono(f"{num}.{i + 1}", 13, BRAND)), inset=False)
        d.text(1320, y + 18, RIGHT - 1320, 48, P(R(t, 22, PAPER)), inset=False)
    footer(d, color="8E9893")


def statement(d):
    d.slide(bg=TINT2)
    logos(d)
    d.text(M, 64, 1000, 28, P(mono("Tuyên bố", 13, BRAND_T)), inset=False)
    d.text(M, 384, 1500, 300, P(R("Biểu đồ cho biết nhà mình dùng bao nhiêu điện.", 60, INK, font=SERIF), line=76),
           P(R("Wappi nói vì sao, và nên làm gì trước.", 60, BRAND_T, font=SERIF), line=76), inset=False)
    d.text(M, 720, 1200, 28, P(mono("Nguyên tắc sản phẩm · README backend", 12)), inset=False)
    footer(d)


def big_number(d):
    frame(d, "Kiểm thử / Một con số", "Dashboard có độ phủ dòng lệnh 91,76 %",
          "Nguồn: báo cáo Web chương 5, chạy vitest --coverage ngày 09/12/2026.")
    d.text(M - 8, 248, 1200, 400, P(R("91,76", 200, BRAND_T, font=MONO_M, spacing=-8),
                                    R(" %", 80, MUTED, font=MED)), inset=False)
    d.text(M, 700, 1000, 40, P(R("635 trên 692 dòng lệnh được test chạy qua.", 26, INK2)), inset=False)
    rail(d, 1424, 312, 400, [("Số test", "468 test trong 97 file, chạy trong CI ở mỗi PR."),
                             ("Phần chưa phủ", "Chủ yếu là nhánh lỗi mạng và trang Keycloak.")])


def stat_row(d):
    frame(d, "Tổng quan / Số liệu", "Sản phẩm chạy thật trên dữ liệu công khai",
          "Nguồn: README backend, docker-compose.yml. Dữ liệu demo phát lại từ REFIT, Plegma và ENERTALK.")
    stats = [("04", "nhà", "phát lại qua pipeline của sản phẩm"), ("03", "bộ", "REFIT, Plegma, ENERTALK"),
             ("17", "công cụ", "Wappi gọi để tính số liệu"), ("05", "service", "FastAPI sau một cổng Envoy")]
    for i, (v, u, s) in enumerate(stats):
        x = M + i * 432
        stat(d, x, 328, 400, v, s, u, size=96)
    d.text(M, 760, 1600, 60, P(R("Mỗi con số trên slide này đếm được trong repo.", 32, INK, font=SERIF)), inset=False)


def text_image(d):
    frame(d, "Tính năng / Cảnh báo", "Cảnh báo chỉ ra thay đổi trong cách dùng điện, kèm con số",
          "Ảnh production, nhà REFIT House 2.")
    pts = [("Điện nền", "Mức điện ban đêm khi mọi thiết bị lẽ ra đã tắt."),
           ("Giờ chạy hiếm", "Thiết bị bật vào giờ nó gần như không bao giờ chạy."),
           ("Sắp sang bậc", "Dự kiến cuối kỳ vượt bậc giá tiếp theo.")]
    for i, (h, b) in enumerate(pts):
        y = 264 + i * 152
        d.text(M, y + 16, 80, 32, P(mono(f"0{i + 1}", 12, BRAND_T)), inset=False)
        d.text(M + 72, y + 12, 488, 36, P(R(h, 24, INK, font=SEMI)), inset=False)
        d.text(M + 72, y + 52, 488, 80, P(R(b, 18, INK2), line=26), inset=False)
    browser(d, IMG / "h6-canh-bao-desktop.png", 768, 248, 1056, alt="Trang cảnh báo", crop_h=640)


def compare(d):
    frame(d, "So sánh / Trước và sau", "Từ một con số tổng mỗi ngày đến điện từng thiết bị mỗi giờ")
    cols = [("Hiện nay · EVN CSKH", PAPER2, None, MUTED,
             ["Tổng điện của cả hộ theo ngày", "Không biết thiết bị nào tốn", "Hóa đơn đến cuối kỳ mới biết",
              "Không có gợi ý"]),
            ("WattPrint", TINT2, BRAND, BRAND_T,
             ["Điện từng thiết bị theo giờ, kèm độ tin cậy", "Cảnh báo điện nền và giờ chạy lạ",
              "Tiền dự kiến cuối kỳ và bậc giá", "Wappi đề xuất tối đa 3 việc"])]
    for i, (h, fill, line, ink, rows) in enumerate(cols):
        x = M + i * 880
        card(d, x, 248, 848, 640, fill=fill, line=None)
        if line:
            focus_edge(d, x, 280, 576)
        d.text(x + 48, 280, 760, 28, P(mono(h, 12, ink)), inset=False)
        for j, t in enumerate(rows):
            y = 352 + j * 120
            d.text(x + 48, y + 24, 752, 72, P(R(t, 24, INK if line else INK2, font=SEMI if line else SANS),
                                              line=32), inset=False)


def table_slide(d):
    frame(d, "So sánh / Bảng", "Ba cách theo dõi điện trong nhà",
          "Chi phí ổ cắm đo theo Tuya.vn và Home Assistant Green. Số điểm đo trung bình 10 mỗi hộ.")
    ledger(d, M, 264, [360, 400, 480, 488], ["Cách", "Chi phí", "Mức chi tiết", "Lắp đặt"], [
        ["Ứng dụng EVN", "Miễn phí", "Tổng của hộ, theo ngày", "Không cần"],
        ["Ổ cắm đo từng thiết bị", "4–10 triệu đồng", "Từng thiết bị cắm qua ổ", "Mỗi thiết bị một ổ, tự kết nối"],
        ["WattPrint (NILM)", "Một điểm đo tổng", "Ước tính từng thiết bị, có độ tin cậy", "Một lần ở aptomat"],
    ], row_h=104, size=19, hi=2)
    d.text(M, 720, 1600, 60, P(R("Đổi độ chính xác tuyệt đối lấy chi phí thấp hơn nhiều lần.", 32, INK, font=SERIF)),
           inset=False)


def chart_rail(d):
    frame(d, "Dữ liệu / Biểu đồ", "Điện dồn vào khung 18–22 giờ", MINH_HOA)
    vals = [0.42, 0.38, 0.36, 0.35, 0.35, 0.4, 0.62, 0.8, 0.7, 0.55, 0.5, 0.58, 0.66, 0.6, 0.52, 0.55, 0.68,
            0.9, 1.32, 1.48, 1.41, 1.18, 0.86, 0.6]
    x0, base, bw, scale = M + 64, 864, 40, 360
    for i in range(5):
        y = base - i * 0.4 * scale / 1.6 * 1.6
        d.shape(x0, y, 24 * 52, 1, fill=RULE)
        d.text(M - 8, y - 12, 64, 24, P(R(f"{i * 0.4:.1f}".replace(".", ","), 12, MUTED, font=MONO), align="r"),
               inset=False)
    for i, v in enumerate(vals):
        bar(d, x0 + 12 + i * 52, base, bw, v * scale, BRAND if 18 <= i <= 21 else TINT3)
        if i % 3 == 0:
            d.text(x0 + i * 52, base + 12, 64, 24, P(R(f"{i:02d}", 12, MUTED, font=MONO), align="ctr"), inset=False)
    d.text(M, 232, 900, 24, P(mono("kWh mỗi giờ · trung bình 30 ngày", 10)), inset=False)
    rail(d, 1440, 312, 384, [("Đỉnh", "19 giờ, 1,48 kWh. Điều hòa và bếp điện chạy cùng lúc."),
                             ("Gợi ý", "Dời máy giặt sang sau 22 giờ giúp giảm đỉnh khoảng 12 %.")])


def timeline(d):
    frame(d, "Kế hoạch / Tiến độ", "Năm giai đoạn trong một học kỳ", MINH_HOA)
    phases = [("Khảo sát", "T1–T2", "Đề bài, người dùng, dữ liệu công khai"),
              ("Thiết kế", "T3–T4", "Kiến trúc, API, giao diện"),
              ("Xây dựng", "T5–T10", "Dashboard, service, Wappi"),
              ("Kiểm thử", "T11–T12", "Test, Lighthouse, sửa lỗi"),
              ("Bàn giao", "T13–T14", "Báo cáo, video, vấn đáp")]
    span = (RIGHT - M) / 5
    d.shape(M, 400, RIGHT - M, 2, fill=RULE)
    d.shape(M, 400, span * 3.4, 2, fill=BRAND)
    for i, (t, w, s) in enumerate(phases):
        x = M + i * span
        d.shape(x, 384, 2, 34, fill=BRAND if i < 4 else MUTED)
        d.text(x + 16, 320, span - 32, 28, P(mono(w, 12, BRAND_T if i < 4 else MUTED)), inset=False)
        d.text(x + 16, 440, span - 32, 36, P(R(t, 24, INK, font=SEMI)), inset=False)
        d.text(x + 16, 484, span - 40, 80, P(R(s, 17, INK2), line=26), inset=False)
    x = M + span * 3.4
    d.shape(x - 8, 393, 16, 16, fill=BRAND, line=(PAPER, 3), geom="ellipse")
    tag(d, x, 360, "Hôm nay", BRAND_T)
    card(d, M, 680, RIGHT - M, 160, fill=PAPER2, line=None)
    d.text(M + 32, 704, 400, 24, P(mono("Rủi ro tiến độ", 11, WARN)), inset=False)
    d.text(M + 32, 744, 1600, 72, P(R("Kiểm thử trùng tuần thi giữa kỳ. Chốt tính năng trước tuần 10.", 22, INK)),
           inset=False)


def flow_rules(d):
    # Slide nghiệp vụ: luồng xử lý trên, quy tắc dưới; mỗi số lấy từ tài liệu nghiệp vụ và nêu nguồn.
    frame(d, "Nghiệp vụ / Luồng và quy tắc", "Cảnh báo và theo dõi ngưỡng",
          "Insight worker; wattprint-fastapi/docs/business/05 (05-NV-04 đến 05-NV-07, 05-NV-10).")
    chain(d, 248, [("Detector 5 phút", "Sắp vượt bậc, điện chờ, tải lạ, bất thường thiết bị"),
                   ("Watch", "Ngưỡng do người hoặc Wappi đặt, đo mỗi 1–60 phút"),
                   ("Cảnh báo", "Cùng khóa thì cập nhật, hết điều kiện thì tự đóng"),
                   ("Sự kiện", "energy.alert.opened tới service notification"),
                   ("Gửi", "Đọc lại trạng thái, đã qua thì không gửi")], h=168)
    ledger(d, M, 464, [520, 1208], ["Quy tắc", "Cách làm"], [
        ["Phản hồi người dùng", "Mỗi phiếu “không bất thường” trong 90 ngày nới ngưỡng 0,5 dải chuẩn, trần 3 lần"],
        ["Giới hạn watch", "Tối đa 10 watch chạy; đặt ngưỡng đã vượt trả 409 already_crossed"],
        ["Vòng đời watch", "active → fired, expired; 3 lần đo lỗi liên tiếp thành broken và báo lỗi"],
        ["Chống trùng", "Watch lặp chỉ báo một lần mỗi giờ, ngày, kỳ hoặc lượt chạy"],
        ["Quyền", "Khách demo chỉ xem; đánh dấu, phản hồi và đặt watch trả 403 home_read_only"],
    ], row_h=72, size=17)


def team(d):
    # Mỗi người hai phần như bảng phân công gốc: sản phẩm làm ra và tài liệu, quản lý dự án.
    frame(d, "Nhóm / Vai trò", "Nhóm và phân công",
          "Theo wattprint-fastapi/docs/course/phan-cong.md.")
    people = [("Nguyễn Trường Giang", "B23DCCC055 · trưởng nhóm · AI/Data",
               "Wappi, Tổng quan, Thống kê, Thiết bị; service energy, copilot, text2sql",
               "Quản lý dự án, soát toàn bộ tài liệu, cung cấp số liệu kỹ thuật", "59,6"),
              ("Lê Thị Hà", "B23DCCC056 · full-stack · tester",
               "Hóa đơn, Cài đặt; service account",
               "Báo cáo Web, slide, bài toán và nghiệp vụ, thiết kế kiến trúc", "19,9"),
              ("Nguyễn Thị Quỳnh Trang", "B23DCCC160 · trưởng kiểm thử",
               "Cảnh báo, Kế hoạch tiết kiệm; service notification",
               "Thiết kế API, kiểm thử, triển khai, README, hướng dẫn sử dụng", "20,5")]
    for i, (n, sid, product, docs, pct) in enumerate(people):
        x = M + i * 584
        card(d, x, 248, 560, 600, fill=PAPER2, line=None)
        d.text(x + 40, 280, 480, 40, P(R(n, 26, INK, font=SEMI)), inset=False)
        d.text(x + 40, 324, 480, 24, P(mono(sid, 11, BRAND_T)), inset=False)
        for j, (head, body) in enumerate([("Sản phẩm", product), ("Tài liệu, quản lý", docs)]):
            y = 380 + j * 140
            d.text(x + 40, y, 480, 24, P(mono(head, 11)), inset=False)
            d.text(x + 40, y + 28, 480, 72, P(R(body, 18, INK2), line=26), inset=False)
        d.text(x + 40, 768, 300, 48, P(R(pct, 32, BRAND_T, font=MONO_M), R(" % commit", 14, MUTED, font=MED)),
               inset=False)


def quote(d):
    frame(d, "Người dùng / Câu hỏi", "Câu người dùng hỏi nhiều nhất là về tiền, không phải về kWh",
          "Câu hỏi lấy từ gợi ý mở đầu của Wappi trên production. Câu trả lời rút gọn.")
    d.text(M, 280, 980, 40, P(R("“", 120, BRAND, font=SERIF)), inset=False)
    d.text(M, 400, 960, 260, P(R("Vì sao tiền điện kỳ này cao hơn kỳ trước?", 56, INK, font=SERIF), line=72),
           inset=False)
    d.text(M, 640, 900, 28, P(mono("Chủ hộ · câu gợi ý số 2", 12)), inset=False)
    card(d, 1152, 280, 672, 560, fill=PAPER2, line=None)
    d.pic("wappi-curious-t-avatar-g-c-c-a.png", 1192, 320, 64, 68, alt="Wappi")
    d.text(1272, 332, 480, 32, P(R("Wappi", 20, INK, font=SEMI)), inset=False)
    d.text(1272, 364, 480, 24, P(mono("Đã dùng 2 công cụ", 10, BRAND_T)), inset=False)
    d.text(1192, 424, 592, 300, P(R("Kỳ này nhà bạn dùng nhiều hơn 46 kWh, phần lớn từ điều hòa vào các đêm nóng. "
                                    "Vì vượt sang bậc 3 nên mỗi kWh thêm đắt hơn.", 20, INK2), line=32), inset=False)
    pill(d, 1192, 776, "Ước tính", WARN, WARN_T)
    pill(d, 1320, 776, "Có nguồn", BRAND_T, TINT)


def code_walk(d):
    frame(d, "Web / Đọc code", "Danh sách chỉ ảo hóa khi đủ dài, dưới 30 dòng thì render hết",
          "Nguồn: apps/dashboard/hooks/use-virtual-rows.ts.")
    lines = ["const virtual = rows.length >= threshold   // 30",
             "const virtualizer = useVirtualizer({",
             "  count: virtual ? rows.length : 0,",
             "  getScrollElement,",
             "  estimateSize: () => estimateSize,",
             "  overscan,                              // 6",
             "  getItemKey: (index) => getKey(rows[index], index),",
             "})"]
    h = code(d, M, 264, 1104, lines, size=15, title="use-virtual-rows.ts")
    notes = [(0, "Ngưỡng", "Dưới 30 dòng, đo và đặt vị trí tốn hơn phần tiết kiệm được."),
             (2, "count", "Bằng 0 khi không ảo hóa, nên virtualizer không làm gì."),
             (5, "overscan", "Render thêm 6 dòng ngoài màn hình để cuộn không bị trắng."),
             (6, "getItemKey", "Khóa ổn định, React giữ được trạng thái của từng dòng.")]
    for i, (ln, k, s) in enumerate(notes):
        ly = 264 + 64 + ln * 45 + 22
        ty = 280 + i * 152
        edge(d, [(M + 1104, ly), (1260, ly), (1260, ty + 12), (1280, ty + 12)], BRAND, 1.25, arrow=False)
        d.shape(M + 1098, ly - 6, 12, 12, fill=BRAND, geom="ellipse")
        d.text(1296, ty, 528, 24, P(mono(k, 11, BRAND_T)), inset=False)
        d.text(1296, ty + 32, 528, 90, P(R(s, 17, INK2), line=26), inset=False)
    _ = h


def demo(d):
    frame(d, "Demo", "Chạy trên bản triển khai thật",
          "Tài khoản demo do nhóm cung cấp lúc vấn đáp, không in trên slide.")
    # QR và đường dẫn chung một khối, ngang mép trên ảnh; ảnh chọn màn chưa dùng ở slide khác.
    card(d, M, 248, 816, 176, fill=PAPER2, line=None)
    d.pic(str(IMG / "qr-demo.png"), M + 16, 264, 144, 144, alt="Mã QR tới wattprint-dashboard.vercel.app")
    d.text(M + 192, 276, 600, 24, P(mono("Đường dẫn", 11, BRAND_T)), inset=False)
    d.text(M + 192, 310, 616, 48, P(R("wattprint-dashboard", 24, INK, font=MONO_M, spacing=-1),
                                    R(".vercel.app", 24, MUTED, font=MONO_M, spacing=-1)), inset=False)
    d.text(M + 192, 364, 600, 32, P(R("Quét mã để mở trên điện thoại.", 17, INK2)), inset=False)
    steps = ["Đăng nhập qua Keycloak", "Xem tổng quan và tiền dự kiến", "Mở một cảnh báo điện nền",
             "Hỏi Wappi vì sao, chọn một việc"]
    for i, t in enumerate(steps):
        y = 464 + i * 80
        disc(d, M + 24, y + 20, i + 1, BRAND if i == 3 else PAPER, PAPER if i == 3 else INK, 20)
        d.text(M + 72, y + 2, 800, 36, P(R(t, 20, INK)), inset=False)
    browser(d, IMG / "h6-thiet-bi-desktop.png", 1008, 248, 816, alt="Trang thiết bị trên desktop")


def qa_end(d):
    d.slide(bg=INK)
    d.pic("wappi-celebrate-t-avatar-g-c-c.png", M, 136, 112, 119, alt="Wappi")
    d.text(M, 320, 1060, 100, P(R("Cảm ơn thầy và các bạn.", 60, PAPER, font=SERIF)), inset=False)
    d.text(M, 456, 1000, 48, P(R("Nhóm sẵn sàng nhận câu hỏi.", 28, TINT3)), inset=False)
    # QR trên nền trắng để máy quét đọc được trên slide tối
    card(d, M, 616, 232, 232, fill=PAPER, line=None)
    d.pic(str(IMG / "qr-demo.png"), M + 16, 632, 200, 200, alt="Mã QR tới wattprint-dashboard.vercel.app")
    for j, (head, body) in enumerate([("Demo", "wattprint-dashboard.vercel.app"),
                                      ("Frontend", "github.com/daFoggo/wattprint-nextjs"),
                                      ("Backend", "github.com/daFoggo/wattprint-backend")]):
        y = 624 + j * 76
        d.text(M + 280, y, 700, 24, P(mono(head, 11, BRAND)), inset=False)
        d.text(M + 280, y + 26, 700, 36, P(R(body, 20, PAPER, font=MONO_M)), inset=False)
    phone(d, IMG / "h6-tong-quan-375.png", 1176, 160, 300, alt="Tổng quan trên điện thoại")
    phone(d, IMG / "h6-canh-bao-375.png", 1524, 240, 300, alt="Cảnh báo trên điện thoại")
    footer(d, color="8E9893")


def references(d):
    frame(d, "Tài liệu tham khảo", "Nguồn của các con số trong bài")
    refs = ["Ta, IGC, 2025. Thí điểm hóa đơn ước tính theo ngày với 45.000 hộ.",
            "Attari, Dekay, Davidson, Bruine de Bruin. Public perceptions of energy consumption and savings. PNAS, 2010.",
            "SGGP, 22/06/2026. Tra cứu tiền điện hằng ngày trên app dùng chung của EVN.",
            "Tuya.vn. Ổ cắm đo điện TC1, bảng giá.", "Home Assistant Green, trang sản phẩm.",
            "Kelly, Knottenbelt. The UK-DALE and REFIT datasets. Scientific Data.",
            "Next.js documentation: Cache Components, Partial Prerendering.",
            "Envoy Proxy documentation: JWT authentication filter."]
    for i, t in enumerate(refs):
        y = 256 + i * 84
        d.text(M, y + 24, 80, 32, P(R(f"[{i + 1}]", 16, BRAND_T, font=MONO_M)), inset=False)
        d.text(M + 96, y + 22, 1600, 40, P(R(t, 18, INK2)), inset=False)


# ============================================================ D. Web
def layers(d):
    frame(d, "Web / Kiến trúc tầng", "Mọi lời gọi dữ liệu đi qua một tầng DAL phía server",
          "Nguồn: docs/project-structure.md và docs/data-fetching.md.")
    rows = [("Trình duyệt", "React 19 · Client Components chỉ ở nơi cần tương tác", "service"),
            ("Next.js 16 · App Router", "Server Components · Cache Components · Suspense", "focal"),
            ("DAL và Server Actions", "Kiểm tra phiên, gọi API, chuẩn hóa lỗi", "service"),
            ("Envoy gateway", "JWT · định tuyến /api/*", "store"),
            ("Service FastAPI", "core · account · copilot · text2sql · notification", "external")]
    for i, (n, s, k) in enumerate(rows):
        y = 248 + i * 144
        node(d, M + 320, y, 1088, 104, n, s, k, 22)
        d.text(M, y + 36, 280, 32, P(mono(f"Tầng 0{i + 1}", 12, BRAND_T if k == "focal" else MUTED)), inset=False)
        if i:
            edge(d, [(M + 864, y - 40), (M + 864, y)])
    rail(d, 1568, 264, 256, [("Luật", "Component không gọi fetch trực tiếp."), ("Vì sao", "Một chỗ kiểm tra quyền.")])


def render_table(d):
    frame(d, "Web / Chiến lược render", "Mỗi trang chọn cách render theo độ tươi của dữ liệu",
          "Đối chiếu docs/data-fetching.md và docs/performance-optimization.md trước khi dùng.")
    ledger(d, M, 264, [400, 440, 888], ["Trang", "Cách render", "Lý do"], [
        ["Landing (apps/web)", "Tĩnh, build sẵn", "Nội dung ít đổi, cần LCP thấp cho SEO"],
        ["Tổng quan", "Cache Components", "Khung tĩnh render ngay, số liệu stream trong Suspense"],
        ["Cảnh báo", "Server, phân trang", "5 dòng mỗi trang, tổng số qua X-Total-Count"],
        ["Wappi", "Client, SSE", "Câu trả lời stream từng phần, panel tải bằng next/dynamic"],
        ["Cài đặt nhà", "Server Actions", "Ghi dữ liệu, gọi refresh() sau khi lưu"],
    ], row_h=96, size=18, hi=1)


def rbac(d):
    frame(d, "Web / Phân quyền", "Quyền gắn với vai trò trong từng nhà, không gắn với tài khoản", MINH_HOA)
    roles = ["Chủ nhà", "Thành viên", "Khách xem"]
    perms = [("Xem tổng quan, thiết bị", [1, 1, 1]), ("Hỏi Wappi", [1, 1, 0]), ("Chọn kế hoạch tiết kiệm", [1, 1, 0]),
             ("Sửa thông tin nhà, biểu giá", [1, 0, 0]), ("Mời, xóa thành viên", [1, 0, 0])]
    x0, cw = M + 640, 352
    for j, r in enumerate(roles):
        d.text(x0 + j * cw, 256, cw, 28, P(mono(r, 12, INK if j == 0 else MUTED), align="ctr"), inset=False)
    d.shape(M, 296, RIGHT - M, 2, fill=INK)
    for i, (p, v) in enumerate(perms):
        y = 298 + i * 112
        if i == 3:
            d.shape(M, y, RIGHT - M, 112, fill=TINT2)
        d.text(M + 16, y, 600, 112, P(R(p, 20, INK, font=SEMI)), inset=False, anchor="ctr")
        for j, ok in enumerate(v):
            cx = x0 + j * cw + cw / 2
            if ok:
                d.shape(cx - 18, y + 38, 36, 36, fill=BRAND if j == 0 else TINT, geom="ellipse")
            else:
                d.shape(cx - 12, y + 55, 24, 2, fill=MUTED)
        d.shape(M, y + 111, RIGHT - M, 1, fill=RULE)


def performance(d):
    frame(d, "Web / Hiệu năng", "Ảo hóa danh sách: mở hội thoại 240 tin nhanh hơn 7 lần",
          "Nguồn: báo cáo Web chương 5 và evidence/evidence.md.")
    stat(d, M, 232, 520, "550", "Thời gian mở hội thoại Wappi", "ms", before="3.916 ms")
    stat(d, 680, 232, 520, "1.583", "Số node DOM", "node", before="11.188")
    stat(d, 1264, 232, 520, "242", "Long task dài nhất", "ms", before="2.082 ms")
    ledger(d, M, 560, [360, 900], ["Kỹ thuật", "Dùng ở đâu"], [
        ["Code-splitting", "next/dynamic cho panel Wappi, React.lazy ở theme Keycloak"],
        ["useMemo, useCallback", "Giữ ổn định Context của panel và dependency của effect"],
        ["Phân trang server", "/dashboard/alerts?page=N, 5 dòng, X-Total-Count"],
        ["Virtualization", "Thread chat từ 30 tin, @tanstack/react-virtual"],
    ], row_h=72, hi=3)
    rail(d, 1424, 560, 400, [
        ("Lighthouse mobile", "9 trang đạt hiệu năng 98–100, LCP dưới 2,2 giây, CLS bằng 0."),
        ("Cách đo", "Trung vị 3 lần, CPU chậm 4 lần, dữ liệu mô phỏng 240 tin."),
    ])


def annotated(d):
    frame(d, "Web / Màn hình", "Tổng quan trả lời: dùng bao nhiêu, tốn bao nhiêu, có gì lạ",
          "Ảnh production ngày 28/11/2026, nhà REFIT House 2, khổ 1440 px.")
    h = browser(d, IMG / "h6-tong-quan-desktop.png", M, 240, 1104, alt="Tổng quan desktop", crop_h=700)
    _ = h
    notes = [(330, "Điện theo thiết bị", "Vòng tròn cộng đủ 100 %, phần chưa rõ gom vào “Khác”.", 520, 450),
             (560, "Tiền dự kiến", "Tính từ điện tổng theo bậc giá EVN.", 1020, 400),
             (790, "Cảnh báo cần xem", "Hai cảnh báo mới nhất, bấm để hỏi Wappi.", 520, 760)]
    for ty, k, s, dx, dy in notes:
        edge(d, [(1264, ty + 12), (dx, ty + 12), (dx, dy)] if dy != ty + 12 else [(1264, ty), (dx, dy)],
             BRAND, 1.25, arrow=False)
        d.shape(dx - 7, dy - 7, 14, 14, fill=BRAND, line=(PAPER, 2), geom="ellipse")
        d.text(1296, ty, 528, 24, P(mono(k, 11, BRAND_T)), inset=False)
        d.text(1296, ty + 32, 528, 80, P(R(s, 17, INK2), line=26), inset=False)


def responsive(d):
    frame(d, "Web / Responsive", "Một giao diện, hai khổ: desktop 1440 và điện thoại 375",
          "Ảnh production, cùng một trang Thiết bị.")
    browser(d, IMG / "h6-thiet-bi-desktop.png", M, 248, 1200, alt="Thiết bị desktop", crop_h=640)
    phone(d, IMG / "h6-thiet-bi-375.png", 1440, 248, 300, alt="Thiết bị 375")
    d.text(M, 952 - 24, 600, 24, P(mono("≥ 1024 · sidebar cố định", 11, BRAND_T)), inset=False)
    d.text(1440, 920, 384, 24, P(mono("< 768 · menu thu gọn", 11, BRAND_T)), inset=False)


# ============================================================ E. SOA
def architecture(d):
    frame(d, "SOA / Bản đồ service", "Mọi request đi qua một cổng Envoy trước khi tới service",
          "Nguồn: wattprint-fastapi/docker-compose.yml. Worker NILM, insight và replay chạy nền, không vẽ ở đây.")
    node(d, M, 336, 280, 96, "Web và dashboard", "Next.js 16")
    node(d, M, 560, 280, 96, "Ứng dụng mobile", "Expo")
    node(d, 528, 448, 280, 96, "Envoy gateway", "JWT · định tuyến", "focal")
    node(d, 528, 256, 280, 96, "Keycloak", "OIDC · realm", "external")
    edge(d, [(376, 384), (452, 384), (452, 480), (528, 480)])
    edge(d, [(376, 608), (452, 608), (452, 512), (528, 512)])
    edge(d, [(668, 448), (668, 352)], label="JWKS")
    boundary(d, 920, 240, 520, 680, "Services · FastAPI")
    svcs = [("core", "điện · hóa đơn · NILM"), ("account", "nhà · thành viên"),
            ("copilot (Wappi)", "17 công cụ · RAG"), ("text2sql", "SQL chỉ đọc"),
            ("notification", "email · cảnh báo")]
    for i, (n, s) in enumerate(svcs):
        node(d, 960, 292 + i * 120, 440, 96, n, s)
    edge(d, [(808, 496), (920, 496)], color=BRAND, label="/api/*")
    node(d, 1536, 400, 288, 96, "PostgreSQL", "1 DB / service", "store")
    node(d, 1536, 600, 288, 96, "RabbitMQ", "sự kiện", "store")
    edge(d, [(1440, 448), (1536, 448)])
    edge(d, [(1440, 648), (1536, 648)])


def sequence(d):
    frame(d, "SOA / Sequence", "Một câu hỏi cho Wappi đi qua năm thành phần",
          "Rút gọn từ luồng copilot → text2sql. Bước kiểm tra JWT có cache JWKS nên không gọi Keycloak mỗi lần.")
    actors = ["Dashboard", "Envoy", "copilot", "text2sql", "PostgreSQL"]
    xs = [M + 120 + i * (RIGHT - M - 240) / 4 for i in range(5)]
    for i, (x, a) in enumerate(zip(xs, actors)):
        node(d, x - 120, 248, 240, 72, a, "", "focal" if a == "copilot" else "store" if i == 4 else "service")
        d.connector(x, 320, 0, 600, RULE, 1.5, dash="dash")
    msgs = [(0, 1, "POST /api/chat", BRAND), (1, 2, "JWT hợp lệ", MUTED), (2, 3, "câu hỏi + nhà", MUTED),
            (3, 4, "SELECT chỉ đọc", MUTED), (4, 3, "hàng dữ liệu", MUTED), (3, 2, "bảng kết quả", MUTED),
            (2, 0, "SSE từng phần", BRAND)]
    for i, (a, b, t, c) in enumerate(msgs):
        y = 384 + i * 80
        edge(d, [(xs[a], y), (xs[b], y)], color=c, dash=None if a < b else "dash", label=t)
    d.shape(xs[2] - 8, 440, 16, 400, fill=TINT, line=(BRAND, 1))


def deployment(d):
    frame(d, "SOA / Triển khai", "Một file compose dựng cả hệ thống, mỗi service một container",
          "Nguồn: wattprint-fastapi/docker-compose.yml. Dashboard triển khai riêng trên Vercel.")
    # 7 nodes: containers are grouped by role so the slide keeps the 9-node rule it teaches
    node(d, M, 520, 280, 104, "Vercel", "dashboard Next.js", "external")
    boundary(d, 480, 256, 1344, 656, "Máy chủ · docker compose")
    node(d, 544, 520, 240, 104, "envoy", "jwt · định tuyến", "focal")
    node(d, 544, 760, 240, 104, "keycloak", "+ keycloak-db", "service")
    node(d, 912, 312, 400, 152, "5 service FastAPI", "core · account · copilot · text2sql · notification", "service")
    node(d, 912, 696, 400, 152, "4 worker nền", "text2sql-worker · nilm · insight · replay", "service")
    node(d, 1440, 312, 320, 152, "5 Postgres + qdrant", "1 DB / service · vector", "store")
    node(d, 1440, 696, 320, 152, "rabbitmq", "sự kiện", "store")
    edge(d, [(376, 572), (544, 572)], color=BRAND, label="HTTPS")
    edge(d, [(784, 572), (848, 572), (848, 388), (912, 388)])
    edge(d, [(664, 624), (664, 760)], dash="dash", label="JWKS")
    edge(d, [(1312, 388), (1440, 388)])
    edge(d, [(1112, 464), (1112, 696)], dash="dash", label="sự kiện")
    edge(d, [(1312, 772), (1440, 772)], dash="dash")


def contract(d):
    frame(d, "SOA / Hợp đồng API", "Phân trang trả tổng số trong header, thân chỉ chứa dữ liệu",
          "Endpoint thật; số dòng và giá trị trong ví dụ là minh họa.")
    code(d, M, 248, 1000, ["$ curl -H 'Authorization: Bearer <jwt>' \\",
                           "    /insights/alerts?limit=5&offset=5",
                           "HTTP/1.1 200 OK",
                           "X-Total-Count: 37",
                           "[ { \"id\": 412, \"kind\": \"baseload\",",
                           "    \"watts\": 381, \"since\": \"2026-12-07\" }, … ]"], size=15, title="request")
    ledger(d, M, 640, [560, 440], ["Quy ước", "Giá trị"], [
        ["Trang", "limit=5, offset"], ["Tổng số", "X-Total-Count"], ["Lỗi", "{detail, code}"]], row_h=64, size=16)
    rail(d, 1200, 264, 624, [("Vì sao header", "Thân là một mảng, client cũ không phải đổi cách đọc."),
                             ("Xác thực", "Envoy kiểm tra JWT trước, service chỉ đọc claim đã xác minh."),
                             ("Phiên bản", "Thêm trường là tương thích; đổi tên trường phải qua phiên bản mới.")])


def observability(d):
    frame(d, "SOA / Vận hành", "Ba con số nhóm theo dõi cho mỗi service", MINH_HOA)
    stats = [("99,5", "%", "Tỷ lệ request thành công trong 7 ngày"), ("180", "ms", "Độ trễ p95 qua Envoy"),
             ("0", "lỗi", "Tin nhắn RabbitMQ bị bỏ trong tuần")]
    for i, (v, u, s) in enumerate(stats):
        x = M + i * 576
        stat(d, x, 256, 520, v, s, u, size=72)
    ledger(d, M, 616, [360, 360, 360, 648], ["Service", "Thành công", "p95", "Ghi chú"], [
        ["core", "99,8 %", "120 ms", "Truy vấn điện theo giờ có index"],
        ["copilot", "98,1 %", "2,4 s", "Phụ thuộc mô hình ngôn ngữ, stream bằng SSE"],
        ["text2sql", "99,0 %", "640 ms", "Chặn mọi câu lệnh ghi"]], row_h=72, size=17, hi=1, mono_cols=(1, 2))


# ============================================================ F. Mobile
def phones(d):
    frame(d, "Mobile / Màn hình", "Bốn màn chính trên điện thoại",
          "Ảnh web app ở bề rộng 375 px. Ứng dụng Expo hiện là bản mock.")
    screens = [("tong-quan", "01 / Tổng quan", "Điện hôm nay, tiền dự kiến"),
               ("thiet-bi", "02 / Thiết bị", "Điện từng thiết bị, độ tin cậy"),
               ("canh-bao", "03 / Cảnh báo", "Điện nền, giờ bất thường"),
               ("wappi", "04 / Wappi", "Hỏi bằng chữ hoặc giọng nói")]
    for i, (f, c, t) in enumerate(screens):
        x = 168 + i * 416
        h = phone(d, IMG / f"h6-{f}-375.png", x, 240, 300, alt=c)
        d.text(x, 240 + h + 20, 300, 24, P(mono(c, 11, BRAND_T)), inset=False)
        d.text(x, 240 + h + 48, 300, 28, P(R(t, 16, INK2)), inset=False)


def user_flow(d):
    frame(d, "Mobile / Luồng", "Từ thông báo đến kế hoạch trong ba lần chạm",
          "Ảnh web app ở bề rộng 375 px.")
    flow = [("tong-quan", "Mở thông báo"), ("canh-bao", "Xem cảnh báo"), ("wappi", "Hỏi vì sao")]
    for i, (f, t) in enumerate(flow):
        x = M + 64 + i * 576
        h = phone(d, IMG / f"h6-{f}-375.png", x, 248, 280, alt=t)
        disc(d, x + 140, 248 + h + 48, i + 1, BRAND if i == 2 else PAPER, PAPER if i == 2 else INK, 20)
        d.text(x, 248 + h + 80, 280, 32, P(R(t, 18, INK, font=SEMI), align="ctr"), inset=False)
        if i < 2:
            edge(d, [(x + 312, 520), (x + 544, 520)], color=BRAND, label="chạm")


def state_matrix(d):
    frame(d, "Mobile / Trạng thái", "Mỗi màn có đủ năm trạng thái trước khi bàn giao", MINH_HOA)
    states = ["Có dữ liệu", "Đang tải", "Rỗng", "Lỗi", "Ngoại tuyến"]
    screens = [("Tổng quan", "11111"), ("Thiết bị", "11110"), ("Cảnh báo", "11111"), ("Wappi", "11011"),
               ("Kế hoạch", "11100")]
    x0, cw = M + 360, 272
    for j, s in enumerate(states):
        d.text(x0 + j * cw, 256, cw, 28, P(mono(s, 11), align="ctr"), inset=False)
    d.shape(M, 296, RIGHT - M, 2, fill=INK)
    for i, (n, v) in enumerate(screens):
        y = 298 + i * 112
        d.text(M + 16, y, 340, 112, P(R(n, 20, INK, font=SEMI)), inset=False, anchor="ctr")
        for j, ok in enumerate(v):
            cx = x0 + j * cw + cw / 2
            if ok == "1":
                pill(d, cx - (2 * 13 * 1.25 + 28) / 2, y + 42, "Có", BRAND_T, TINT)  # pill() width formula
            else:
                pill(d, cx - (5 * 13 * 1.25 + 28) / 2, y + 42, "Thiếu", ERR, ERR_T)
        d.shape(M, y + 111, RIGHT - M, 1, fill=RULE)


def devices(d):
    frame(d, "Mobile / Thiết bị test", "Kiểm trên ba khổ màn và hai hệ điều hành", MINH_HOA)
    ledger(d, M, 264, [440, 280, 280, 280, 448], ["Thiết bị", "Hệ điều hành", "Khổ", "Kết quả", "Ghi chú"], [
        ["Pixel 7 (giả lập)", "Android 15", "412 × 915", "Pass", "Bản chính"],
        ["Galaxy A14", "Android 14", "384 × 854", "Pass", "Máy cấu hình thấp"],
        ["iPhone 13", "iOS 18", "390 × 844", "Pass", "Safari"],
        ["iPhone SE", "iOS 17", "375 × 667", "Lỗi", "Thanh dưới che nút gửi"],
    ], row_h=96, size=18, hi=3, mono_cols=(2,))


# ============================================================ G. BA
def stakeholders(d):
    frame(d, "BA / Các bên liên quan", "Chủ hộ là người duy nhất vừa quan tâm cao vừa quyết định", MINH_HOA)
    x0, y0, s = M + 64, 264, 640
    for i in range(2):
        for j in range(2):
            card(d, x0 + j * 328, y0 + i * 328, 320, 320, fill=TINT2 if (i, j) == (0, 1) else PAPER2, line=None)
    labels = [("Giữ hài lòng", 0, 0), ("Quản lý sát", 0, 1), ("Theo dõi", 1, 0), ("Thông tin đầy đủ", 1, 1)]
    for t, i, j in labels:
        d.text(x0 + j * 328 + 20, y0 + i * 328 + 16, 280, 24, P(mono(t, 10)), inset=False)
    d.text(M - 24 - s / 2, y0 + s / 2 - 16, s, 32, P(mono("Ảnh hưởng →", 10), align="ctr"), inset=False, rot=16200000)  # 270° in OOXML units
    d.text(x0, y0 + 664, s, 24, P(mono("Mức quan tâm →", 10), align="ctr"), inset=False)
    dots = [("Chủ hộ", 560, 320, True), ("Giảng viên", 200, 380, False), ("Thành viên", 540, 700, False),
            ("EVN", 180, 640, False), ("Nguồn dữ liệu", 330, 820, False)]
    for n, x, y, f in dots:
        d.shape(x0 + x - 12, y - 12, 24, 24, fill=BRAND if f else INK2, geom="ellipse")
        d.text(x0 + x + 20, y - 14, 220, 28, P(R(n, 16, INK, font=SEMI if f else SANS)), inset=False)
    ledger(d, 1056, 264, [240, 528], ["Bên", "Cần gì"], [
        ["Chủ hộ", "Biết thiết bị nào tốn, tiết kiệm được bao nhiêu"],
        ["Thành viên", "Xem nhanh, không phải cài thêm gì"],
        ["Giảng viên", "Kiến trúc rõ, chạy được, có số đo"],
        ["EVN", "Không chịu ảnh hưởng, chỉ là nguồn biểu giá"]], row_h=80, size=16, hi=0)


def swimlane(d):
    frame(d, "BA / Swimlane", "Từ điện nền tăng đến việc chủ hộ chọn làm",
          "Minh họa quy trình, dựa trên tính năng cảnh báo và kế hoạch đang có.")
    lanes = ["Chủ hộ", "Web app", "Wappi", "Hệ thống"]
    phases = ["Phát hiện", "Thông báo", "Hỏi", "Giải thích", "Chọn việc", "Đo lại"]
    col = lambda i: 320 + i * 252  # noqa: E731
    for i, p in enumerate(phases):
        d.text(col(i), 236, 228, 24, P(mono(f"{i + 1:02d} {p}", 11, BRAND_T)), inset=False)
    for j, name in enumerate(lanes):
        y = 272 + j * 164
        d.shape(M, y, RIGHT - M, 1, fill=RULE)
        d.shape(M, y + 1, 200, 163, fill=PAPER2)
        d.text(M + 20, y, 170, 164, P(R(name, 17, INK, font=SEMI)), inset=False, anchor="ctr")
    d.shape(M, 272 + 4 * 164, RIGHT - M, 1, fill=RULE)
    steps = [(3, 0, "A1", "Điện nền tăng\nbất thường"), (1, 1, "B1", "Hiện cảnh báo\ntrên dashboard"),
             (0, 2, "C1", "Mở cảnh báo,\nhỏi vì sao"), (2, 3, "D1", "Giải thích,\nđề xuất 3 việc"),
             (0, 4, "C2", "Chọn tối đa\n3 việc"), (3, 5, "A2", "So cuối kỳ\nvới kỳ vọng")]
    boxes = []
    for lane, c, code_, text in steps:
        x, y = col(c), 272 + lane * 164 + 26
        focus = code_ == "C2"
        card(d, x, y, 228, 112, fill=TINT2 if focus else PAPER, line=BRAND if focus else RULE)
        if focus:
            focus_edge(d, x, y + 16, 80)
        d.text(x + 20, y + 14, 190, 24, P(mono(code_, 11, BRAND_T)), inset=False)
        d.text(x + 20, y + 40, 196, 64, P(R(text, 16, INK, font=SEMI), line=22), inset=False)
        boxes.append((x, y))
    for (x1, y1), (x2, y2) in zip(boxes, boxes[1:]):
        mid = x1 + 228 + 12
        pts = [(x1 + 228, y1 + 56), (mid, y1 + 56), (mid, y2 + 56), (x2, y2 + 56)]
        edge(d, pts if y1 != y2 else [pts[0], pts[3]])


def use_case(d):
    frame(d, "BA / Use case", "Năm use case chính của chủ hộ",
          "Use case rút từ tính năng đang có trên production.")
    node(d, M, 472, 200, 96, "Chủ hộ", "tác nhân chính", "service")
    node(d, M, 760, 200, 80, "Thành viên", "chỉ xem", "muted", 16)
    boundary(d, 448, 248, 1024, 704, "Hệ thống WattPrint")
    cases = [("UC1", "Xem điện và tiền dự kiến"), ("UC2", "Xem điện từng thiết bị"), ("UC3", "Xử lý cảnh báo"),
             ("UC4", "Hỏi Wappi"), ("UC5", "Lập kế hoạch tiết kiệm")]
    for i, (c, t) in enumerate(cases):
        y = 296 + i * 128
        focus = c == "UC5"
        d.shape(640, y, 640, 96, fill=TINT2 if focus else PAPER, line=(BRAND if focus else INK, 1.5),
                geom="ellipse", anchor="ctr", paras=[P(mono(c, 10, BRAND_T), align="ctr"),
                                                     P(R(t, 18, INK, font=SEMI), align="ctr")], inset=False)
        edge(d, [(M + 200, 520), (560, 520), (560, y + 48), (640, y + 48)], arrow=False)
    edge(d, [(M + 100, 760), (M + 100, 568)], dash="dash", label="kế thừa")
    node(d, 1568, 472, 256, 96, "Keycloak", "xác thực", "external")
    edge(d, [(1472, 520), (1568, 520)], dash="dash")


def story_map(d):
    frame(d, "BA / User story map", "Đường MVP cắt ngang mỗi hoạt động ở câu chuyện đầu tiên",
          "Story rút từ tính năng đang có; xếp hạng minh họa.")
    acts = ["Theo dõi", "Hiểu", "Hỏi", "Hành động", "Đo lại"]
    stories = [["Xem điện hôm nay", "Xem điện theo tháng", "Xuất CSV"],
               ["Điện từng thiết bị", "Độ tin cậy NILM", "So với nhà tương tự"],
               ["Hỏi bằng chữ", "Hỏi bằng giọng", "Gợi ý câu hỏi"],
               ["Chọn tối đa 3 việc", "Nhắc theo lịch", "Chia sẻ với nhà"],
               ["So cuối kỳ", "Huy hiệu", "Báo cáo năm"]]
    cw = (RIGHT - M - 4 * 24) / 5
    for i, (a, ss) in enumerate(zip(acts, stories)):
        x = M + i * (cw + 24)
        d.shape(x, 248, cw, 72, fill=INK, geom="roundRect", adj=radius(cw, 72), anchor="ctr",
                paras=[P(R(a, 20, PAPER, font=SEMI), align="ctr")], inset=False)
        for j, s in enumerate(ss):
            y = 352 + j * 168 + (48 if j else 0)
            card(d, x, y, cw, 120, fill=TINT if j == 0 else PAPER2, line=None)
            d.text(x + 20, y + 16, cw - 40, 24, P(mono(f"S{i + 1}.{j + 1}", 10, BRAND_T)), inset=False)
            d.text(x + 20, y + 44, cw - 40, 64, P(R(s, 18, INK, font=SEMI if j == 0 else SANS), line=24), inset=False)
    d.connector(M, 496, RIGHT - M, 0, BRAND, 2, dash="dash")
    tag(d, RIGHT - 80, 496, "MVP", BRAND_T)


def traceability(d):
    frame(d, "BA / Truy vết", "Mỗi yêu cầu nối tới use case, màn hình và test", MINH_HOA)
    ledger(d, M, 264, [200, 680, 200, 280, 368], ["Mã", "Yêu cầu", "Use case", "Màn hình", "Test"], [
        ["FR-01", "Hiện điện tổng và tiền dự kiến theo kỳ", "UC1", "Tổng quan", "TC-011, TC-012"],
        ["FR-02", "Ước tính điện từng thiết bị kèm độ tin cậy", "UC2", "Thiết bị", "TC-021"],
        ["FR-03", "Phát hiện điện nền tăng so với lịch sử", "UC3", "Cảnh báo", "TC-031, TC-032"],
        ["FR-04", "Trả lời câu hỏi bằng số liệu của nhà, có nguồn", "UC4", "Wappi", "TC-041"],
        ["FR-05", "Theo dõi tối đa 3 việc đến cuối kỳ", "UC5", "Kế hoạch", "—"],
    ], row_h=96, size=17, hi=4, mono_cols=(0, 2, 4))
    pill(d, 1500, 812, "Thiếu test", ERR, ERR_T)


def lean_canvas(d):
    frame(d, "BA / Lean canvas", "WattPrint trên một trang",
          "Nội dung rút từ báo cáo Chặng 1. Ô doanh thu để trống vì chưa có mô hình thu phí.")
    cw = (RIGHT - M) / 5
    cells = [  # col, row, colspan, rowspan, code, title, body
        (0, 0, 1, 2, "01", "Vấn đề", "Chỉ thấy điện tổng. Đoán sai thiết bị tốn điện. Đo từng ổ cắm thì đắt."),
        (1, 0, 1, 1, "02", "Giải pháp", "NILM từ điện tổng, cảnh báo, Wappi giải thích."),
        (1, 1, 1, 1, "03", "Chỉ số chính", "Số việc được chọn, kWh giảm cuối kỳ."),
        (2, 0, 1, 2, "04", "Giá trị khác biệt", "Biết điện từng thiết bị mà không phải lắp ổ đo cho từng thiết bị."),
        (3, 0, 1, 1, "05", "Lợi thế", "Pipeline NILM và 17 công cụ đã chạy thật."),
        (3, 1, 1, 1, "06", "Kênh", "Web app, ứng dụng điện thoại."),
        (4, 0, 1, 2, "07", "Khách hàng", "Hộ gia đình đô thị có điều hòa, quan tâm hóa đơn."),
        (0, 2, 2.5, 1, "08", "Chi phí", "Máy chủ, mô hình ngôn ngữ, điểm đo tổng."),
        (2.5, 2, 2.5, 1, "09", "Doanh thu", "Chưa xác định."),
    ]
    rh = 232
    for c, r, cs, rs, k, t, b in cells:
        x, y, w, h = M + c * cw, 248 + r * rh, cs * cw, rs * rh
        focus = k == "04"
        d.shape(x, y, w, h, fill=TINT2 if focus else PAPER, line=(BRAND if focus else RULE, 1.5 if focus else 1))
        if focus:
            focus_edge(d, x, y + 24, h - 48)
        d.text(x + 24, y + 20, w - 48, 24, P(mono(f"{k} / {t}", 10, BRAND_T if focus else MUTED)), inset=False)
        d.text(x + 24, y + 56, w - 48, h - 72, P(R(b, 18 if focus else 16, INK if focus else INK2,
                                                   font=SEMI if focus else SANS), line=26), inset=False)


def journey(d):
    frame(d, "BA / Hành trình", "Cảm xúc chạm đáy ở hóa đơn, lên lại khi thấy việc cụ thể", MINH_HOA)
    phases = ["Nhận hóa đơn", "Mở ứng dụng", "Xem thiết bị", "Hỏi Wappi", "Chọn việc", "Cuối kỳ"]
    mood = [0.25, 0.4, 0.55, 0.7, 0.8, 0.9]
    mood[0] = 0.15
    cw = (RIGHT - M - 200) / 6
    x0 = M + 200
    for i, p in enumerate(phases):
        x = x0 + i * cw
        d.text(x, 248, cw, 24, P(mono(f"{i + 1:02d} {p}", 10, BRAND_T)), inset=False)
    rows = [("Làm gì", ["Thấy tiền tăng", "Xem tổng quan", "Thấy điều hòa 41 %", "Hỏi vì sao", "Chọn 2 việc",
                        "So với kỳ vọng"]),
            ("Nghĩ gì", ["Sao cao thế?", "Số nhiều quá", "À, là điều hòa", "Có cách nào?", "Làm được", "Giảm thật"])]
    for r, (h, cells) in enumerate(rows):
        y = 296 + r * 112
        d.text(M, y, 180, 32, P(mono(h, 11)), inset=False)
        for i, t in enumerate(cells):
            d.text(x0 + i * cw + 12, y, cw - 24, 80, P(R(t, 16, INK2), line=22), inset=False)
    d.text(M, 560, 180, 32, P(mono("Cảm xúc", 11)), inset=False)
    top, hgt = 560, 320
    pts = [(x0 + i * cw + cw / 2, top + hgt * (1 - m)) for i, m in enumerate(mood)]
    d.connector(x0, top + hgt / 2, RIGHT - x0, 0, RULE, 1, dash="dash")
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        d.connector(min(x1, x2), min(y1, y2), abs(x2 - x1), abs(y2 - y1), BRAND, 2.5,
                    flip="v" if y2 < y1 else "")
    for i, (x, y) in enumerate(pts):
        d.shape(x - 9, y - 9, 18, 18, fill=ERR if i == 0 else BRAND, line=(PAPER, 3), geom="ellipse")
    tag(d, pts[0][0], pts[0][1] + 36, "Điểm đau", ERR)


# ============================================================ H. QA
def pyramid(d):
    frame(d, "QA / Tháp kiểm thử", "Nhiều test nhỏ ở đáy, ít test end-to-end ở đỉnh",
          "468 test và 91,76 % là số thật của dashboard; tỷ lệ giữa các tầng là minh họa.")
    levels = [("End-to-end", "Playwright, chạy local", 360, MUTED, PAPER2),
              ("Tích hợp", "Component + DAL với fetch giả", 760, INK2, TINT2),
              ("Đơn vị", "Hàm thuần, hook, parser", 1160, PAPER, BRAND)]
    cx = M + 640
    for i, (n, s, w, ink, fill) in enumerate(levels):
        y = 296 + i * 184
        d.shape(cx - w / 2, y, w, 160, fill=fill, line=(RULE, 1) if fill == PAPER2 else None, geom="roundRect",
                adj=radius(w, 160), anchor="ctr", paras=[P(R(n, 26, ink if fill != BRAND else PAPER, font=SEMI),
                                                           align="ctr"),
                                                         P(mono(s, 10, ink if fill != BRAND else TINT, 1), align="ctr",
                                                           line=20)], inset=False)
    rail(d, 1440, 312, 384, [("Tổng", "468 test trong 97 file, độ phủ dòng 91,76 %."),
                             ("Chạy khi nào", "Mỗi lần sửa file chạy test liên quan; CI chạy đủ ở mỗi PR.")])


def test_scope(d):
    frame(d, "QA / Phạm vi", "Kiểm thử thứ người dùng thấy, không kiểm thư viện ngoài")
    cols = [("Trong phạm vi", TINT2, BRAND, ["Tổng quan, thiết bị, cảnh báo, Wappi", "Đăng nhập qua Keycloak",
                                             "Phân trang, lỗi mạng, trạng thái rỗng", "Hai ngôn ngữ vi và en"]),
            ("Ngoài phạm vi", PAPER2, None, ["Độ chính xác mô hình NILM", "Hạ tầng Vercel và Keycloak",
                                             "Trình duyệt cũ hơn 2 năm", "Ứng dụng Expo (bản mock)"])]
    for i, (h, fill, line, rows) in enumerate(cols):
        x = M + i * 880
        card(d, x, 248, 848, 520, fill=fill, line=None)
        d.text(x + 40, 280, 760, 28, P(mono(h, 12, BRAND_T if line else MUTED)), inset=False)
        for j, t in enumerate(rows):
            y = 336 + j * 104
            d.text(x + 40, y + 28, 768, 48, P(R(t, 22, INK if line else INK2)), inset=False)
    d.text(M, 816, 1700, 40, P(mono("Môi trường", 11)), inset=False)
    x = M + 160
    for t in ["Local · dữ liệu seed", "Preview · mỗi PR", "Production · smoke test"]:
        x += pill(d, x, 812, t, INK2, PAPER2) + 16


def bug_lifecycle(d):
    frame(d, "QA / Vòng đời lỗi", "Một lỗi chỉ đóng khi bản sửa qua được kiểm tra lại",
          "Số lỗi ở cột phải là minh họa cách trình bày, chưa phải số liệu thật.")
    states = [("Mới", "", "service"), ("Đã xác nhận", "", "service"), ("Đang sửa", "", "service"),
              ("Chờ kiểm tra", "tester", "focal"), ("Đã đóng", "", "store")]
    xs = [M + i * 272 for i in range(5)]
    for x, (n, s, k) in zip(xs, states):
        node(d, x, 360, 184, 88, n, s, k)
    for x, lab in zip(xs, ["Triage", "Giao", "PR", "Pass"]):
        edge(d, [(x + 184, 404), (x + 272, 404)], color=BRAND if lab == "Pass" else MUTED, label=lab)
    edge(d, [(xs[3] + 92, 448), (xs[3] + 92, 528), (xs[2] + 92, 528), (xs[2] + 92, 448)],
         color=ERR, label="Fail · mở lại", label_at=1)
    node(d, M, 552, 184, 80, "Từ chối", "trùng lặp", "muted", 16)
    edge(d, [(M + 92, 448), (M + 92, 552)], dash="dash")
    ledger(d, M, 712, [280, 1016], ["Trạng thái", "Điều kiện để đi tiếp"], [
        ["Đã xác nhận", "Tái hiện được, có bước, mức độ và ảnh chụp"],
        ["Chờ kiểm tra", "PR đã merge, test hồi quy đỏ trước khi sửa, xanh sau khi sửa"],
        ["Đã đóng", "Tester chạy lại trên bản build mới và ghi kết quả"],
    ], row_h=56, size=15, hi=1)
    x0, w0 = 1488, RIGHT - 1488
    d.text(x0, 248, w0, 24, P(mono("Lỗi đang mở · minh họa", 11)), inset=False)
    for i, (lab, c, f, n) in enumerate([("Nghiêm trọng", ERR, ERR_T, "1"), ("Cao", WARN, WARN_T, "4"),
                                         ("Trung bình", "4E6B98", BLUE_T, "9"), ("Thấp", MUTED, PAPER2, "6")]):
        y = 296 + i * 80
        pill(d, x0, y + 26, lab, c, f)
        d.text(x0, y + 12, w0, 56, P(R(n, 32, INK, font=MONO_M), align="r"), inset=False)
    d.shape(x0, 616, w0, 2, fill=INK)
    d.text(x0, 632, w0, 56, P(R("Tổng", 17, INK2), R("  20", 32, INK, font=MONO_M), align="r"), inset=False)


def heatmap(d):
    frame(d, "QA / Độ phủ", "Độ phủ thấp dồn vào nhánh lỗi của Wappi", MINH_HOA)
    mods = ["overview", "devices", "alerts", "wappi", "plans", "auth"]
    metrics = ["Dòng", "Nhánh", "Hàm"]
    vals = [[96, 90, 98], [94, 88, 97], [93, 85, 95], [84, 68, 90], [92, 86, 94], [88, 79, 92]]
    x0, cw, rh = M + 280, 280, 96

    def shade(v):
        return BRAND if v >= 95 else "6CC896" if v >= 90 else TINT3 if v >= 85 else WARN_T if v >= 75 else ERR_T

    for j, m in enumerate(metrics):
        d.text(x0 + j * (cw + 8), 248, cw, 24, P(mono(m, 11), align="ctr"), inset=False)
    for i, (n, row) in enumerate(zip(mods, vals)):
        y = 288 + i * (rh + 8)
        d.text(M, y, 260, rh, P(R(n, 18, INK, font=MONO)), inset=False, anchor="ctr")
        for j, v in enumerate(row):
            fill = shade(v)
            d.shape(x0 + j * (cw + 8), y, cw, rh, fill=fill, anchor="ctr", inset=False,
                    paras=[P(R(f"{v} %", 22, PAPER if fill == BRAND else INK, font=MONO_M), align="ctr")])
    rail(d, 1440, 296, 384, [("Thang màu", "Đậm từ 95 %, nhạt dưới 85 %, cam dưới 75 %."),
                             ("Việc tiếp", "Thêm test cho nhánh mất kết nối SSE của Wappi.")])


def defect_trend(d):
    frame(d, "QA / Xu hướng lỗi", "Lỗi mới giảm dần từ tuần 9, lỗi nghiêm trọng về 0", MINH_HOA)
    weeks = [(3, 1, 0), (5, 2, 1), (8, 3, 1), (6, 4, 0), (4, 2, 0), (3, 1, 0), (2, 1, 0), (1, 0, 0)]
    base, unit, bw = 864, 40, 112
    for k in range(0, 14, 4):
        y = base - k * unit
        d.shape(M + 64, y, 1200, 1, fill=RULE)
        d.text(M, y - 12, 48, 24, P(R(str(k), 12, MUTED, font=MONO), align="r"), inset=False)
    for i, (lo, hi_, crit) in enumerate(weeks):
        x = M + 96 + i * 144
        y = base
        for v, c in [(lo, TINT3), (hi_, BRAND), (crit, ERR)]:
            if v:
                bar(d, x, y, bw, v * unit, c)
                y -= v * unit
        d.text(x, base + 12, bw, 24, P(mono(f"T{i + 6}", 10), align="ctr"), inset=False)
    for i, (t, c) in enumerate([("Thấp và vừa", TINT3), ("Cao", BRAND), ("Nghiêm trọng", ERR)]):
        d.shape(M + 64 + i * 240, 264, 16, 16, fill=c)
        d.text(M + 92 + i * 240, 260, 200, 24, P(R(t, 14, INK2)), inset=False)
    rail(d, 1440, 312, 384, [("Đỉnh", "Tuần 8: 12 lỗi mới, sau khi ghép service copilot."),
                             ("Hiện tại", "Một lỗi thấp còn mở, không chặn bàn giao.")])


def risk_matrix(d):
    frame(d, "QA / Ma trận rủi ro", "Hai rủi ro cần xử lý trước khi bàn giao", MINH_HOA)
    x0, y0, s = M + 120, 264, 192
    shades = [[WARN_T, ERR_T, ERR_T], [TINT2, WARN_T, ERR_T], [TINT2, TINT2, WARN_T]]
    for i in range(3):
        for j in range(3):
            d.shape(x0 + j * (s + 8), y0 + i * (s + 8), s, s, fill=shades[i][j])
    for i, t in enumerate(["Cao", "Vừa", "Thấp"]):
        d.text(M, y0 + i * (s + 8), 100, s, P(mono(t, 10), align="r"), inset=False, anchor="ctr")
        d.text(x0 + (2 - i) * (s + 8), y0 + 3 * (s + 8), s, 24, P(mono(["Thấp", "Vừa", "Cao"][2 - i], 10),
                                                                  align="ctr"), inset=False)
    d.text(M, y0 - 40, 600, 24, P(mono("Khả năng ↓ · Tác động →", 10)), inset=False)
    risks = [("R1", 0, 2), ("R2", 1, 2), ("R3", 1, 1), ("R4", 2, 0)]
    for k, i, j in risks:
        cx, cy = x0 + j * (s + 8) + s / 2, y0 + i * (s + 8) + s / 2
        hot = i < 2 and j == 2
        disc(d, cx, cy, k, INK if hot else PAPER, PAPER if hot else INK, 32)
    ledger(d, 864, 264, [120, 520, 320], ["Mã", "Rủi ro", "Xử lý"], [
        ["R1", "Quota mô hình ngôn ngữ hết khi demo", "Model dự phòng"],
        ["R2", "Keycloak chậm khởi động", "Bật trước 10 phút"],
        ["R3", "Dữ liệu demo hết khoảng phát lại", "Reset seed"],
        ["R4", "Font khác trên máy chấm", "Nhúng font"]], row_h=88, size=17, hi=0, mono_cols=(0,))


def test_cases(d):
    frame(d, "QA / Test case", "Mỗi test case có bước, dữ liệu và kết quả mong đợi", MINH_HOA)
    ledger(d, M, 264, [180, 600, 680, 268], ["Mã", "Bước", "Kết quả mong đợi", "Trạng thái"], [
        ["TC-011", "Mở Tổng quan với nhà có dữ liệu 30 ngày", "Hiện điện hôm nay và tiền dự kiến", ""],
        ["TC-031", "Mở trang Cảnh báo, sang trang 2", "Hiện dòng 6–10, tổng 37", ""],
        ["TC-041", "Hỏi Wappi “thiết bị nào tốn nhất”", "Trả lời có số kWh và nguồn", ""],
        ["TC-042", "Ngắt mạng khi Wappi đang trả lời", "Báo lỗi, giữ phần đã nhận", ""],
        ["TC-051", "Chọn việc thứ 4 trong kế hoạch", "Chặn, báo tối đa 3 việc", ""],
    ], row_h=96, size=17, hi=3, mono_cols=(0,))
    for i, (t, c, f) in enumerate([("Pass", BRAND_T, TINT), ("Pass", BRAND_T, TINT), ("Pass", BRAND_T, TINT),
                                   ("Fail", ERR, ERR_T), ("Pass", BRAND_T, TINT)]):
        pill(d, M + 1460 + 16, 302 + i * 96 + 34, t, c, f)


def release_gate(d):
    frame(d, "QA / Cổng phát hành", "Một bản chỉ lên production khi qua cả sáu cổng",
          "Lệnh thật của repo. Ngưỡng độ phủ theo vitest.config.ts; Lighthouse là quy ước của nhóm.")
    gates = [("Lint", "eslint, 0 cảnh báo"), ("Kiểu", "tsc --noEmit"), ("Test", "468 test xanh"),
             ("Độ phủ", "≥ 60 % dòng"), ("Lighthouse", "≥ 90 mobile"), ("Build", "next build trong CI")]
    span = (RIGHT - M - 48) / 6
    d.shape(M + 24, 360, span * 5, 2, fill=BRAND)
    for i, (n, s) in enumerate(gates):
        x = M + 24 + i * span
        disc(d, x, 361, i + 1)
        d.text(x - 24, 416, span - 24, 32, P(R(n, 22, INK, font=SEMI)), inset=False)
        d.text(x - 24, 456, span - 24, 28, P(R(s, 16, INK2)), inset=False)
        pill(d, x - 24, 504, "Pass", BRAND_T, TINT)
    code(d, M, 640, RIGHT - M, ["$ pnpm check", "# lint, typecheck, test cho 17 gói qua turbo",
                                "Tasks: 17 successful, 17 total"], size=16, title="verify")


BUILD = [cover, problem, solution,
         colours, type_scale, grid, components, grammar,
         agenda, divider, statement, big_number, stat_row, text_image, compare, table_slide, chart_rail, timeline, flow_rules,
         team, quote, code_walk, demo, references,
         lambda d: divider(d, "D", "Lập trình Web", "Từ App Router đến điểm Lighthouse.",
                           ("Kiến trúc tầng", "Chiến lược render", "Phân quyền", "Hiệu năng")),
         layers, render_table, rbac, performance, annotated, responsive,
         lambda d: divider(d, "E", "Hướng dịch vụ", "Mỗi service một việc, một cơ sở dữ liệu.",
                           ("Bản đồ service", "Sequence", "Triển khai", "Hợp đồng API")),
         architecture, sequence, deployment, contract, observability,
         lambda d: divider(d, "F", "Ứng dụng di động", "Ít chữ, mỗi màn một hình.",
                           ("Màn hình", "Luồng", "Trạng thái", "Thiết bị test")),
         phones, user_flow, state_matrix, devices,
         lambda d: divider(d, "G", "Phân tích nghiệp vụ", "Bắt đầu từ người trả hóa đơn.",
                           ("Các bên liên quan", "Quy trình", "Use case", "Lean canvas")),
         stakeholders, swimlane, use_case, story_map, traceability, lean_canvas, journey,
         lambda d: divider(d, "H", "Đảm bảo chất lượng", "Một lỗi chỉ đóng khi đã kiểm lại.",
                           ("Tháp kiểm thử", "Vòng đời lỗi", "Rủi ro", "Cổng phát hành")),
         pyramid, test_scope, bug_lifecycle, heatmap, defect_trend, risk_matrix, test_cases, release_gate,
         qa_end]

if __name__ == "__main__":
    ds.COURSE = "Lập trình Web nâng cao · RIPT1411-20261-02 · Nhóm 05"
    deck = Deck()
    for build in BUILD:
        build(deck)
    out = HERE / "slides-catalog.pptx"
    deck.save(out)
    print(out, len(BUILD))
