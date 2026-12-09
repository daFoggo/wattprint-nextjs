"""WattPrint slide design system: tokens and components on top of lib.py.

Canvas 1920x1080 px, 1 pt = 2 px. Margin 96, 12 columns, gutter 24, sizes on an 8 px grid (diagrams 4 px).
One ink: emerald marks the subject of the slide, tints carry context, hairlines carry structure.
Spec: wattprint-nextjs/docs/work/2026-12-10-slide-design-system/spec.md
"""

from pathlib import Path

from PIL import Image

from lib import Deck, P, R

# --- colour roles (wattprint-expo/docs/design-system/tokens.css, light theme)
INK, INK2, MUTED, RULE = "0E2019", "3A4641", "656C68", "E0E3E1"
PAPER, PAPER2 = "FFFFFF", "F4F4F4"
BRAND, BRAND_T, BRAND_D = "0A9B54", "067A46", "0A502F"
TINT, TINT2, TINT3 = "E2F7E8", "F1FCF4", "B8E4C4"
BLUE, BLUE_T = "658ED0", "EBF3FF"
WARN, WARN_T = "965800", "FFF5E7"
ERR, ERR_T = "C8281E", "FFE8E4"

# --- type roles
SANS, MED, SEMI = "Geist", "Geist Medium", "Geist SemiBold"
MONO, MONO_M = "Geist Mono", "Geist Mono Medium"
SERIF = "Geist Serif"

W, H, M = 1920, 1080, 96
RIGHT = W - M  # 1824
LOGOS = Path(__file__).parent / "assets"


def mono(text, size=13, color=MUTED, spacing=1.5, font=MONO_M):
    """Mono caps label: eyebrows, codes, arrow labels."""
    return R(text.upper(), max(size, 13), color, font=font, spacing=spacing)  # 13 pt is the floor on a 20-inch slide


COURSE = "Lập trình Web nâng cao · RIPT1411-20261-02 · Nhóm 05"  # the deck script sets its own


def logos(d, x=1726):
    d.pic("logo-ptit.png", x, 56, 35, 45.78, alt="PTIT")
    d.pic("logo-ript.png", x + 52, 56, 46, 46, alt="RIPT")


def frame(d, eyebrow, title, source="", notes="", bg=PAPER):
    """Content slide: mono eyebrow, title on a full-width hairline, footer with course and page."""
    d.slide(notes=notes, bg=bg)
    d.text(M, 64, 1400, 28, P(mono(eyebrow, 13, BRAND_T)), inset=False)
    d.text(M, 96, 1560, 100, P(R(title, 40, INK, font=SEMI, spacing=-1), line=48), inset=False)
    logos(d)
    footer(d, source)


def footer(d, source="", color=MUTED):
    """Source line, course and page number; the page is the slide's position in the deck."""
    page = len(d.prs.slides._sldIdLst)
    if source:
        d.text(M, 984, 1500, 24, P(R(source, 14, color)), inset=False)
    d.text(M, 1020, 1400, 24, P(mono(COURSE, 11, color)), inset=False)
    d.text(RIGHT - 200, 1020, 200, 24, P(mono(f"{page:02d}", 11, color), align="r"), inset=False)


def disc(d, cx, cy, n, fill=BRAND, ink=PAPER, r=24):
    """Route disc: a number on a circle, only where the order is real."""
    d.shape(cx - r, cy - r, 2 * r, 2 * r, fill=fill, line=None if fill != PAPER else (INK, 1.5), geom="ellipse")
    # the label sits in its own box: an ellipse's inscribed text area is too narrow for two mono digits
    label = n if isinstance(n, str) else f"{n:02d}"
    d.text(cx - r - 24, cy - r, 2 * r + 48, 2 * r, P(R(label, r * 0.55, ink, font=MONO_M), align="ctr"),
           anchor="ctr", inset=False)


def bar(d, x, y, w, h, fill=BRAND):
    """Chart bar drawn as a shape; y is the baseline, so the bar grows upwards."""
    d.shape(x, y - h, w, h, fill=fill)


def radius(w, h, r=8):
    return [("adj", round(r / min(w, h) * 100000))]


def card(d, x, y, w, h, fill=PAPER, line=RULE, r=8, width=1.5, dash=None):
    d.shape(x, y, w, h, fill=fill, line=(line, width, dash) if dash else (line, width) if line else None,
            geom="roundRect", adj=radius(w, h, r))


def chain(d, y, items, h=136, gap=56):
    """Steps joined by arrows across the content width: mono head and one short sentence per box."""
    w = (RIGHT - M - gap * (len(items) - 1)) / len(items)
    for i, (head, body) in enumerate(items):
        x = M + i * (w + gap)
        card(d, x, y, w, h, fill=PAPER2, line=None)
        d.text(x + 24, y + 20, w - 48, 24, P(mono(head, 11, BRAND_T)), inset=False)
        d.text(x + 24, y + 52, w - 48, h - 60, P(R(body, 17, INK), line=24), inset=False)
        if i:
            d.text(x - gap, y + h / 2 - 20, gap, 40, P(R("→", 24, MUTED), align="ctr"), inset=False)


def focus_edge(d, x, y, h, color=BRAND):
    """The one module per slide that is read first gets a solid edge on its left."""
    d.shape(x, y, 6, h, fill=color)


def stat(d, x, y, w, value, label, unit="", size=60, color=BRAND_T, before=""):
    """Big mono figure, optional unit in sans, label underneath; `before` shows the old value."""
    runs = [R(value, size, color, font=MONO_M, spacing=-size / 30)]
    if unit:
        runs.append(R(" " + unit, size * 0.4, MUTED, font=MED))
    d.text(x, y, w, size * 2.4, P(*runs, line=size * 1.1), inset=False, anchor="b")
    top = y + size * 2.4 + 8
    if before:
        d.text(x, top, w, 28, P(R("từ ", 14, MUTED), R(before, 14, MUTED, font=MONO)), inset=False)
        top += 32
    d.text(x, top, w, 60, P(R(label, 18, INK2), line=26), inset=False)


def pill(d, x, y, text, color=BRAND_T, fill=TINT, size=11):
    w = len(text) * max(size, 13) * 1.25 + 28
    d.shape(x, y, w, 28, fill=fill, geom="roundRect", adj=[("adj", 50000)], anchor="ctr",
            paras=[P(mono(text, size, color, 1), align="ctr")], inset=False)
    return w


def ledger(d, x, y, widths, head, rows, row_h=64, hi=None, size=16, mono_cols=(), align=None):
    """Hairline table: mono caps head, rows on hairline seams, row `hi` tinted."""
    total = sum(widths)
    align = align or ["l"] * len(widths)
    cx = [x + sum(widths[:i]) for i in range(len(widths))]
    for i, t in enumerate(head):
        d.text(cx[i] + 16, y, widths[i] - 32, 28, P(mono(t, 11), align=align[i]), inset=False)
    y += 36
    d.shape(x, y, total, 2, fill=INK)
    for r, row in enumerate(rows):
        top = y + 2 + r * row_h
        if r == hi:
            d.shape(x, top, total, row_h, fill=TINT2)
        for i, t in enumerate(row):
            font = MONO if i in mono_cols else (SEMI if i == 0 else SANS)
            d.text(cx[i] + 16, top, widths[i] - 32, row_h, P(R(t, size, INK if i == 0 else INK2, font=font),
                   align=align[i], line=size * 1.4), inset=False, anchor="ctr")
        d.shape(x, top + row_h - 1, total, 1, fill=RULE)
    return y + 2 + len(rows) * row_h


def rail(d, x, y, w, items, gap=24):
    """Note rail beside a figure: mono head over one or two plain sentences; spacing, not rules, separates notes."""
    for head, body in items:
        d.text(x, y + 16, w, 24, P(mono(head, 11, BRAND_T)), inset=False)
        lines = max(1, round(len(body) * 17 * 1.05 / w + 0.5))
        h = lines * 26
        d.text(x, y + 48, w, h, P(R(body, 17, INK2), line=26), inset=False)
        y += 48 + h + gap
    return y


# --- diagram parts (native shapes, diagram-design rules: orthogonal edges, caps labels <= 14 chars)
NODE = {
    "focal": (BRAND, None, PAPER, TINT),
    "service": (PAPER, (INK, 1.5), INK, MUTED),
    "store": (PAPER2, (MUTED, 1.5), INK, MUTED),
    "external": (PAPER, (MUTED, 1.5, "dash"), INK2, MUTED),
    "muted": (PAPER2, None, MUTED, MUTED),
}


def node(d, x, y, w, h, name, sub="", kind="service", size=17, logo=None):
    """logo: a slug from logos.py; the mark sits left and the text aligns left beside it."""
    fill, line, ink, sub_ink = NODE[kind]
    d.shape(x, y, w, h, fill=fill, line=line, geom="roundRect", adj=radius(w, h, 8))
    al = "l" if logo else "ctr"
    paras = [P(R(name, size, ink, font=SEMI), align=al)]
    if sub:
        paras.append(P(mono(sub, 10, sub_ink, 1), align=al, line=18))
    if logo:
        tech(d, logo + ("-w" if kind == "focal" else ""), x + 20, y + h / 2 - 16, 32)
        d.text(x + 64, y, w - 68, h, *paras, inset=False, anchor="ctr")
    else:
        d.text(x + 8, y, w - 16, h, *paras, inset=False, anchor="ctr")


def tech(d, slug, x, y, size):
    """Tech-stack mark from assets/tech (logos.py renders them)."""
    d.pic(f"tech/{slug}.png", x, y, size, size, alt=slug)


def edge(d, pts, color=MUTED, width=1.5, arrow=True, dash=None, label=None, label_at=0):
    """Orthogonal polyline through pts; arrowhead on the last segment; label on segment label_at."""
    segs = list(zip(pts, pts[1:]))
    for i, ((x1, y1), (x2, y2)) in enumerate(segs):
        flip = ("h" if x2 < x1 else "") + ("v" if y2 < y1 else "")
        d.connector(min(x1, x2), min(y1, y2), abs(x2 - x1), abs(y2 - y1), color, width, flip=flip,
                    tail="triangle" if arrow and i == len(segs) - 1 else None, dash=dash)
    if label:
        (x1, y1), (x2, y2) = segs[label_at]
        tag(d, (x1 + x2) / 2, (y1 + y2) / 2, label)


def tag(d, cx, cy, text, color=MUTED, bg=PAPER):
    """Arrow label on a paper mask so the line does not run through it."""
    w = len(text) * 13 * 1.2 + 16
    d.shape(cx - w / 2, cy - 12, w, 24, fill=bg, anchor="ctr",
            paras=[P(mono(text, 10, color, 1), align="ctr")], inset=False)


def boundary(d, x, y, w, h, label, logo=None):
    d.shape(x, y, w, h, line=(MUTED, 1.25, "dash"), geom="roundRect", adj=radius(w, h, 8))
    if logo:
        tech(d, logo, x + 16, y + 13, 22)
    d.text(x + (48 if logo else 16), y + 12, w - 64, 24, P(mono(label, 10, MUTED)), inset=False)


# --- product imagery
def size_of(path):
    with Image.open(path) as im:
        return im.size


def framed(path, kind):
    """The device-frame render of a screenshot, kept in frames/ beside it (frames.py writes them)."""
    stem = Path(path).stem[3:].removesuffix("-375").removesuffix("-desktop")
    return Path(path).parent / "frames" / f"{kind}-{stem}.png"


def phone(d, path, x, y, w, alt=""):
    """Screenshot in an iPhone frame; returns the frame height."""
    f = framed(path, "phone")
    iw, ih = size_of(f)
    h = w * ih / iw
    d.pic(str(f), x, y, w, h, alt=alt)
    return h


def browser(d, path, x, y, w, alt="", crop_h=None):
    """Screenshot in a browser window; crop_h caps the height (the window shrinks, it is never cut)."""
    f = framed(path, "browser")
    iw, ih = size_of(f)
    h = w * ih / iw
    if crop_h and h > crop_h + 40:
        w, h = w * (crop_h + 40) / h, crop_h + 40
    d.pic(str(f), x, y, w, h, alt=alt)
    return h

def callout(d, tx, ty, text, dx, dy, side="l"):
    """Mono label at (tx, ty) joined to (dx, dy) by a short emerald leader ending in a dot."""
    tw = len(text) * 11 * 1.25 + 4
    lx = tx + tw + 8 if side == "l" else tx - 8
    d.text(tx if side == "l" else tx - tw, ty - 12, tw, 24,
           P(mono(text, 11, BRAND_T, 1), align="l" if side == "l" else "r"), inset=False)
    edge(d, [(lx, ty), (dx, ty), (dx, dy)] if dy != ty else [(lx, ty), (dx, dy)], BRAND, 1.25, arrow=False)
    d.shape(dx - 6, dy - 6, 12, 12, fill=BRAND, line=(PAPER, 2), geom="ellipse")


def code(d, x, y, w, lines, size=15, title=""):
    """Terminal block on solid ink: mono lines, a leading '$' or '#' sets the colour."""
    lh = size * 2 * 1.5
    h = len(lines) * lh + 64 + (32 if title else 0)
    card(d, x, y, w, h, fill=INK, line=None)
    top = y + 32
    if title:
        d.text(x + 32, y + 20, w - 64, 24, P(mono(title, 10, TINT3)), inset=False)
        top += 32
    for i, ln in enumerate(lines):
        color = TINT3 if ln.startswith("#") else PAPER if ln.startswith("$") else "9FB7AA"
        d.text(x + 32, top + i * lh, w - 64, lh, P(R(ln, size, color, font=MONO)), inset=False)
    return h
