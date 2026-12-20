"""Deck bảo vệ môn Lập trình Web nâng cao, kể như pitch kỹ thuật của một sản phẩm mới.

Thứ tự: bài toán, hai ý tưởng, sáu nhóm chức năng, kỹ thuật, chất lượng, hướng tiếp, demo, nhóm; sau hỏi đáp là slide dự phòng.

Chạy: uv run web.py, rồi .\\embed-fonts.ps1 ..\\web\\slide-web-wattprint.pptx trong docs/course/slides.
Ảnh: img/ chụp bằng evidence/shot.mjs và evidence/voice.mjs, ghép khung bằng slides/frames.py.
"""
# /// script
# requires-python = ">=3.12"
# dependencies = ["python-pptx==1.0.2", "pillow"]
# ///

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parents[2] / "slides"))

import ds  # noqa: E402
from ds import *  # noqa: E402, F403
from lib import Deck, P, R  # noqa: E402

HERE = Path(__file__).parent
IMG = HERE / "img"
SHOT = "Ảnh giao diện Web với tài khoản khách demo của nhà REFIT House 2."


def pills(d, x, y, items, right=RIGHT, gap=16, color=INK2, fill=PAPER2):
    """A row of pills that wraps at `right`; returns the y under the last row."""
    x0 = x
    for t in items:
        w = len(t) * 13 * 1.25 + 28
        if x + w > right:
            x, y = x0, y + 44
        x += pill(d, x, y, t, color, fill) + gap
    return y + 28


def caption(d, x, y, w, head, body):
    d.text(x, y, w, 24, P(mono(head, 11, BRAND_T)), inset=False)
    d.text(x, y + 32, w, 60, P(R(body, 17, INK2), line=26), inset=False)


# ============================================================ Mở đầu
def s01_cover(d):
    d.slide(notes="Đề tài tự chọn của nhóm 05. WattPrint cho hộ gia đình biết điện đi vào thiết bị nào và nên làm gì.")
    logos(d, M)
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


def s02_problem(d):
    frame(d, "Bài toán", "Bài toán",
          "[1] Ta, IGC, 2025: thí điểm hóa đơn ước tính theo ngày với 45.000 hộ. [2] Attari et al., PNAS, 2010. "
          "[3] SGGP, 22/06/2026. [4] Tuya.vn, ổ cắm TC1. [5] Home Assistant Green.",
          notes="Kể theo ba cột. Một: hóa đơn và app EVN chỉ có một con số tổng. Hai: chỉ cần thấy số theo ngày, "
                "45.000 hộ đã tự dùng ít điện hơn; còn tự đoán thì sai tới 2,8 lần. Ba: muốn biết từng thiết bị "
                "thì phải gắn đồng hồ cho từng ổ, khoảng 10 điểm đo, 4–10 triệu đồng. Từ đó ra câu hỏi.")
    cw = (RIGHT - M - 2 * 64) / 3
    cols = [("1 · Hiện trạng", "Chỉ thấy tổng của cả nhà"),
            ("2 · Bằng chứng", "Thấy số liệu thì dùng ít đi"),
            ("3 · Rào cản", "Đo từng thiết bị thì đắt")]
    for i, (k, t) in enumerate(cols):
        x = M + i * (cw + 64)
        d.text(x, 248, cw, 24, P(mono(k, 11, BRAND_T)), inset=False)
        d.text(x, 284, cw, 40, P(R(t, 26, INK, font=SEMI)), inset=False)
        d.shape(x, 340, cw, 1, fill=RULE)
    x0 = M
    d.pic("evn-app.png", x0, 372, 136, 136, alt="Ứng dụng EVN CSKH: tổng điện theo ngày")
    d.text(x0, 532, cw, 200, P(R("Hóa đơn tháng và app EVN CSKH chỉ cho biết tổng kWh của cả hộ, xem được theo ngày [3]. "
                                 "Không biết điều hòa hay bình nóng lạnh dùng bao nhiêu.", 19, INK2), line=29),
           inset=False)
    x1 = M + cw + 64
    stat(d, x1, 372, cw, "45.000", "hộ Việt Nam được xem hóa đơn ước tính mỗi ngày đã tự giảm điện dùng [1].",
         "hộ", size=56)
    d.text(x1, 620, cw, 120, P(R("Không có số liệu, người dùng đoán thấp điện của thiết bị tới 2,8 lần; "
                                 "thiết bị càng tốn càng đoán sai [2].", 19, INK2), line=29), inset=False)
    x2 = M + 2 * (cw + 64)
    stat(d, x2, 372, cw, "4–10", "tiền thiết bị cho khoảng 10 điểm đo mỗi hộ, chưa kể lắp đặt và kết nối [4][5].",
         "triệu đồng", size=56)
    d.text(x2, 620, cw, 120, P(R("Phải gắn ổ cắm đo cho từng thiết bị; máy đi dây cố định như bình nóng lạnh "
                                 "còn cần thợ điện.", 19, INK2), line=29), inset=False)
    card(d, M, 800, RIGHT - M, 136, fill=TINT2, line=None)
    focus_edge(d, M, 800, 136)
    d.text(M + 40, 820, 300, 24, P(mono("Câu hỏi", 11, BRAND_T)), inset=False)
    d.text(M + 40, 856, RIGHT - M - 80, 60, P(R("Có cách nào biết điện từng thiết bị mà rẻ hơn nhiều không?", 34, INK,
                                                font=SERIF)), inset=False)

def s03_nilm(d):
    frame(d, "Ý tưởng · 1/2", "Tách điện theo thiết bị (NILM)",
          "[1] REFIT, mô hình học có nhãn chạy ở hộ ngoài tập huấn luyện, arXiv 2611.00920.",
          notes="NILM, non-intrusive load monitoring: từ một công tơ tổng suy ra điện của từng thiết bị. "
                "Cách phổ biến học từ nhãn ổ cắm và kém hẳn khi sang nhà lạ. Ý tưởng của nhóm: hộ mới chỉ cần công tơ, "
                "hệ thống tự nhận ra các máy trong nhà sau 1–3 tuần, không nhãn, không huấn luyện lại.")
    d.text(M, 248, 440, 24, P(mono("Công tơ tổng · một đường đo", 11)), inset=False)
    d.pic("sig-agg.png", M, 288, 440, 83, alt="Tín hiệu điện tổng")
    node(d, 600, 288, 280, 84, "Tự học tại hộ", "không nhãn", "focal")
    edge(d, [(M + 448, 330), (600, 330)])
    devices = [("sig-ac.png", "Máy A"), ("sig-fr.png", "Máy B"), ("sig-wh.png", "Máy C"), ("sig-wm.png", "Máy D")]
    for i, (f, n) in enumerate(devices):
        y = 232 + i * 52
        d.text(976, y + 2, 100, 24, P(mono(n, 10, INK2)), inset=False)
        d.pic(f, 1080, y, 320, 28, alt=n)
        edge(d, [(880, 330), (920, 330), (920, y + 14), (960, y + 14)], color=BRAND, width=1.25)
    d.text(1440, 248, 384, 120, P(R("Tự gom các lượt chạy thành từng máy; người dùng đặt tên sau.", 18, INK2), line=28),
           inset=False)
    cw = (RIGHT - M - 32) / 2
    card(d, M, 480, cw, 168, fill=PAPER2, line=None)
    d.text(M + 32, 504, cw - 64, 24, P(mono("Cách thường làm", 11)), inset=False)
    d.text(M + 32, 544, cw - 64, 90, P(R("Mỗi thiết bị một mô hình, học từ nhãn ổ cắm đo riêng. Sang nhà lạ thì kém: "
                                         "F1 máy giặt 0,63, máy rửa bát 0,39 [1].", 19, INK2), line=29), inset=False)
    x2 = M + cw + 32
    card(d, x2, 480, cw, 168, fill=TINT2, line=None)
    focus_edge(d, x2, 480, 168)
    d.text(x2 + 32, 504, cw - 64, 24, P(mono("Hướng của nhóm", 11, BRAND_T)), inset=False)
    d.text(x2 + 32, 544, cw - 64, 90, P(R("Học cách nối các lượt chạy của cùng một máy, không học tên máy. "
                                          "Hộ mới chỉ cần công tơ, sau 1–3 tuần tự nhận ra thiết bị.", 19, INK), line=29),
           inset=False)
    steps = [("Dò sự kiện", "bật, tắt · P+Q 1 Hz", "service"), ("Prior chung", "hai lượt, cùng máy?", "focal"),
             ("Gom theo máy", "học tại hộ", "service"), ("Tự kiểm", "đoán tổng tốt hơn?", "service"),
             ("Chia kWh", "kèm mức tin cậy", "service")]
    gap = 40
    w = (RIGHT - M - gap * 4) / 5
    for i, (n, s, k) in enumerate(steps):
        x = M + i * (w + gap)
        node(d, x, 712, w, 104, n, s, k, 20)
        if i:
            edge(d, [(x - gap, 764), (x, 764)], color=BRAND)
    d.text(M, 848, RIGHT - M, 60, P(R("Bước tự kiểm là chỗ khác biệt: một thiết bị chỉ được hiện khi nó giúp đoán điện tổng "
                                      "tốt hơn; phần chưa chắc gom vào mục “Khác”.", 18, MUTED), line=28), inset=False)

def s04_wappi(d):
    frame(d, "Ý tưởng · 2/2", "Trợ lý năng lượng Wappi",
          "Theo mã copilot: chat.py, guard.py, privacy.py, llm.py; text2sql là service riêng.",
          notes="Wappi là agent gọi công cụ: mô hình chọn công cụ và diễn đạt, con số do code và SQL tính trên dữ liệu "
                "của chính nhà đó. Trước khi câu hỏi tới mô hình: kiểm đồng ý, che dữ liệu cá nhân, lọc prompt "
                "injection và câu hỏi nguy hại.")
    flow = [("Câu hỏi", "chữ · giọng nói", "service"), ("Đồng ý", "chưa thì dừng", "external"),
            ("Che và lọc", "PII · injection", "service"), ("Agent", "25 công cụ", "focal"),
            ("Dữ liệu nhà", "SQL chỉ đọc · RAG", "service"), ("Trả lời", "SSE · thẻ · biểu đồ", "service")]
    gap = 32
    w = (RIGHT - M - gap * 5) / 6
    for i, (n, s, k) in enumerate(flow):
        x = M + i * (w + gap)
        node(d, x, 248, w, 104, n, s, k, 19)
        if i:
            edge(d, [(x - gap, 300), (x, 300)], color=BRAND)
    cols = [("Ý tưởng", [("Hỏi bằng lời, trả bằng số của nhà", "Câu trả lời kèm thẻ thiết bị, biểu đồ và nguồn."),
                         ("Từ câu trả lời tới việc làm", "Đề xuất thẻ xác nhận và hoàn tác cho watch, kế hoạch, cảnh báo và cài đặt."),
                         ("Ở mọi trang", "Panel mở bằng Ctrl+J; chế độ giọng nói nghe liên tục.")]),
            ("Kỹ thuật", [("Agent gọi công cụ", "Mô hình chọn công cụ và diễn đạt; số do code tính, không do mô hình đoán."),
                          ("Text2SQL và RAG", "SQL chỉ đọc trong phạm vi nhà; tra biểu giá, luật bằng từ khóa "
                                              "kết hợp vector (pgvector)."),
                          ("Stream qua SSE", "Chữ hiện dần; giọng Wappi đọc từng câu khi câu trả lời còn đang viết.")]),
            ("Riêng tư và guardrail", [("Đồng ý và nhật ký", "Chưa đồng ý thì không gọi AI; mỗi lần gửi ra ngoài được "
                                                             "ghi lại. OpenRouter chỉ dùng nơi không lưu dữ liệu."),
                                       ("Che dữ liệu cá nhân", "Email, số điện thoại, số thẻ, CCCD, số tài khoản thành "
                                                               "nhãn trước khi lưu và gửi."),
                                       ("Chặn tấn công", "Lọc prompt injection Việt, Anh; Llama Guard chặn câu hỏi nguy "
                                                         "hại. Công cụ khóa theo nhà và vai trò.")])]
    cw = (RIGHT - M - 64) / 3
    for i, (head, items) in enumerate(cols):
        x = M + i * (cw + 32)
        d.text(x, 416, cw, 24, P(mono(head, 11, BRAND_T)), inset=False)
        d.shape(x, 448, cw, 2, fill=BRAND if i == 2 else RULE)
        rail(d, x, 472, cw, items)

# ============================================================ Sản phẩm
def s05_monitor(d):
    frame(d, "Sản phẩm · 1/6", "Theo dõi điện năng", SHOT,
          notes="Tổng quan, Thiết bị và Thống kê có trên cả web và ứng dụng Android qua cùng API.")
    browser(d, IMG / "h6-tong-quan-desktop.png", M, 248, 1000, alt="Tổng quan trên desktop")
    rail(d, 1136, 248, 340, [("Tổng quan", "Tiền kỳ này, điện theo thiết bị kèm mức tin cậy, thời tiết."),
                             ("Thiết bị", "Điện 24 giờ, số lượt chạy và dự báo 7 ngày. Chi phí dùng đơn giá bình quân của kỳ."),
                             ("Thống kê", "Theo ngày, tuần, 90 ngày; điện chờ; so với nhà tương tự.")])
    phone(d, IMG / "h6-thiet-bi-375.png", 1524, 248, 300, alt="Thiết bị trên điện thoại")


def s06_bill(d):
    frame(d, "Sản phẩm · 2/6", "Hóa đơn bậc thang", SHOT,
          notes="Tính như hóa đơn EVN. Khi biểu giá đổi giữa kỳ, chia theo số ngày.")
    browser(d, IMG / "h6-hoa-don-desktop.png", M, 240, 1080, alt="Trang hóa đơn")
    rail(d, 1240, 256, 584, [("Như hóa đơn EVN", "Mỗi bậc tính và làm tròn riêng; VAT theo từng đoạn."),
                             ("Đổi biểu giá giữa kỳ", "kWh và độ rộng bậc chia theo số ngày của mỗi đoạn."),
                             ("Dự kiến cuối kỳ", "Báo trước khi sắp sang bậc giá cao hơn."),
                             ("Kỳ trước", "Xem lại hóa đơn các kỳ đã qua.")])


def s07_alerts_plan(d):
    frame(d, "Sản phẩm · 3/6", "Cảnh báo và kế hoạch tiết kiệm", SHOT,
          notes="Cảnh báo nói điều bất thường; kế hoạch biến nó thành việc cụ thể có giá tiền.")
    for i, (f, head, body) in enumerate([
            ("canh-bao", "Cảnh báo", "Tự phát hiện bất thường và hỏi lại “báo đúng không?”. "
                                     "Người dùng tự đặt ngưỡng cho từng thiết bị."),
            ("ke-hoach", "Kế hoạch tiết kiệm", "Chọn tối đa 3 việc có giá tiền theo bậc giá, "
                                               "theo dõi phần tiết kiệm so với mức nền đến hết kỳ.")]):
        x = M + i * 888
        h = browser(d, IMG / f"h6-{f}-desktop.png", x, 248, 840, alt=head)
        caption(d, x, 248 + h + 24, 840, head, body)


def s08_wappi(d):
    voice = (IMG / "frames" / "browser-voice.png").exists()
    frame(d, "Sản phẩm · 4/6", "Wappi: chat và giọng nói" if voice else "Wappi trên desktop và điện thoại", SHOT,
          notes="Panel Wappi mở từ mọi trang (Ctrl+J), hoặc trang riêng. Câu trả lời stream qua SSE, "
                "kèm thẻ thiết bị, biểu đồ, kế hoạch. Chế độ giọng nói nghe liên tục, Wappi trả lời bằng giọng.")
    h = browser(d, IMG / "h6-wappi-desktop.png", M, 248, 920, alt="Wappi dạng chat")
    caption(d, M, 248 + h + 16, 920, "Chat", "Trả lời kèm thẻ và biểu đồ; lịch sử hội thoại tìm, ghim, đổi tên được.")
    if voice:
        h2 = browser(d, IMG / "h6-voice-desktop.png", 1144, 248, 680, alt="Wappi dạng giọng nói, đang nghe")
        caption(d, 1144, 248 + h2 + 24, 680, "Giọng nói", "Đang ghi âm: Wappi tự gửi khi bạn ngừng, trả lời bằng giọng rồi nghe tiếp.")
    else:
        ph = phone(d, IMG / "h6-wappi-375.png", 1304, 248, 300, alt="Wappi trên điện thoại")
        caption(d, 1144, 248 + ph + 24, 680, "Điện thoại", "Dưới 40rem, panel Wappi mở toàn màn hình.")


def s09_privacy(d):
    frame(d, "Sản phẩm · 5/6", "Gia đình và quyền riêng tư", SHOT,
          notes="Trang Tài khoản dùng Hairline UI. Thao tác nhạy cảm cần mã email hoặc phiên mới. Khi bật 2FA, người dùng đăng nhập lại. Dashboard có trang Quên mật khẩu.")
    browser(d, IMG / "h6-rieng-tu-desktop.png", M, 240, 1080, alt="Trang quyền riêng tư")
    rail(d, 1240, 256, 584, [("Thành viên", "Chủ nhà mời bằng mã, chọn mức chi tiết full hoặc daily cho từng người."),
                             ("Đồng ý từng mục", "Wappi, giọng nói, email. Có nhật ký những gì đã gửi ra ngoài."),
                             ("Dữ liệu của tôi", "Tải JSON và xóa lịch sử. Trang Tài khoản quản lý phiên, mật khẩu, email, 2FA và Google."),
                             ("Thông báo", "Bất thường, bậc giá và tóm tắt tuần qua email trên web và FCM trên Android.")])


def s10_demo_home(d):
    frame(d, "Sản phẩm · 6/6", "Dùng thử với nhà demo", SHOT,
          notes="Không cần đăng ký. Khách demo là tài khoản Keycloak thật, vai trò viewer, tự xóa sau 24 giờ.")
    browser(d, IMG / "h6-landing-desktop.png", M, 240, 1080, alt="Landing")
    steps = ["Bấm “Xem nhà demo” ở landing", "Hệ thống tạo tài khoản Keycloak thật", "Xem mọi trang của nhà mẫu, chỉ đọc",
             "Sau 24 giờ tài khoản tự xóa"]
    for i, t in enumerate(steps):
        y = 264 + i * 104
        disc(d, 1264, y + 24, i + 1, BRAND if i == 0 else PAPER, PAPER if i == 0 else INK, 20)
        d.text(1312, y + 4, 512, 40, P(R(t, 20, INK), line=28), inset=False)
    d.text(1240, 712, 584, 24, P(mono("Ở mọi trang", 11, BRAND_T)), inset=False)
    pills(d, 1240, 752, ["Tiếng Việt · English", "Sáng · tối", "Điện thoại · desktop"])


# ============================================================ Kỹ thuật
def s11_stack(d):
    frame(d, "Kỹ thuật", "Tech stack",
          "Web và Android dùng chung API, đăng nhập qua Keycloak.",
          notes="Frontend là monorepo TypeScript; backend là các service Python. Hai repo, một hợp đồng API qua Envoy.")
    cols = [("Frontend", [("nextdotjs", "Next.js", "16.4"), ("react", "React", "19.3"),
                          ("typescript", "TypeScript", "5.9 · strict"), ("tailwindcss", "Tailwind CSS", "4.3"),
                          ("shadcnui", "shadcn/ui + Base UI", "Hairline UI"), ("zustand", "Zustand", "5.1"),
                          ("zod", "Zod", "4.6"), ("nextintl", "next-intl", "4.14 · vi, en")]),
            ("Backend", [("python", "Python", "3.14"), ("fastapi", "FastAPI", "0.162"),
                         ("pydantic", "Pydantic", "2.14"), ("sqlalchemy", "SQLAlchemy", "2.1 + Alembic"),
                         ("rabbitmq", "RabbitMQ", "4 · aio-pika"), ("keycloak", "Keycloak", "26.4.7 · OIDC và Admin API"),
                         ("envoyproxy", "Envoy", "1.34.1 · API gateway"), ("uv", "uv", "workspace")]),
            ("Dữ liệu và AI", [("postgresql", "PostgreSQL", "18"), ("timescale", "TimescaleDB", "2.31 · pg18"),
                               ("postgresql", "pgvector", "pg18 · RAG của Wappi"), ("qdrant", "Qdrant", "1.20.1 · text2sql"),
                               ("openrouter", "OpenRouter", "LLM, STT, TTS"), ("langchain", "LangGraph", "text2sql"),
                               ("pytorch", "PyTorch", "NILM"), ("", "Firebase Cloud Messaging", "HTTP v1 · ADC")]),
            ("Android", [("", "Expo SDK 58", "Expo Router 58 · EAS"),
                         ("", "React Native 0.88.2", "React 19.3 · Hermes"),
                         ("", "TanStack Query 5", "Zod 4 · Zustand 5 · MMKV 4"),
                         ("", "Expo AuthSession", "WebBrowser · SecureStore · PKCE"),
                         ("", "Expo Notifications và Audio", "FCM · thu và phát giọng nói"),
                         ("", "Uniwind 1.13", "Tailwind 4 · gluestack-ui 5"),
                         ("", "Skia 2.14 · Victory Native 42", "Reanimated 4 · FlashList 2"),
                         ("", "i18next", "vi, en · expo-dev-client")])]
    cw = (RIGHT - M - 3 * 32) / 4
    for i, (head, rows) in enumerate(cols):
        x = M + i * (cw + 32)
        d.text(x, 248, cw, 28, P(mono(head, 12, BRAND_T)), inset=False)
        d.shape(x, 288, cw, 2, fill=INK)
        off = 56 if any(r[0] for r in rows) else 0  # a column without logos uses the full width
        for j, (lg, n, v) in enumerate(rows):
            y = 296 + j * 80
            if lg:
                tech(d, lg, x, y + 20, 36)
            d.text(x + off, y + 8, cw - off, 32, P(R(n, 19, INK, font=SEMI)), inset=False)
            d.text(x + off, y + 40, cw - off, 28, P(mono(v, 11)), inset=False)
            d.shape(x, y + 79, cw, 1, fill=RULE)
    d.text(M, 952, RIGHT - M, 28, P(mono("Vercel · Docker Compose · GitHub Actions · Turborepo 2.11 · pnpm 12.29 · Vitest 5 · pytest · ESLint 10 · Mailpit (dev)", 10)), inset=False)


def s12_architecture(d):
    frame(d, "Kỹ thuật", "Kiến trúc hệ thống",
          "insight, nilm, replay là worker của core nên dùng chung core-db; Keycloak có DB riêng.",
          notes="Microservices sau một API gateway. Mọi lời gọi /api đi qua Envoy: kiểm JWT bằng JWKS, ext_authz hỏi "
                "account. Android dùng chung cổng và quyền trong nhà. notification gửi email, Telegram và FCM. "
                "Service báo cho nhau qua RabbitMQ. text2sql chỉ gọi nội bộ.")
    boundary(d, M, 296, 320, 344, "Vercel", logo="vercel")
    node(d, M + 20, 344, 280, 104, "Landing", "Next.js · SSG", logo="nextdotjs")
    node(d, M + 20, 488, 280, 104, "Dashboard", "Next.js · PPR", logo="nextdotjs")
    edge(d, [(M + 160, 448), (M + 160, 488)])
    node(d, 528, 288, 280, 104, "Keycloak", "OIDC · JWKS", "external", logo="keycloak")
    node(d, 528, 488, 280, 104, "Envoy", "API gateway", "focal", logo="envoyproxy")
    node(d, 528, 744, 280, 104, "RabbitMQ", "sự kiện · outbox", "store", logo="rabbitmq")
    edge(d, [(M + 300, 540), (528, 540)], color=BRAND, label="/api/*")
    node(d, M + 20, 744, 280, 104, "Android", "Expo · PKCE", "external")
    edge(d, [(M + 300, 796), (464, 796), (464, 576), (528, 576)], color=BRAND)
    edge(d, [(668, 488), (668, 392)], dash="dash", label="JWKS · cache 1 giờ")
    boundary(d, 920, 248, 520, 680, "Services · FastAPI", logo="fastapi")
    svcs = [("energy", "điện · hóa đơn · cảnh báo", "service"), ("account", "người dùng · nhà · authz", "service"),
            ("copilot", "Wappi · 25 công cụ", "service"), ("notification", "Email · Telegram · FCM", "service"),
            ("text2sql", "nội bộ · SQL chỉ đọc", "muted"), ("nilm", "worker của core", "muted")]
    for i, (n, s, k) in enumerate(svcs):
        node(d, 960, 296 + i * 104, 440, 88, n, s, k)
    edge(d, [(808, 540), (920, 540)], color=BRAND)
    edge(d, [(920, 796), (808, 796)], dash="dash")
    # each store sits on the row of the service that owns it; nilm writes into core-db
    stores = [(0, "core-db", "TimescaleDB", "timescale"), (1, "account-db", "PostgreSQL", "postgresql"),
              (2, "copilot-db", "pgvector", "postgresql"), (3, "notification-db", "PostgreSQL", "postgresql"),
              (4, "text2sql-db", "Qdrant + SQL", "qdrant")]
    for i, n, s, lg in stores:
        y = 296 + i * 104
        node(d, 1536, y, 288, 88, n, s, "store", logo=lg)
        edge(d, [(1400, y + 44), (1536, y + 44)])


def s13_monorepo(d):
    frame(d, "Kỹ thuật", "Monorepo frontend",
          notes="pnpm workspaces chia gói, Turborepo chạy task theo đồ thị phụ thuộc và cache kết quả.")
    code(d, M, 248, 1040, ["wattprint-nextjs/",
                           "├ apps/",
                           "│ ├ web                landing · SSG · multi-zone",
                           "│ ├ dashboard          ứng dụng chính · PPR",
                           "│ └ keycloak-theme     trang đăng nhập",
                           "├ packages/",
                           "│ ├ ui                 Hairline UI + shadcn",
                           "│ ├ ui-patterns        theme, logo, avatar Wappi",
                           "│ ├ auth               Keycloak, vai trò, quyền",
                           "│ ├ eslint-config      flat config dùng chung",
                           "│ └ typescript-config  tsconfig strict",
                           "├ turbo.json           build, lint, typecheck, test",
                           "└ pnpm-workspace.yaml"], size=15, title="cây thư mục")
    rail(d, 1232, 264, 592, [("pnpm workspaces", "Gói nội bộ import qua @workspace/* và exports của gói, "
                                                  "không đi đường dẫn tương đối chéo gói."),
                             ("Turborepo", "Task chạy theo thứ tự phụ thuộc, có cache; CI chỉ chạy phần bị ảnh "
                                           "hưởng bằng --affected."),
                             ("Multi-zone", "web chuyển /dashboard, /sign-in sang app dashboard. Hai app "
                                            "deploy riêng, người dùng chỉ thấy một tên miền."),
                             ("Tách gói khi có người dùng thứ hai", "Code chỉ lên packages/ khi hai app cùng cần.")])


def s14_frontend(d):
    frame(d, "Kỹ thuật", "Kiến trúc frontend feature-based",
          notes="Mỗi feature là một lát dọc: UI, đọc dữ liệu, ghi dữ liệu, schema, test. ESLint giữ ranh giới.")
    layers = [("app/", "route, layout · chỉ ghép", "service"), ("features/<tên>/", "một lát dọc mỗi nghiệp vụ", "focal"),
              ("components/ · lib/", "dùng chung trong app", "service"), ("@workspace/*", "packages/", "muted")]
    for i, (n, s, k) in enumerate(layers):
        y = 264 + i * 160
        node(d, M, y, 440, 104, n, s, k, 20)
        if i:
            edge(d, [(M + 220, y - 56), (M + 220, y)], color=BRAND if i == 1 else MUTED)
    d.text(M, 912, 440, 28, P(mono("Mũi tên: hướng import được phép", 10)), inset=False)
    code(d, 600, 248, 600, ["features/billing/",
                            "├ components/   UI",
                            "├ server.ts     đọc · server-only",
                            "├ queries.ts    \"use cache\"",
                            "├ actions.ts    Server Action",
                            "├ schemas.ts    Zod: kiểu + kiểm",
                            "└ __tests__/"], size=15, title="một feature")
    d.text(600, 704, 600, 24, P(mono("9 feature", 11, BRAND_T)), inset=False)
    d.text(600, 744, 600, 80, P(R("auth, billing, copilot, energy, home, insight, plan, privacy, weather", 18, INK2),
                                line=28), inset=False)
    rail(d, 1296, 264, 528, [("ESLint giữ ranh giới", "no-restricted-imports: feature không import feature khác "
                                                         "hay app/; component không import module server."),
                             ("Luật theo file", "server.ts phải có server-only, actions.ts phải có “use server”, "
                                                "“use cache” phải kèm cacheLife."),
                             ("DAL", "lib/dal.ts: verifySession và requirePermission đứng trước mỗi query và action.")])


def s15_backend(d):
    frame(d, "Kỹ thuật", "Backend microservices",
          "Sự kiện thật: account.member.changed, account.member.removed, account.guest.expired, "
          "energy.alert.opened, copilot.feedback.negative.",
          notes="Service không gọi đồng bộ để báo tin cho nhau: ghi sự kiện vào outbox cùng transaction, "
                "RabbitMQ chuyển đi, bên nhận lọc trùng. Xóa tài khoản chạy như một saga.")
    prod = [("account", "tb_outbox"), ("core", "tb_outbox"), ("copilot", "tb_outbox")]
    cons = [("core", "tb_processed_message"), ("copilot", "tb_processed_message"),
            ("notification", "tb_processed_message")]
    d.text(M, 248, 280, 24, P(mono("Gửi", 11)), inset=False)
    d.text(900, 248, 300, 24, P(mono("Nhận", 11)), inset=False)
    for i, ((pn, ps), (cn, cs)) in enumerate(zip(prod, cons)):
        y = 288 + i * 144
        node(d, M, y, 280, 96, pn, ps)
        node(d, 900, y, 300, 96, cn, cs)
        edge(d, [(M + 280, y + 48), (440, y + 48), (440, 432), (500, 432)])
        edge(d, [(780, 432), (840, 432), (840, y + 48), (900, y + 48)], color=BRAND)
    node(d, 500, 384, 280, 96, "RabbitMQ", "aio-pika", "focal", logo="rabbitmq")
    d.text(M, 744, 1104, 24, P(mono("Xóa tài khoản · saga", 11, BRAND_T)), inset=False)
    phases = ["account mở saga", "từng service xóa phần của mình", "xác nhận bằng khóa idempotency", "account đóng saga"]
    span = 1104 / 4
    d.shape(M + 24, 800, span * 3, 2, fill=BRAND)
    for i, t in enumerate(phases):
        x = M + 24 + i * span
        disc(d, x, 801, i + 1, r=20)
        d.text(x - 24, 840, span - 16, 60, P(R(t, 16, INK2), line=24), inset=False)
    rail(d, 1296, 264, 528, [("API gateway", "Envoy kiểm JWT, hỏi account qua ext_authz, giới hạn tốc độ."),
                             ("Database per service", "Mỗi service một DB, không có khóa ngoại chéo DB."),
                             ("Transactional outbox", "Sự kiện ghi cùng transaction với dữ liệu; bên nhận lọc "
                                                      "trùng theo id thông điệp."),
                             ("Ranh giới", "CI chạy check_boundaries.py: service không import code của service khác.")])


def s16_data(d):
    frame(d, "Kỹ thuật", "Mô hình dữ liệu",
          "Chỉ vẽ bảng chính. Nguồn: model SQLAlchemy và migration Alembic của core và account.",
          notes="tb_home ở DB core. account nối về bằng home_id, không có khóa ngoại chéo DB. "
                "Số đo và ước tính là hypertable, nối mềm theo series_id.")
    boundary(d, M, 248, 304, 352, "account-db")
    node(d, M + 20, 296, 264, 64, "tb_users", size=15)
    node(d, M + 20, 440, 264, 64, "tb_home_member", size=15)
    edge(d, [(M + 152, 360), (M + 152, 440)])
    d.text(M, 632, 304, 200, P(R("Nét liền: khóa ngoại.", 16, INK2), line=24),
           P(R("Nét đứt: liên kết theo id, không có khóa ngoại.", 16, INK2), line=24), inset=False)
    boundary(d, 440, 248, 1384, 584, "core-db · TimescaleDB", logo="timescale")
    tables = [(760, 296, "tb_home", "", "focal"),
              (480, 440, "tb_meter", "", "service"), (760, 440, "tb_device", "", "service"),
              (1040, 440, "tb_alert", "", "service"), (1320, 440, "tb_bill", "", "service"),
              (620, 584, "tb_series", "", "service"), (1320, 584, "tb_bill_item", "", "service"),
              (1580, 440, "tb_tariff_version", "", "service"),
              (480, 728, "tb_reading", "hypertable", "store"), (760, 728, "tb_device_estimate", "hypertable", "store")]
    for x, y, n, s, k in tables:
        node(d, x, y, 240, 64, n, s, k, 15)
    edge(d, [(880, 360), (880, 400), (600, 400), (600, 440)])
    edge(d, [(880, 400), (880, 440)])
    edge(d, [(880, 400), (1160, 400), (1160, 440)])
    edge(d, [(1160, 400), (1440, 400), (1440, 440)])
    edge(d, [(600, 504), (600, 544), (700, 544), (700, 584)])
    edge(d, [(880, 504), (880, 544), (780, 544), (780, 584)])
    edge(d, [(1440, 504), (1440, 584)])
    edge(d, [(1580, 472), (1560, 472)])
    edge(d, [(740, 648), (740, 688), (600, 688), (600, 728)], dash="dash")
    edge(d, [(740, 688), (880, 688), (880, 728)], dash="dash")
    edge(d, [(M + 284, 472), (420, 472), (420, 328), (760, 328)], dash="dash")
    d.text(480, 292, 240, 24, P(mono("home_id", 10)), inset=False)
    d.text(1040, 736, 760, 60, P(R("Hypertable thứ ba: tb_device_cycle. Có continuous aggregate theo phút, giờ, ngày.",
                                   16, MUTED), line=24), inset=False)
    d.text(M, 872, 400, 24, P(mono("DB khác", 11, BRAND_T)), inset=False)
    pills(d, M + 160, 868, ["copilot-db · pgvector", "notification-db", "text2sql-db + Qdrant", "keycloak-db"])


def s17_render_state(d):
    frame(d, "Kỹ thuật", "Render và quản lý state",
          notes="Landing cần SEO nên dựng sẵn. Dashboard dựng sẵn khung, số liệu stream theo từng ô. "
                "State chọn theo tần suất đổi; store tạo theo provider để server không giữ dữ liệu của người trước.")
    ledger(d, M, 248, [240, 300, 560], ["Trang", "Render", "Chi tiết"], [
        ["Landing", "SSG + Metadata", "sitemap, robots, JSON-LD"],
        ["Dashboard", "PPR", "Khung dựng sẵn; mỗi ô stream trong <Suspense> có skeleton riêng"],
        ["Wappi", "PPR + CSR", "Panel bên cạnh tải bằng next/dynamic; tin nhắn tải ở trình duyệt, trả lời qua SSE"],
        ["Trang lỗi", "File convention", "error, global-error, not-found, forbidden"],
    ], row_h=96, size=17, hi=1)
    d.text(M, 700, 1100, 120, P(R("Khung trang hiện ngay, mỗi ô tự thay skeleton khi có số. Lighthouse đo CLS bằng 0.",
                                  20, INK2), line=30), inset=False)
    x = 1296
    card(d, x, 248, 528, 320, fill=TINT2, line=None)
    focus_edge(d, x, 248, 320)
    d.text(x + 40, 272, 460, 24, P(mono("Zustand · đổi liên tục", 11, BRAND_T)), inset=False)
    for j, t in enumerate(["Hội thoại Wappi, trạng thái hỏi", "Store tạo theo provider",
                           "Đổi người dùng thì làm mới store và hành động vừa xong"]):
        d.text(x + 40, 320 + j * 76, 460, 64, P(R(t, 19, INK, font=SEMI), line=26), inset=False)
    card(d, x, 600, 528, 248, fill=PAPER2, line=None)
    d.text(x + 40, 624, 460, 24, P(mono("Context · ít đổi", 11)), inset=False)
    for j, t in enumerate(["Theme, ngôn ngữ", "Sidebar, panel Wappi", "Độ rộng DetailSheet"]):
        d.text(x + 40, 668 + j * 52, 460, 40, P(R(t, 19, INK2)), inset=False)


def s18_rbac(d):
    frame(d, "Kỹ thuật", "Phân quyền theo vai trò",
          notes="Vai trò gắn với từng nhà. Ma trận là dữ liệu thuần dùng chung cho UI và DAL; backend kiểm lại lần cuối.")
    kinds = ["owner", "member-full", "member-daily", "viewer"]
    perms = [("Tài khoản của mình", [1, 1, 1, 1]), ("Xem số liệu của nhà", [1, 1, 1, 1]),
             ("Xem chi tiết dưới một ngày", [1, 1, 0, 1]), ("Sửa thiết bị, cảnh báo, kế hoạch", [1, 1, 1, 0]),
             ("Sửa thông tin nhà", [1, 0, 0, 0]), ("Mời, xóa thành viên", [1, 0, 0, 0])]
    x0, cw, right = M + 520, 200, M + 1320
    for j, k in enumerate(kinds):
        d.text(x0 + j * cw, 256, cw, 28, P(mono(k, 11, INK if j == 0 else MUTED), align="ctr"), inset=False)
    d.shape(M, 296, right - M, 2, fill=INK)
    for i, (p, v) in enumerate(perms):
        y = 298 + i * 88
        if i == 3:
            d.shape(M, y, right - M, 88, fill=TINT2)
        d.text(M + 16, y, 500, 88, P(R(p, 19, INK, font=SEMI)), inset=False, anchor="ctr")
        for j, ok in enumerate(v):
            cx = x0 + j * cw + cw / 2
            if ok:
                d.shape(cx - 16, y + 28, 32, 32, fill=BRAND, geom="ellipse")
            else:
                d.shape(cx - 12, y + 43, 24, 2, fill=MUTED)
        d.shape(M, y + 87, right - M, 1, fill=RULE)
    d.text(M, 856, 1224, 60, P(R("viewer là khách demo. admin là vai trò realm Keycloak, chỉ xem danh sách người dùng.",
                                 17, MUTED), line=26), inset=False)
    rail(d, 1480, 264, 344, [("Lớp 1 · proxy.ts", "Chặn route khi chưa đăng nhập, làm mới token."),
                             ("Lớp 2 · DAL", "requirePermission đứng trước mỗi query và action."),
                             ("Lớp 3 · backend", "Envoy gắn danh tính; core trả 403 home_read_only khi viewer ghi.")])


def s19_perf(d):
    frame(d, "Chất lượng", "Hiệu năng",
          "Lighthouse 12.8.2 mobile, CPU chậm 4 lần, 4G chậm; production build; trung vị 3 lần; LCP, TBT tính bằng ms.",
          notes="Đo toàn bộ 9 trang trước, rồi mới tới từng kỹ thuật. Chat Wappi không có URL riêng nên đo bằng "
                "Performance API qua Puppeteer.")
    d.text(M, 232, 1200, 24, P(mono("Toàn dự án · 9 trang: Landing và 8 trang dashboard", 11, BRAND_T)), inset=False)
    sw = (RIGHT - M - 96) / 4
    for i, (v, u, lab) in enumerate([("98–100", "", "điểm hiệu năng, cả 9 trang"),
                                      ("2,12", "s", "LCP chậm nhất (Thống kê)"),
                                      ("0", "", "CLS ở mọi trang"),
                                      ("130", "ms", "TBT cao nhất (Cảnh báo)")]):
        stat(d, M + i * (sw + 32), 264, sw, v, lab, u, size=56)
    ledger(d, M, 496, [196, 104, 116, 104], ["Trang", "Điểm", "LCP", "TBT"], [
        ["Landing", "100", "1.150", "88"], ["Tổng quan", "99", "2.028", "104"], ["Thống kê", "98", "2.120", "70"],
        ["Thiết bị", "99", "1.964", "53"], ["Cảnh báo", "98", "2.072", "130"], ["Hóa đơn", "99", "2.011", "25"],
        ["Kế hoạch", "99", "1.824", "57"], ["Cài đặt", "99", "2.074", "102"], ["Wappi", "99", "2.021", "38"],
    ], row_h=44, size=15, mono_cols=(1, 2, 3))
    x = M + 520 + 64
    ledger(d, x, 496, [272, 400, RIGHT - x - 672], ["Kỹ thuật", "Dùng ở đâu", "Kết quả"], [
        ["Virtualization", "Thread Wappi từ 30 tin", "Mở 240 tin: 3.916 → 550 ms; DOM 11.188 → 1.583 node"],
        ["Partial prerendering", "Khung trang dashboard, số liệu qua Suspense", "Khung hiện ngay, dữ liệu đến sau"],
        ["Code-splitting", "next/dynamic cho panel và avatar Wappi", "Chỉ tải khi mở Wappi"],
        ["useMemo, useCallback", "Context và thread", "Không render lại cả thread khi chữ stream về"],
        ["Phân trang server", "/dashboard/alerts?page=N, X-Total-Count", "Xem đủ 13 trang cảnh báo, điểm giữ 98–99"],
    ], row_h=84, size=15, hi=0)

def s20_tests(d):
    frame(d, "Chất lượng", "Kiểm thử và CI",
          "623 test qua trong 119 tệp.",
          notes="Test tập trung vào logic: hàm thuần, schema, store, action. Ngưỡng độ phủ trong CI là 60 %.")
    levels = [("Tương tác", "React Testing Library", 320, MUTED, PAPER2),
              ("Bất đồng bộ", "mock API", 640, INK2, TINT2),
              ("Đơn vị", "hàm thuần · schema · store", 960, PAPER, BRAND)]
    cx = M + 480
    for i, (n, s, w, ink, fill) in enumerate(levels):
        y = 248 + i * 128
        d.shape(cx - w / 2, y, w, 112, fill=fill, line=(RULE, 1) if fill == PAPER2 else None, geom="roundRect",
                adj=radius(w, 112), anchor="ctr",
                paras=[P(R(n, 24, ink if fill != BRAND else PAPER, font=SEMI), align="ctr"),
                       P(mono(s, 10, ink if fill != BRAND else TINT, 1), align="ctr", line=20)], inset=False)
    rail(d, 1136, 248, 688, [("623 test web", "Dashboard 549, auth 39, landing 24, ui 11."),
                             ("Độ phủ logic 91,50 %", "722 trên 789 dòng trong math, schemas, actions, store, queries và lib."),
                             ("Backend và Android", "Backend chạy 1 496 test trong image API. Android có 1 363 test trong 160 bộ.")])
    d.text(M, 664, 800, 24, P(mono("Bốn cổng CI mỗi lần đẩy code", 11, BRAND_T)), inset=False)
    gates = [("Lint", "eslint --max-warnings 0", "eslint"), ("Typecheck", "tsc --noEmit", "typescript"),
             ("Test", "vitest · 623 test", "vitest"), ("Build", "next build", "nextdotjs")]
    span = (RIGHT - M - 48) / 4
    d.shape(M + 24, 728, span * 3, 2, fill=BRAND)
    for i, (n, s, lg) in enumerate(gates):
        x = M + 24 + i * span
        disc(d, x, 729, i + 1)
        tech(d, lg, x - 24, 784, 32)
        d.text(x + 20, 784, span - 68, 32, P(R(n, 22, INK, font=SEMI)), inset=False)
        d.text(x - 24, 824, span - 24, 28, P(R(s, 16, INK2)), inset=False)
    d.text(M, 880, 1700, 28, P(mono("turbo run lint typecheck test --affected · turbo run build --affected · commitlint + husky", 11)),
           inset=False)


def s22_demo(d):
    frame(d, "Demo", "Demo",
          notes="3 phút. Tài khoản thành viên đăng nhập sẵn ở trình duyệt thứ hai; video demo mở sẵn một tab. "
                "Deploy ngắt thì chạy localhost:11092.")
    card(d, M, 248, 816, 176, fill=PAPER2, line=None)  # QR và đường dẫn chung một khối, ngang mép trên ảnh
    d.pic(str(IMG / "qr-demo.png"), M + 16, 264, 144, 144, alt="Mã QR tới wattprint-dashboard.vercel.app")
    d.text(M + 192, 276, 600, 24, P(mono("Đường dẫn", 11, BRAND_T)), inset=False)
    d.text(M + 192, 310, 616, 48, P(R("wattprint-dashboard", 24, INK, font=MONO_M, spacing=-1),
                                    R(".vercel.app", 24, MUTED, font=MONO_M, spacing=-1)), inset=False)
    d.text(M + 192, 364, 600, 32, P(R("Quét mã để mở trên điện thoại.", 17, INK2)), inset=False)
    steps = ["Landing, bấm Xem nhà demo", "Tổng quan, thiết bị: mức tin cậy", "Viewer chỉ xem; thành viên sửa cảnh báo",
             "Cảnh báo: sang trang 2", "Hỏi Wappi, câu trả lời stream về", "Thu cửa sổ về khổ điện thoại"]
    for i, t in enumerate(steps):
        y = 464 + i * 80
        disc(d, M + 24, y + 20, i + 1, BRAND if i == 4 else PAPER, PAPER if i == 4 else INK, 20)
        d.text(M + 72, y + 2, 800, 36, P(R(t, 20, INK)), inset=False)
    browser(d, IMG / "h6-thiet-bi-desktop.png", 1008, 248, 816, alt="Trang thiết bị trên desktop")


def s23_team(d):
    frame(d, "Nhóm", "Nhóm và phân công",
          notes="Mỗi người sở hữu trọn module của mình, từ trang đến service.")
    # theo wattprint-fastapi/docs/course/phan-cong.md
    people = [("Nguyễn Trường Giang", "B23DCCC055 · trưởng nhóm · AI/Data",
               "Wappi, Tổng quan, Thống kê, Thiết bị; service energy, copilot, text2sql",
               "Quản lý dự án, soát toàn bộ tài liệu, cung cấp số liệu kỹ thuật", "69,7"),
              ("Lê Thị Hà", "B23DCCC056 · full-stack · tester",
               "Hóa đơn, Cài đặt; service account",
               "Báo cáo Web, slide, bài toán và nghiệp vụ, thiết kế kiến trúc", "15,0"),
              ("Nguyễn Thị Quỳnh Trang", "B23DCCC160 · trưởng kiểm thử",
               "Cảnh báo, Kế hoạch tiết kiệm; service notification",
               "Thiết kế API, kiểm thử, triển khai, README, hướng dẫn sử dụng", "15,3")]
    for i, (n, sid, product, docs, pct) in enumerate(people):
        x = M + i * 584
        card(d, x, 248, 560, 488, fill=PAPER2, line=None)
        d.text(x + 40, 280, 480, 40, P(R(n, 26, INK, font=SEMI)), inset=False)
        d.text(x + 40, 324, 480, 24, P(mono(sid, 11, BRAND_T)), inset=False)
        for j, (head, body) in enumerate([("Sản phẩm", product), ("Tài liệu, quản lý", docs)]):
            y = 380 + j * 120
            d.text(x + 40, y, 480, 24, P(mono(head, 11)), inset=False)
            d.text(x + 40, y + 28, 480, 72, P(R(body, 18, INK2), line=26), inset=False)
        d.text(x + 40, 660, 480, 48, P(R(pct, 32, BRAND_T, font=MONO_M), R(" % commit của nhóm", 14, MUTED, font=MED)),
               inset=False)
    card(d, M, 768, RIGHT - M, 176, fill=TINT2, line=None)
    d.text(M + 32, 792, 600, 24, P(mono("Hướng phát triển", 11, BRAND_T)), inset=False)
    for i, t in enumerate(["NILM tự học ở hộ mới", "Trang quản trị cho admin", "Cảnh báo cập nhật thời gian thực"]):
        d.text(M + 32 + i * 568, 840, 540, 72, P(R(t, 22, INK, font=SEMI), line=30), inset=False)


def qa(d):
    d.slide(bg=INK, notes="Dự phòng: 24 đối chiếu đề, 25 khác với đề, 26 TypeScript, 27 compound, 28 request, 29 lỗi, "
                          "30 code-splitting, 31 caching, 32 khách demo, 33 câu hỏi khó, 34 giới hạn; "
                          "nghiệp vụ: 35 NILM, 36 tiền điện, 37 cảnh báo, 38 kế hoạch, 39 Wappi.")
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


# ============================================================ Dự phòng
def b0_coverage(d):
    frame(d, "Dự phòng", "Đối chiếu yêu cầu của đề",
          notes="Bảng để thầy dò. Cột cuối là slide trình bày nhóm đó.")
    ledger(d, M, 248, [440, 1040, 248], ["Nhóm yêu cầu", "Điểm chính", "Slide"], [
        ["1 · TypeScript", "strict, không any, generic tự viết, type guard", "26"],
        ["2 · Kiến trúc React", "feature-based, ESLint chặn import chéo, hook generic, compound", "13 · 14 · 27"],
        ["3 · State", "Zustand factory cho Wappi, Context cho thứ ít đổi", "17"],
        ["4 · Hiệu năng", "Virtualization, code-splitting, phân trang server", "19 · 30"],
        ["5 · Kiểm thử", "623 test, độ phủ logic 91,50 %", "20"],
        ["6 · Xác thực, phân quyền", "Keycloak OIDC + PKCE, ma trận quyền, ba lớp kiểm", "18"],
        ["7 · Backend, API", "Zod ở Next.js, Pydantic ở FastAPI, lỗi {detail, code}", "15 · 28 · 29"],
        ["8 · Render, SEO", "SSG, PPR, cache, metadata, sitemap, trang lỗi", "17 · 31"],
    ], row_h=64, size=17, mono_cols=(2,))
    d.text(M, 840, 400, 24, P(mono("Ngoài ra", 11, BRAND_T)), inset=False)
    pills(d, M + 160, 836, ["227 commit ở repo web", "commitlint + husky",
                            "CI lint · typecheck · test · build", ".env.example", "Vercel"])


def b1_typescript(d):
    frame(d, "Dự phòng", "TypeScript")
    code(d, M, 248, 1104, ["# lib/errors.ts",
                           "export function isExpectedDataError(",
                           "  error: unknown,",
                           "): error is ApiError {",
                           "  return error instanceof ApiError",
                           "    && error.status >= 400 && error.status < 500",
                           "}",
                           "# hooks",
                           "export function useVirtualRows<T>(…)",
                           "export function useDebouncedValue<T>(value: T, delay = 200): T"], size=15)
    rail(d, 1296, 264, 528, [("Cấu hình", "strict: true ở cấu hình nền cho mọi app và package."),
                             ("Không any", "Dashboard không có any; dữ liệu ngoài đi qua unknown rồi Zod."),
                             ("Utility type", "Partial, Record, Extract, ReturnType."),
                             ("Kiểu dùng chung", "Schema Zod sinh kiểu cho server.ts, actions.ts và UI.")])


def b2_compound(d):
    frame(d, "Dự phòng", "Compound component: DetailSheet")
    code(d, M, 248, 1000, ["<DetailSheetContent>",
                           "  <DetailSheetHeader>  <DetailSheetClose />",
                           "  <DetailSheetSplit>",
                           "    <DetailSheetList />",
                           "    <DetailSheetMain>",
                           "      <DetailSheetPaneHeader />",
                           "      <DetailSheetPaneBody />",
                           "# tay kéo nội bộ đọc DetailSheetContext"], size=16, title="detail-sheet.tsx")
    rail(d, 1192, 264, 632, [("Vì sao ghép phần", "Nơi dùng chỉ ghép phần cần, không phải bật tắt bằng nhiều prop."),
                             ("Context", "Giữ storageKey và độ rộng cho tay kéo; độ rộng lưu localStorage."),
                             ("Đang dùng", "Hộp thêm cảnh báo dùng Content, Header, Close. Tile, ConversationCard ghép qua children và slot."),
                             ("Không dùng HOC", "Logic chung đi qua hook; cây component không bị bọc nhiều lớp.")])


def b3_request(d):
    frame(d, "Dự phòng", "Đường đi của một request")
    actors = ["Trang RSC", "DAL", "apiFetch", "Envoy", "Service"]
    xs = [M + 120 + i * (RIGHT - M - 240) / 4 for i in range(5)]
    for i, (x, a) in enumerate(zip(xs, actors)):
        node(d, x - 120, 248, 240, 72, a, "", "focal" if a == "DAL" else "service")
        d.connector(x, 320, 0, 600, RULE, 1.5, dash="dash")
    msgs = [(0, 1, "query", BRAND), (1, 2, "đã kiểm quyền", MUTED), (2, 3, "Bearer JWT", MUTED),
            (3, 4, "đã xác thực", MUTED), (4, 2, "JSON", MUTED), (2, 1, "Zod parse", MUTED),
            (1, 0, "dữ liệu có kiểu", BRAND)]
    for i, (a, b, t, c) in enumerate(msgs):
        y = 384 + i * 76
        edge(d, [(xs[a], y), (xs[b], y)], color=c, dash=None if a < b else "dash", label=t)
    d.text(M, 936, 1700, 32, P(R("DAL gọi requirePermission trước khi fetch. Phản hồi không 2xx thành ApiError; "
                                 "mất kết nối thành 503.", 17, INK2)), inset=False)


def b4_errors(d):
    frame(d, "Dự phòng", "Hợp đồng lỗi {detail, code}")
    code(d, M, 248, 800, ["$ PATCH /api/v1/insights/alerts/{alert_id}",
                          "HTTP/1.1 403 Forbidden",
                          "{",
                          "  \"detail\": \"…\",",
                          "  \"code\": \"home_read_only\"",
                          "}"], size=15, title="viewer thử ghi")
    ledger(d, 960, 248, [120, 360, 384], ["Mã", "code", "Khi nào"], [
        ["400", "invalid_grant", "Phiên khách demo hết hạn"],
        ["401", "", "Token sai hoặc hết hạn"],
        ["403", "home_read_only", "Viewer ghi dữ liệu"],
        ["403", "admin_required", "Không phải admin"],
        ["404", "home_not_found", "Tài khoản chưa có nhà"],
        ["409", "demo_not_for_members", "Thành viên mở nhà demo"],
        ["422", "validation_error", "Dữ liệu sai kiểu (Pydantic)"],
        ["503", "", "DB ngừng, kèm Retry-After"],
    ], row_h=64, size=16, mono_cols=(0, 1))
    rail(d, M, 640, 800, [("Phía Next.js", "Route Handler trả cùng dạng; Server Action trả ActionResult<T>; thẻ Wappi trả {ok: false, code}."),
                          ("429", "Tạo khách demo quá nhanh bị chặn, kèm code demo_rate_limited.")])


def b5_splitting(d):
    frame(d, "Dự phòng", "Code-splitting và bundle")
    ledger(d, M, 248, [400, 720, 608], ["Kỹ thuật", "Dùng ở đâu", "Vì sao"], [
        ["next/dynamic", "Panel Wappi (ssr: false)", "Chat chỉ chạy trên trình duyệt"],
        ["next/dynamic", "Avatar Wappi ở dashboard", "Không nằm trong chunk mọi trang phải chờ"],
        ["next/dynamic", "Avatar ở dải Wappi của landing", "Script nặng nhất của dải, tải sau hydrate"],
        ["React.lazy", "Theme đăng nhập Keycloak", "Mỗi trang đăng nhập tải phần của nó"],
        ["useCallback", "Hàm của copilot-provider", "Thread không render lại khi provider đổi"],
        ["useMemo", "Giá trị Context của panel", "Component dùng Context chỉ render khi nó đổi"],
        ["Server Components", "Phần không cần tương tác", "Không gửi JavaScript xuống trình duyệt"],
        ["optimizePackageImports", "Icon @tabler, cả hai app", "Chỉ đóng gói icon đang dùng"],
    ], row_h=88 * 3 // 4, size=18, hi=0)


def b6_guest(d):
    frame(d, "Dự phòng", "Vòng đời khách demo")
    phases = [("Bấm", "Xem nhà demo"), ("Tạo", "Tài khoản Keycloak"), ("Gắn", "viewer vào nhà mẫu"),
              ("Dùng", "Trong 24 giờ"), ("Xóa", "Sweeper dọn, thử lại có backoff")]
    span = (RIGHT - M) / 5
    d.shape(M, 400, RIGHT - M, 2, fill=BRAND)
    for i, (t, s) in enumerate(phases):
        x = M + i * span
        disc(d, x + 24, 401, i + 1)
        d.text(x, 456, span - 32, 36, P(R(t, 24, INK, font=SEMI)), inset=False)
        d.text(x, 500, span - 40, 80, P(R(s, 18, INK2), line=26), inset=False)
    card(d, M, 680, RIGHT - M, 160, fill=PAPER2, line=None)
    d.text(M + 32, 704, 400, 24, P(mono("Giới hạn", 11, BRAND_T)), inset=False)
    d.text(M + 32, 744, 1600, 72, P(R("Tối đa 500 khách cùng lúc, 20 lượt tạo mỗi phút, 5 lượt mỗi địa chỉ mỗi phút.",
                                      22, INK)), inset=False)


def b7_changes(d):
    frame(d, "Dự phòng", "Khác với đề và lý do",
          "Hai thay đổi đầu đã được giảng viên chấp nhận. Lý do lấy từ báo cáo chương 2 và 4.",
          notes="Mỗi dòng là quyết định có chủ ý, không phải thiếu sót. Nhấn: dữ liệu và mô hình đã ở Python.")
    ledger(d, M, 248, [340, 440, 948], ["Đề gợi ý", "Nhóm làm", "Lý do"], [
        ["NestJS", "FastAPI (Python)", "Backend dùng chung với môn SOA; NILM và Wappi chạy bằng Python"],
        ["Auth.js", "Keycloak, OIDC + PKCE", "Một nơi đăng nhập cho web và backend; Envoy kiểm cùng JWT"],
        ["400 khi dữ liệu sai", "422 validation_error", "Mặc định của FastAPI và Pydantic; body vẫn {detail, code}"],
        ["loading.tsx", "<Suspense> từng ô", "Ô nhanh hiện ngay; loading.tsx giữ cả trang tới ô chậm nhất"],
        ["ISR theo URL", "SSG và cacheLife", "Landing chỉ 3 URL; cache theo URL ở dashboard sẽ lẫn dữ liệu giữa các nhà"],
        ["Nhánh theo tính năng", "Commit thẳng main", "3 người, mỗi người một module; CI chạy lint, typecheck, test mỗi lần đẩy"],
    ], row_h=88, size=17)


def b8_cache(d):
    frame(d, "Dự phòng", "Caching và dữ liệu tươi",
          "Theo docs/data-fetching.md §5 của repo và tài liệu Next.js 16.4 đi kèm (use cache, cacheLife).",
          notes="Dữ liệu dùng chung thì cache; dữ liệu theo nhà thì đọc tươi vì công tơ và việc nền đổi nó "
                "mà dashboard không biết. Không bao giờ để token hay email trong khóa cache.")
    ledger(d, M, 248, [420, 560, 748], ["Lớp", "Dùng cho", "Vì sao"], [
        ["Static shell (PPR)", "Khung mọi trang dashboard", "Dựng lúc build, hiện ngay; ô động stream sau"],
        ["\"use cache\" · hours", "Danh sách nhà demo", "Giống nhau với mọi khách"],
        ["\"use cache\" · days", "34 tỉnh, thành", "Gần như không đổi"],
        ["\"use cache: private\"", "Phiên trong DAL", "Không lưu ở server; trình duyệt giữ 5 phút"],
        ["React.cache, apiFetch", "Số liệu theo nhà", "Mỗi đường dẫn GET đọc một lần mỗi request; trang Cảnh báo 15 → 7 lần đọc"],
        ["refresh()", "Sau Server Action sửa dữ liệu", "Vẽ lại route bằng dữ liệu mới"],
    ], row_h=80, size=17, mono_cols=(0,))
    d.text(M, 840, 400, 24, P(mono("Quy tắc", 11, BRAND_T)), inset=False)
    pills(d, M + 160, 836, ["Không cache dữ liệu theo người dùng", "Không dùng token làm khóa cache",
                            "Không fetch cache, unstable_cache"])


def b9_questions(d):
    frame(d, "Dự phòng", "Câu hỏi về bảo mật và dữ liệu",
          notes="Trả lời ngắn, rồi mở slide chi tiết nếu thầy hỏi tiếp: phân quyền 18, request 28, lỗi 29.")
    ledger(d, M, 248, [600, 1128], ["Câu hỏi", "Trả lời"], [
        ["Token nằm ở đâu?", "Cookie httpOnly, JavaScript không đọc được; chỉ proxy.ts làm mới token"],
        ["Gọi thẳng Server Action?", "Action kiểm phiên và Zod; thiếu vai trò thì backend trả 403"],
        ["SSR có lẫn dữ liệu hai người?", "Store tạo theo provider, không ở cấp module; đổi người thì store về rỗng"],
        ["Có CSP không?", "Có ở cả hai app; không dùng nonce vì nonce buộc mọi trang render động"],
        ["Dữ liệu có thật không?", "Mọi màn hình đọc API; 240 cảnh báo và 240 tin nhắn là seed mô phỏng"],
        ["Wappi có bịa số?", "Số lấy từ công cụ đọc DB (SQL chỉ đọc, RAG); câu nghi tấn công bị chặn trước"],
        ["Backend ngừng thì sao?", "Không trả mảng rỗng giả: ApiError tới error.tsx; DB ngừng trả 503"],
    ], row_h=84, size=17)


def b10_limits(d):
    frame(d, "Dự phòng", "Giới hạn và hướng xử lý", "Theo báo cáo mục 8.2 và 8.3.")
    ledger(d, M, 248, [880, 848], ["Giới hạn", "Hướng xử lý"], [
        ["forbidden() trong <Suspense> trả HTTP 200 với giao diện 403", "Kiểm quyền trước <Suspense> khi cần mã đúng"],
        ["Web chỉ kiểm vai trò nhà ở trang thành viên", "Kiểm ở các trang ghi; backend vẫn chặn ghi"],
        ["Chưa có trang quản trị cho admin", "Thêm trang admin"],
        ["Lighthouse giả lập mobile, chưa thử máy thật", "Chụp React Profiler, thêm e2e ở khổ 375 px"],
    ], row_h=96, size=18)


# ============================================================ Dự phòng: nghiệp vụ lõi
# Số liệu theo wattprint-fastapi/docs/business/03, 04, 05, 07.
def b11_nilm(d):
    frame(d, "Dự phòng · nghiệp vụ", "Ước lượng điện từng thiết bị",
          "Worker NILM trong service energy; docs/business/03 (03-NV-04, 03-NV-07).",
          notes="Một công tơ ra nhiều thiết bị. Mỗi số có mức tin cậy để giao diện không trình bày ước tính như đo thật.")
    chain(d, 248, [("Công tơ", "Số đo vào qua ingest, bỏ mẫu trùng và sai"),
                   ("Worker 60 s", "Mỗi nhà một khóa, tối đa một ngày mỗi lượt"),
                   ("Lưới 15 s", "Lấp khoảng trống ngắn tới 60 giây"),
                   ("Ước lượng", "Ghi kWh thiết bị và checkpoint"),
                   ("Lượt chạy", "Nối nghỉ ≤ 2 phút, bỏ lượt < 5 Wh")])
    ledger(d, M, 440, [520, 1208], ["Quy tắc", "Cách làm"], [
        ["Mức tin cậy", "Theo F1 của model: từ 0,7 là cao, từ 0,5 là trung bình, còn lại thấp"],
        ["Trạng thái hiện tại", "Mẫu cũ quá 10 phút không được coi là trạng thái bật/tắt"],
        ["Lỗi một nhà", "Thử lại sau 1, 2, 4 tới 10 phút; các nhà khác vẫn chạy"],
        ["Lượt đầu", "Lùi tối đa 90 ngày; giữ checkpoint khi lỗi để không mất dữ liệu"],
        ["Quyền xem theo ngày", "Ẩn công suất tức thời và lượt chạy, chỉ còn tổng theo ngày"],
    ], row_h=72, size=17)


def b12_bill(d):
    frame(d, "Dự phòng · nghiệp vụ", "Tính tiền điện và dự báo cuối kỳ",
          "Module billing; docs/business/04 (04-NV-01 đến 04-NV-03).",
          notes="Tiền điện là số tính từ công tơ và biểu giá, không nhập tay. Dự báo luôn nói rõ nó dùng cách nào.")
    chain(d, 248, [("Kỳ điện", "Theo ngày chốt của hộ, giờ UTC+7"),
                   ("kWh kỳ", "Cộng từ công tơ chính"),
                   ("Bậc thang", "Giá lũy tiến từng bậc, cộng VAT"),
                   ("Lưu kỳ", "Job mỗi giờ tính lại 25 kỳ; phủ < 95 % là partial")])
    d.text(M, 440, 860, 24, P(mono("Dự báo cuối kỳ chọn cách nào", 11, BRAND_T)), inset=False)
    ledger(d, M, 480, [300, 520], ["Điều kiện", "Kết quả"], [
        ["Model context", "Backtest không thua trung bình, còn ≥ 90 % giờ: trả P10–P90, xác suất qua bậc"],
        ["Trung bình theo thứ", "28 ngày qua, cần ≥ 7 ngày đủ dữ liệu"],
        ["Không đủ cả hai", "404 forecast_unavailable, giao diện ẩn ô dự báo"],
    ], row_h=96, size=16)
    rail(d, 1008, 440, 816, [
        ("Đổi giá giữa kỳ", "Chia kWh và ngưỡng bậc theo số ngày của từng biểu giá; màn hình ghi chú tariff_straddle."),
        ("Tiền hôm nay", "Tiền cả kỳ sau khi cộng kWh hôm nay trừ tiền trước đó, nên đúng cả khi vừa qua bậc."),
        ("Theo thiết bị", "Tiền thiết bị và phòng dùng đơn giá bình quân của kỳ, lấy tổng tiền kỳ chia cho kWh của kỳ."),
    ])


def b13_alerts(d):
    frame(d, "Dự phòng · nghiệp vụ", "Cảnh báo và theo dõi ngưỡng",
          "Insight worker; docs/business/05 (05-NV-04 đến 05-NV-07, 05-NV-10).",
          notes="Hai nguồn cảnh báo: detector tự chạy và watch người dùng hoặc Wappi đặt. Cả hai đi qua cùng danh sách.")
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


def b14_plan(d):
    frame(d, "Dự phòng · nghiệp vụ", "Kế hoạch tiết kiệm và cách đo kết quả",
          "Module insight và expect; docs/business/05 (05-NV-01, 05-NV-02, 05-NV-09).",
          notes="Tiết kiệm được đo bằng chênh lệch giữa điện thực tế và điện kỳ vọng nếu không có kế hoạch, "
                "không phải so với tháng trước, vì thời tiết đổi.")
    chain(d, 248, [("Chọn hành động", "1–3 việc, gợi ý theo thiết bị hoặc điện chờ"),
                   ("Kỳ vọng", "LightGBM: thời tiết, lịch, hiện diện, xu hướng"),
                   ("Đo mỗi ngày", "Chỉ ngày có ≥ 20 giờ đo thật"),
                   ("Kết luận", "Chênh lệch vượt ±2σ√n mới tính là tiết kiệm")])
    ledger(d, M, 440, [520, 1208], ["Quy tắc", "Cách làm"], [
        ["Một kế hoạch", "Mỗi người một kế hoạch đang chạy mỗi hộ; tạo thêm trả 409 plan_exists"],
        ["Huấn luyện model", "Thường mỗi 7 ngày, cần ≥ 28 ngày có ≥ 22 giờ hợp lệ"],
        ["Kỳ vọng công bằng", "Dùng thời tiết đã quan sát, giữ mức nền và lịch ở đầu kế hoạch"],
        ["Chưa đủ mẫu", "σ để trống khi dưới 14 mẫu sai số; giao diện báo “chưa đủ dữ liệu”"],
        ["Theo thiết bị", "Thiết bị có model tin cậy được đo riêng; chờ số NILM tối đa 2 ngày"],
    ], row_h=72, size=17)


def b15_wappi(d):
    frame(d, "Dự phòng · nghiệp vụ", "Một lượt hỏi Wappi",
          "Service copilot; docs/business/07 (07-NV-01, 07-NV-03, 07-NV-10, 07-NV-11).",
          notes="Số trong câu trả lời đến từ công cụ đọc dữ liệu của hộ, không phải mô hình tự nhớ.")
    chain(d, 248, [("Kiểm tra", "Đồng ý wappi, 20 câu mỗi phút, che email, CCCD, số thẻ"),
                   ("Chặn lách luật", "Mẫu chặn trước, Llama Guard chấm song song"),
                   ("Gọi công cụ", "25 công cụ, tối đa 4 vòng, giới hạn trong hộ"),
                   ("Stream SSE", "meta, step, token rồi done hoặc error")])
    ledger(d, M, 440, [520, 1208], ["Quy tắc", "Cách làm"], [
        ["Lệnh ghi", "Lưu thẻ đề xuất ở ai.ai_action; xác nhận mới chạy, khóa idempotent, hoàn tác được, SSE action_result"],
        ["Mức chi tiết", "Hộ chọn theo ngày thì công cụ trả detail_note, Wappi nói rõ giới hạn"],
        ["Nhà cung cấp hỏng", "Chuyển sang nhà kế tiếp, nhà hỏng nghỉ 60 giây"],
        ["Một công cụ lỗi", "Vẫn trả lời từ phần còn lại; widget hỏng bị bỏ riêng"],
        ["Văn bản luật", "Lấy biểu giá mới nhất; không có văn bản thì nói không có, không bịa"],
    ], row_h=72, size=17)


BUILD = [s01_cover, s02_problem, s03_nilm, s04_wappi,
         s05_monitor, s06_bill, s07_alerts_plan, s08_wappi, s09_privacy, s10_demo_home,
         s11_stack, s12_architecture, s13_monorepo, s14_frontend, s15_backend, s16_data, s17_render_state, s18_rbac,
         s19_perf, s20_tests, s22_demo, s23_team, qa,
         b0_coverage, b7_changes, b1_typescript, b2_compound, b3_request, b4_errors, b5_splitting, b8_cache, b6_guest,
         b9_questions, b10_limits, b11_nilm, b12_bill, b13_alerts, b14_plan, b15_wappi]

if __name__ == "__main__":
    ds.COURSE = "Lập trình Web nâng cao · RIPT1411-20261-02 · Nhóm 05"
    deck = Deck()
    for build in BUILD:
        build(deck)
    n = len(deck.prs.slides._sldIdLst)
    assert n == 39, n
    out = HERE.parent / "slide-web-wattprint.pptx"
    deck.save(out)
    print(out, n)
