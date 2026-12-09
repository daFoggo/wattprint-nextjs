"""Drawing helpers for the WattPrint decks. Units: px on a 1920x1080 canvas, font sizes in pt.

Every helper appends one element to the current slide, so call order is z-order.
"""

import copy
import re
from pathlib import Path
from xml.sax.saxutils import escape, quoteattr

from pptx import Presentation
from pptx.chart.data import CategoryChartData
from pptx.dml.color import RGBColor
from pptx.enum.chart import XL_CHART_TYPE
from pptx.opc.constants import RELATIONSHIP_TYPE as RT
from pptx.oxml import parse_xml
from pptx.oxml.ns import nsdecls, qn

HERE = Path(__file__).parent
ASSETS = HERE / "assets"
PX = 9525  # EMU per px


def e(v):
    return round(v * PX)


class Deck:
    def __init__(self, base=ASSETS / "base.pptx"):
        self.prs = Presentation(base)
        self.s = None

    def slide(self, notes="", bg="FFFFFF"):
        self.s = self.prs.slides.add_slide(self.prs.slide_layouts[0])
        for ph in list(self.s.placeholders):
            ph._element.getparent().remove(ph._element)
        fill = self.s.background.fill
        fill.solid()
        fill.fore_color.rgb = RGBColor.from_string(bg)
        if notes:
            page = self.s.notes_slide
            if page.notes_placeholder is None:  # the pptxgenjs notes master offers none to clone
                page.shapes._spTree.append(parse_xml(
                    f'<p:sp {nsdecls("p", "a")}><p:nvSpPr><p:cNvPr id="3" name="Notes"/><p:cNvSpPr/>'
                    f'<p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr><p:spPr/>'
                    f"<p:txBody><a:bodyPr/><a:p/></p:txBody></p:sp>"))
            page.notes_text_frame.text = notes

    def save(self, path):
        self.prs.save(path)

    # --- internals
    def _id(self):
        return len(self.s.shapes._spTree)  # 2, 3, 4, ... in call order (the group is 1)

    def _add(self, xml):
        el = parse_xml(xml)
        self.s.shapes._spTree.append(el)
        return el

    def _link(self, el, url):
        if url:
            rid = self.s.part.relate_to(url, RT.HYPERLINK, is_external=True)
            el.find(".//" + qn("p:cNvPr")).append(
                parse_xml(f'<a:hlinkClick {nsdecls("a", "r")} r:id="{rid}"/>')
            )

    # --- elements
    def shape(self, x, y, w, h, fill=None, line=None, geom="rect", adj=(), paras=None,
              anchor="t", autofit="", rot=0, flip="", style=False, textbox=False, link=None, inset=True):
        """Rectangle, card or text box. line = (color, width_px); paras = [P(...)]."""
        i = self._id()
        body = ""
        if paras is not None:
            fit = f"<a:{autofit}/>" if autofit else ""
            body = (
                f'<p:txBody><a:bodyPr wrap="square" {_ZERO if inset else ""}'
                f'rtlCol="0" anchor="{anchor}">{fit}</a:bodyPr><a:lstStyle/>'
                f'{"".join(paras)}</p:txBody>'
            )
        el = self._add(
            f'<p:sp {nsdecls("p", "a", "r")}><p:nvSpPr><p:cNvPr id="{i}" name="Shape {i}"/>'
            f'<p:cNvSpPr{" txBox=\"1\"" if textbox else ""}/><p:nvPr/></p:nvSpPr>'
            f"<p:spPr>{_xfrm(x, y, w, h, rot, flip)}{_geom(geom, adj)}"
            f"{_fill(fill)}{_line(line)}</p:spPr>{_STYLE if style else ''}{body}</p:sp>"
        )
        self._link(el, link)

    def text(self, x, y, w, h, *paras, **kw):
        self.shape(x, y, w, h, paras=list(paras), **kw)

    def pic(self, name, x, y, w, h, alt="", geom="rect", adj=(), line=None, crop=None,
            link=None):
        """Picture from assets/. crop = dict of l/t/r/b in 1/1000 %."""
        i = self._id()
        _, rid = self.s.part.get_or_add_image_part(str(ASSETS / name))
        src = "".join(f' {k}="{v}"' for k, v in (crop or {}).items())
        el = self._add(
            f'<p:pic {nsdecls("p", "a", "r")}><p:nvPicPr>'
            f'<p:cNvPr id="{i}" name="Picture {i}" descr={quoteattr(alt)}/>'
            f'<p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr>'
            f'<p:blipFill><a:blip r:embed="{rid}"/>{f"<a:srcRect{src}/>" if src else ""}'
            f"<a:stretch><a:fillRect/></a:stretch></p:blipFill>"
            f"<p:spPr>{_xfrm(x, y, w, h)}{_geom(geom, adj)}"
            f"{_line(line) if line else ''}</p:spPr></p:pic>"
        )
        self._link(el, link)

    def connector(self, x, y, w, h, color, width, geom="straightConnector1", adj=(),
                  rot=0, flip="", tail=None, dash=None):
        i = self._id()
        arrow = f'<a:prstDash val="{dash}"/>' if dash else ""
        arrow += f'<a:tailEnd type="{tail}" w="med" len="med"/>' if tail else ""
        self._add(
            f'<p:cxnSp {nsdecls("p", "a")}><p:nvCxnSpPr><p:cNvPr id="{i}" name="Connector {i}"/>'
            f"<p:cNvCxnSpPr/><p:nvPr/></p:nvCxnSpPr>"
            f"<p:spPr>{_xfrm(x, y, w, h, rot, flip)}{_geom(geom, adj)}"
            f'<a:ln w="{e(width)}"><a:solidFill><a:srgbClr val="{color}"/></a:solidFill>'
            f"{arrow}</a:ln></p:spPr></p:cxnSp>"
        )

    def table(self, x, y, col_widths, rows, height, border=("CBDACE", 1)):
        """rows = [(row_height, [cell(...), ...]), ...]"""
        i = self._id()
        grid = "".join(f'<a:gridCol w="{e(c)}"/>' for c in col_widths)
        trs = "".join(
            f'<a:tr h="{e(h)}">'
            + "".join(
                f"<a:tc><a:txBody><a:bodyPr/><a:lstStyle/>{c['para']}</a:txBody>"
                f'<a:tcPr anchor="ctr">'
                + "".join(
                    f'<a:{s} w="{e(border[1])}"><a:solidFill><a:srgbClr val="{border[0]}"/>'
                    f"</a:solidFill></a:{s}>"
                    for s in ("lnL", "lnR", "lnT", "lnB")
                )
                + f"{_fill(c['fill'])}</a:tcPr></a:tc>"
                for c in cells
            )
            + "</a:tr>"
            for h, cells in rows
        )
        self._add(
            f'<p:graphicFrame {nsdecls("p", "a")}><p:nvGraphicFramePr>'
            f'<p:cNvPr id="{i}" name="Table {i}"/><p:cNvGraphicFramePr/><p:nvPr/>'
            f'</p:nvGraphicFramePr><p:xfrm><a:off x="{e(x)}" y="{e(y)}"/>'
            f'<a:ext cx="{e(sum(col_widths))}" cy="{e(height)}"/></p:xfrm>'
            f'<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table">'
            f"<a:tbl><a:tblPr/><a:tblGrid>{grid}</a:tblGrid>{trs}</a:tbl>"
            f"</a:graphicData></a:graphic></p:graphicFrame>"
        )

    def chart(self, x, y, w, h, style, categories, series, number_format="General"):
        """Native column chart. style = assets/<file>.xml holds the formatting; series = {name: values}."""
        data = CategoryChartData(number_format=number_format)
        data.categories = categories
        for name, values in series.items():
            data.add_series(name, values)
        frame = self.s.shapes.add_chart(
            XL_CHART_TYPE.COLUMN_CLUSTERED, e(x), e(y), e(w), e(h), data
        )
        space = frame.chart._chartSpace
        workbook = space.find(qn("c:externalData"))  # keep the link or a second xlsx gets embedded
        for child in list(space):
            space.remove(child)
        for child in parse_xml((ASSETS / style).read_bytes()):
            if child.tag != qn("c:externalData"):
                space.append(copy.deepcopy(child))
        space.append(workbook)
        frame.chart.replace_data(data)  # rewrites cached values and the embedded workbook


def P(*runs, align="l", line=None, end=None):
    """Paragraph. line = exact line spacing in pt, end = R(...) style of the paragraph mark."""
    spacing = f'<a:lnSpc><a:spcPts val="{round(line * 100)}"/></a:lnSpc>' if line else ""
    mark = "" if end is None else end.replace("<a:r>", "").split("<a:t>")[0].replace(
        "a:rPr", "a:endParaRPr")
    return (
        f'<a:p {nsdecls("a")}><a:pPr marL="0" indent="0" algn="{align}">{spacing}<a:buNone/>'
        f"</a:pPr>{''.join(runs)}{mark}</a:p>"
    )


def R(text, size, color=None, bold=None, font="Geist", spacing=None, kern=None):
    """Text run; newlines become line breaks. spacing = character spacing in pt."""
    attrs = f' lang="vi-VN" sz="{round(size * 100)}"'
    if bold is not None:
        attrs += f' b="{int(bold)}"'
    if spacing is not None:
        attrs += f' spc="{round(spacing * 100)}"'
    if kern is not None:
        attrs += f' kern="{kern}"'
    fill = _fill(color) if color else ""
    faces = "".join(f'<a:{t} typeface="{font}"/>' for t in ("latin", "ea", "cs"))
    props = f"<a:rPr{attrs}>{fill}{faces}</a:rPr>"
    lines = re.split(r"\r\n|[\r\n\x0b]", _NOT_XML.sub("", text))
    return f"<a:br>{props}</a:br>".join(
        f"<a:r>{props}<a:t>{escape(line)}</a:t></a:r>" for line in lines
    )


def cell(para, fill=None):
    return {"para": para.replace(f' {nsdecls("a")}', ""), "fill": fill}


# Control characters XML 1.0 cannot hold (tab, LF and CR are allowed).
_NOT_XML = re.compile(r"[^\t\n\x0b\r\x20-\ud7ff\ue000-\ufffd\U00010000-\U0010ffff]")
_ZERO = 'lIns="0" tIns="0" rIns="0" bIns="0" '


def _xfrm(x, y, w, h, rot=0, flip=""):
    r = f' rot="{rot}"' if rot else ""
    f = "".join(f' flip{c.upper()}="1"' for c in flip)
    return f'<a:xfrm{r}{f}><a:off x="{e(x)}" y="{e(y)}"/><a:ext cx="{e(w)}" cy="{e(h)}"/></a:xfrm>'


def _geom(prst, adj):
    gd = "".join(f'<a:gd name="{n}" fmla="val {v}"/>' for n, v in adj)
    return f'<a:prstGeom prst="{prst}"><a:avLst>{gd}</a:avLst></a:prstGeom>'


def _fill(color):
    return f'<a:solidFill><a:srgbClr val="{color}"/></a:solidFill>' if color else "<a:noFill/>"


def _line(line):
    """line = (color, width_px) or (color, width_px, dash) with dash a prstDash name such as 'dash'."""
    if not line:
        return "<a:ln><a:noFill/></a:ln>"
    dash = f'<a:prstDash val="{line[2]}"/>' if len(line) > 2 else ""
    return f'<a:ln w="{e(line[1])}">{_fill(line[0])}{dash}</a:ln>'


# Theme style PowerPoint attaches to shapes drawn by hand.
_STYLE = (
    '<p:style><a:lnRef idx="2"><a:schemeClr val="accent1"><a:shade val="15000"/></a:schemeClr>'
    '</a:lnRef><a:fillRef idx="1"><a:schemeClr val="accent1"/></a:fillRef><a:effectRef idx="0">'
    '<a:schemeClr val="accent1"/></a:effectRef><a:fontRef idx="minor"><a:schemeClr val="lt1"/>'
    "</a:fontRef></p:style>"
)
