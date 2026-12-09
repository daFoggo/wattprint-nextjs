"""Slide bảo vệ môn Lập trình Web nâng cao. uv run web.py -> ../slide-web-wattprint.pptx

Số liệu lấy từ ../report/ch01..ch08 (kiểm 2026-12-09).
"""

# /// script
# requires-python = ">=3.12"
# dependencies = ["python-pptx==1.0.2"]
# ///
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parents[2] / "slides"))  # shared kit: docs/course/slides
from lib import Deck, P, R, cell  # noqa: E402

HERE = Path(__file__).parent
IMG = HERE.parent / "report" / "img"
DARK, GREEN, GREY, CARD, HEAD, BORDER = "16392C", "278453", "526B5E", "F1F7EF", "DFECDD", "CBDACE"
BOLD = "Geist SemiBold"


def line(text, size=19.5, color=GREY, font="Geist", align="l", **kw):
    return P(R(text, size, color, font=font, **kw), align=align, line=size * 1.2)


def header(d, title, page, source="", notes=""):
    d.slide(notes=notes)
    d.text(86, 38, 306, 34, line("WattPrint", 21, DARK, BOLD))
    d.pic("logo-ptit.png", 1752, 27, 35, 46, alt="Logo PTIT")
    d.pic("logo-ript.png", 1810, 27, 46, 46, alt="Logo RIPT")
    d.text(86, 112, 1748, 80, line(title, 40.5, DARK, BOLD, spacing=-1, kern=0))
    d.shape(86, 214, 1748, 2, fill=BORDER)
    if source:
        d.text(86, 1006, 1500, 24, line(source, 13.5))
    d.text(1740, 1000, 94, 30, line(str(page), 16.5, align="r"))


def card(d, x, y, w, h, head, *body, size=18):
    d.shape(x, y, w, h, fill=CARD, geom="roundRect", adj=[("adj", 6000)])
    d.text(x + 28, y + 22, w - 56, 40, line(head, 21, DARK, BOLD))
    d.text(x + 28, y + 72, w - 56, h - 86, *[line(t, size) for t in body])


def stat(d, x, y, w, value, label, size=54):
    d.text(x, y, w, size * 1.7, line(value, size, GREEN, BOLD, spacing=-1.5, kern=0))
    d.text(x + 4, y + size * 1.7 + 6, w - 8, 90, line(label, 18))


def table(d, x, y, widths, rows, row_h=64, size=17, center_from=99):
    """First row is the header; columns from center_from are centred."""
    data = [
        (row_h, [
            cell(
                line(text, size, DARK if i == 0 or j == 0 else GREY,
                     BOLD if i == 0 or j == 0 else "Geist",
                     "ctr" if j >= center_from else "l"),
                HEAD if i == 0 else "FFFFFF",
            )
            for j, text in enumerate(row)
        ])
        for i, row in enumerate(rows)
    ]
    d.table(x, y, widths, data, row_h * len(rows), border=(BORDER, 1))


def cover(d):
    d.slide(notes="Giới thiệu đề tài, nhóm 05 và ba thành viên.")
    d.text(86, 38, 306, 34, line("WattPrint", 21, DARK, BOLD))
    d.pic("logo-ptit.png", 1752, 27, 35, 46, alt="Logo PTIT")
    d.pic("logo-ript.png", 1810, 27, 46, 46, alt="Logo RIPT")
    d.text(80, 210, 900, 180, line("WattPrint", 105, DARK, BOLD, spacing=-5, kern=0))
    d.text(91, 410, 900, 130,
           line("Web theo dõi điện từng thiết bị", 33, DARK),
           line("từ một công tơ tổng", 33, DARK))
    d.text(91, 590, 900, 90,
           line("Lập trình Web nâng cao · RIPT1411-20261-02 · Nhóm 05", 21, GREEN, BOLD),
           line("Giảng viên: ThS. Ngô Văn Nhận · Học kỳ 1, 2026-2027", 19.5))
    d.text(91, 740, 900, 130,
           line("Nguyễn Trường Giang · B23DCCC055", 21, DARK),
           line("Lê Thị Hà · B23DCCC056", 21, DARK),
           line("Nguyễn Thị Quỳnh Trang · B23DCCC160", 21, DARK))
    d.pic(str(IMG / "h6-tong-quan-desktop.png"), 1010, 300, 824, 572, alt="Trang Tổng quan",
          geom="roundRect", adj=[("adj", 3000)], line=(BORDER, 2))


def topic(d):
    header(d, "Một công tơ tổng, câu trả lời cho từng thiết bị", 2,
           notes="NILM chạy ở backend FastAPI. Bài này nói về ứng dụng web quanh nó. "
                 "Số liệu theo thiết bị là ước tính nên giao diện luôn gắn nhãn.")
    card(d, 86, 260, 560, 200, "Bài toán",
         "Công tơ chỉ đo tổng công suất cả nhà.", "Chủ nhà không biết thiết bị nào tốn điện.")
    card(d, 86, 484, 560, 200, "Cách giải",
         "NILM tách đường công suất tổng thành", "từng thiết bị, không cần cảm biến riêng.")
    card(d, 86, 708, 560, 240, "Phần web",
         "Điện từng thiết bị, hóa đơn bậc thang,", "cảnh báo, kế hoạch tiết kiệm và",
         "trợ lý Wappi.")
    table(d, 690, 260, [300, 844], [
        ["5 vai trò", "Làm được gì"],
        ["Khách vãng lai", "Xem trang giới thiệu, đăng nhập, vào nhà demo"],
        ["Khách demo (viewer)", "Xem số liệu nhà mẫu, không ghi, tự xóa sau 24 giờ"],
        ["Thành viên (member)", "Xem số liệu nhà mình, sửa cảnh báo, lập kế hoạch, hỏi Wappi"],
        ["Chủ nhà (owner)", "Thêm quyền sửa nhà, quản lý thành viên, xóa lịch sử"],
        ["Quản trị (admin)", "Gọi GET /users ở backend; chưa có trang riêng"],
    ], row_h=96, size=18)


def architecture(d):
    header(d, "Next.js làm giao diện, API là dịch vụ riêng", 3,
           "Kiến trúc C. FastAPI và Keycloak đã được giảng viên chấp nhận cho đề này.",
           "Chọn kiến trúc C vì dữ liệu công tơ, mô hình NILM và Wappi đã là hệ thống FastAPI. "
           "Viết lại bằng Route Handler sẽ nhân đôi logic.")
    d.pic(str(IMG / "h2-1-kien-truc.png"), 86, 240, 866, 750, alt="Sơ đồ kiến trúc C")
    card(d, 1040, 270, 794, 190, "Một tên miền",
         "apps/web chuyển tiếp đăng nhập, dashboard và API", "sang apps/dashboard bằng rewrites().")
    card(d, 1040, 484, 794, 190, "Token không lộ ra trình duyệt",
         "Cookie httpOnly; dashboard gắn Authorization: Bearer", "khi gọi backend.")
    card(d, 1040, 698, 794, 230, "Monorepo pnpm + Turborepo",
         "3 app: web, dashboard, keycloak-theme.", "Package chung: auth, ui, ui-patterns,",
         "eslint-config, typescript-config.")


def code(d):
    header(d, "9 feature, cùng một đường đi của dữ liệu", 4,
           "apps/dashboard/features/ · ranh giới do ESLint ép trong pnpm check",
           "9 feature: auth, billing, copilot, energy, home, insight, plan, privacy, weather. "
           "Hook generic: useVirtualRows<T>, useDebouncedValue<T>. DetailSheet là compound "
           "component 8 phần, hiện mới dùng 3 phần.")
    table(d, 86, 260, [250, 700], [
        ["Tệp", "Việc duy nhất"],
        ["server.ts", "Gọi backend, parse phản hồi bằng Zod"],
        ["queries.ts", "Đọc cho Server Component, kiểm quyền qua DAL"],
        ["actions.ts", "Server Action: kiểm phiên, kiểm đầu vào, refresh()"],
        ["schemas.ts", "Schema Zod và kiểu suy ra bằng z.infer"],
        ["components/", "Giao diện, test đặt cạnh"],
    ], row_h=88, size=18)
    card(d, 1080, 260, 754, 230, "TypeScript",
         "strict: true cho mọi app và package.", "Không any trong mã nhóm viết.",
         "Generic, utility type, type guard.")
    card(d, 1080, 514, 754, 230, "Lỗi thống nhất",
         "Route Handler: { code, detail }.", "Server Action: ActionResult<T>.",
         "401, 403, 404, 409, 422, 429, 503.")
    card(d, 1080, 768, 754, 190, "Pattern React",
         "2 hook generic dùng trong tính năng thật.", "Compound Component: DetailSheet.")


def state(d):
    header(d, "State nằm ở server; client chỉ giữ phần thật sự cần", 5,
           "Thí nghiệm bằng evidence/ssr-leak.mjs, một tiến trình Node, dữ liệu giả.",
           "Chọn Zustand thay Redux Toolkit vì chỉ có một vùng state client đổi liên tục là Wappi. "
           "Đổi người dùng trong cùng trình duyệt thì adoptUser(userId) làm rỗng store.")
    table(d, 86, 260, [420, 380, 948], [
        ["State", "Công cụ", "Lý do"],
        ["Tổng quan, hóa đơn, thiết bị", "Server + React.cache", "Không sao chép vào client nên không lệch dữ liệu"],
        ["Hội thoại Wappi", "Zustand, store factory", "Đổi theo từng gói SSE; selector chỉ render lại phần cần"],
        ["Mở/đóng panel, sidebar", "Context", "State giao diện cục bộ, ít đổi"],
        ["Theme, ngôn ngữ", "Context", "Ít đổi, áp toàn ứng dụng"],
    ], row_h=80, size=18)
    d.text(86, 700, 1748, 44, line("Thí nghiệm: hai request đồng thời, khách thứ ba đọc store khi SSR", 22.5, DARK, BOLD))
    card(d, 86, 764, 860, 200, "Store khai ở cấp module",
         'Khách thứ ba đọc được ["bob-chat"] → rò dữ liệu')
    card(d, 974, 764, 860, 200, "Store tạo mỗi request (cách nhóm làm)",
         "Khách thứ ba đọc được [] → không rò")


def render(d):
    header(d, "Mỗi trang một kiểu render, có lý do", 6,
           "Next.js 16.4 với cacheComponents: phần tĩnh dựng sẵn, phần động stream trong <Suspense>.",
           "Không dùng loading.tsx vì mỗi ô có Suspense riêng với skeleton đúng kích thước. "
           "Đề liệt kê loading.tsx nên phải giải thích được lựa chọn này. "
           "Không dùng ISR theo URL vì landing chỉ có ba URL và dashboard là dữ liệu riêng.")
    table(d, 86, 260, [620, 240, 888], [
        ["Trang", "Kiểu", "Lý do"],
        ["Landing /, /en, /terms, /privacy", "SSG", "Giống nhau với mọi khách, hai ngôn ngữ biết trước"],
        ["Dashboard, /sign-in", "PPR", "Khung dựng sẵn, dữ liệu riêng của nhà stream từng ô"],
        ["/dashboard/copilot (Wappi)", "PPR + CSR", "Khung dựng sẵn, hội thoại tải từ trình duyệt qua SSE"],
        ["/api/copilot/*, /auth/callback", "Route Handler", "Luôn chạy theo request, dùng token của phiên"],
    ], row_h=84, size=18)
    card(d, 86, 724, 560, 240, "SEO",
         "generateMetadata, sitemap.ts,", "robots.ts, JSON-LD.", "Landing đạt SEO 100.")
    card(d, 680, 724, 560, 240, "Không dùng loading.tsx",
         "Mỗi ô một <Suspense> và skeleton,", "ô nhanh hiện ngay, không đợi", "ô chậm nhất.")
    card(d, 1274, 724, 560, 240, "Không dùng ISR theo URL",
         "Landing chỉ có ba URL, SSG đủ.", "Cache URL ở dashboard sẽ lẫn", "dữ liệu giữa các nhà.")


def auth(d):
    header(d, "Phân quyền theo vai trò, chặn ở ba lớp", 7,
           "packages/auth/src/permissions.ts · apps/dashboard/proxy.ts, lib/dal.ts",
           "Đăng nhập qua Keycloak OIDC + PKCE. Lớp web chỉ báo sớm, backend quyết định cuối. "
           "Giới hạn: forbidden() trong Suspense có thể trả HTTP 200 vì shell đã stream.")
    yes, no = "Có", "–"
    table(d, 86, 260, [400, 160, 180, 190, 170], [
        ["Quyền trong nhà", "owner", "member full", "member daily", "viewer"],
        ["Xem theo ngày", yes, yes, yes, yes],
        ["Theo giờ, trực tiếp", yes, yes, no, yes],
        ["Sửa cảnh báo, kế hoạch", yes, yes, yes, no],
        ["Sửa nhà, xóa lịch sử", yes, no, no, no],
        ["Quản lý thành viên", yes, no, no, no],
    ], row_h=84, size=17, center_from=1)
    card(d, 1230, 260, 604, 196, "1. Route",
         "proxy.ts đưa người chưa đăng nhập về", "/sign-in; trang thành viên forbidden().", size=17)
    card(d, 1230, 478, 604, 196, "2. Dữ liệu (DAL)",
         "Query và action đòi phiên;", "/api/copilot/* trả 401 JSON.", size=17)
    card(d, 1230, 696, 604, 196, "3. Backend",
         "Envoy xác thực JWT; FastAPI kiểm", "vai trò nhà, trả 403 kèm mã lỗi.", size=17)
    d.text(86, 810, 1100, 90,
           line("Ví dụ: member daily tự gọi action xóa thành viên", 19.5, DARK, BOLD),
           line("→ web cho đi tiếp, backend trả 403 home_owner_required.", 19.5))


def performance(d):
    header(d, "Ảo hóa danh sách: chat 240 tin mở nhanh hơn 7 lần", 8,
           "Dữ liệu mô phỏng, trung vị 3 lần, CPU chậm 4 lần, một máy. Chi tiết: evidence/evidence.md",
           "Phân trang cảnh báo không làm điểm Lighthouse đổi (99 và 98) vì bản trước đã cắt 20 dòng: "
           "đó là sửa chức năng. Chưa có flame graph React Profiler.")
    stat(d, 86, 260, 580, "3 916 → 550 ms", "Thời gian mở hội thoại Wappi")
    stat(d, 700, 260, 560, "11 188 → 1 583", "Số node DOM")
    stat(d, 1300, 260, 530, "2 082 → 242 ms", "Long task dài nhất")
    table(d, 86, 480, [330, 770], [
        ["Kỹ thuật", "Dùng ở đâu"],
        ["Code-splitting", "next/dynamic cho panel Wappi, React.lazy ở theme Keycloak"],
        ["useMemo, useCallback", "Giữ ổn định Context của panel và dependency của effect"],
        ["Phân trang server", "/dashboard/alerts?page=N, 5 dòng, X-Total-Count"],
        ["Virtualization", "Thread chat từ 30 tin, @tanstack/react-virtual"],
    ], row_h=82, size=16.5)
    card(d, 1230, 480, 604, 410, "Lighthouse mobile, 9 trang",
         "Hiệu năng 98–100.", "LCP dưới 2,2 giây, CLS bằng 0.", "",
         "SEO dashboard 63 là có chủ ý:", "robots chặn trang riêng tư.")


def testing(d):
    header(d, "468 test, độ phủ logic chính 91,76%", 9,
           "pnpm -r test · pnpm --filter dashboard test:coverage. Độ phủ không tính component.",
           "Vitest, React Testing Library, user-event. Đề yêu cầu tối thiểu 15 test và 50% độ phủ. "
           "Chưa có test cho keycloak-theme và ui-patterns; e2e Playwright mới có hai spec desktop.")
    stat(d, 86, 270, 520, "468", "test qua trong 97 tệp (đề: ≥15)", 72)
    stat(d, 86, 500, 520, "91,76%", "lines, 635/692 (đề: ≥50%)", 72)
    table(d, 700, 270, [500, 634], [
        ["Loại test theo đề", "Đại diện"],
        ["Unit hàm và store", "Hóa đơn bậc thang (33), store Wappi (6)"],
        ["Component có tương tác", "watch-list, copilot-thread"],
        ["Bất đồng bộ, mock API", "plan/actions, dal (ca hết phiên 401)"],
    ], row_h=92, size=18)
    table(d, 700, 690, [500, 634], [
        ["Gói", "Số test"],
        ["apps/dashboard", "399"],
        ["packages/auth · apps/web · packages/ui", "38 · 21 · 10"],
    ], row_h=70, size=18)


def screens(d):
    header(d, "Một giao diện cho máy tính và điện thoại 375 px", 10,
           "Chụp từ bản production, nhà demo. Ảnh 375 px là giả lập viewport, chưa thử máy thật.",
           "Bốn màn hình: Tổng quan, Cảnh báo, Thiết bị, Wappi. Không trang nào cuộn ngang.")
    d.pic(str(IMG / "h6-hinh.png"), 240, 240, 1440, 750, alt="Bốn màn hình ở máy tính và điện thoại")


def closing(d):
    header(d, "Đóng góp, giới hạn và bản triển khai", 11,
           "Số liệu git ngày 09/12/2026 trên ba repo; commit không đo hết công sức.",
           "Mở bản triển khai và demo theo vai trò khách demo.")
    table(d, 86, 260, [520, 880, 200, 148], [
        ["Thành viên", "Module", "Commit", "%"],
        ["Nguyễn Trường Giang", "Wappi, Tổng quan, Thống kê, Thiết bị", "462", "57,9"],
        ["Lê Thị Hà", "Hóa đơn, Cài đặt, theme Keycloak", "171", "21,4"],
        ["Nguyễn Thị Quỳnh Trang", "Cảnh báo, Kế hoạch tiết kiệm", "165", "20,7"],
    ], row_h=80, size=18, center_from=2)
    card(d, 86, 640, 860, 300, "Giới hạn",
         "Chưa có trang quản trị cho admin.", "Commit thẳng main, chưa dùng pull request.",
         "Chưa thử trên điện thoại thật,", "chưa đo bằng React Profiler.")
    card(d, 974, 640, 860, 300, "Triển khai",
         "wattprint-web.vercel.app", "wattprint-dashboard.vercel.app",
         "API: api-wattprint.ript.vn", "Đăng nhập: auth-wattprint.ript.vn", size=21)


def build(out=HERE.parent / "slide-web-wattprint.pptx"):
    d = Deck()
    for slide in (cover, topic, architecture, code, state, render, auth,
                  performance, testing, screens, closing):
        slide(d)
    d.save(out)
    return out


if __name__ == "__main__":
    print(build())
