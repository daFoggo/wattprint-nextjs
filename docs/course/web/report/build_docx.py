"""Dựng báo cáo từ ch01..ch08 bằng mẫu PTIT. Chạy uv run build_docx.py trên Windows có Word."""

# /// script
# requires-python = ">=3.12"
# dependencies = ["markdown-it-py==4.0.0", "python-docx==1.2.0", "pywin32>=308"]
# ///

import os
import re
from pathlib import Path
from tempfile import TemporaryDirectory

import win32com.client
from docx import Document
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt
from docx.text.paragraph import Paragraph
from markdown_it import MarkdownIt
from markdown_it.tree import SyntaxTreeNode

HERE = Path(__file__).resolve().parent
TEMPLATE = HERE.parent / "template" / "bao-cao-ptit.docx"
OUTPUT = HERE / "bao-cao-web-wattprint.docx"

COVER = {
    "MÔN: [TÊN MÔN HỌC]": "MÔN: LẬP TRÌNH WEB NÂNG CAO",
    "ĐỀ TÀI: [TÊN ĐỀ TÀI]": (
        "ĐỀ TÀI: WattPrint - Hệ thống theo dõi tiêu thụ thiết bị và "
        "Trợ lý năng lượng cá nhân hóa cho gia đình"
    ),
    "[Học hàm, họ tên giảng viên]": "ThS. Ngô Văn Nhận",
    "[Mã lớp học phần]": "RIPT1411-20261-02 (Nhóm 05)",
}
ABSTRACT = (
    "WattPrint theo dõi điện năng theo thiết bị và hỗ trợ hộ gia đình tiết kiệm điện. "
    "Báo cáo trình bày dashboard Next.js, xác thực Keycloak, phân quyền trong nhà và API FastAPI. "
    "Ứng dụng Android chạy trên cùng API và nhận thông báo đẩy qua FCM.",
    "Bộ kiểm thử web có 623 test và độ phủ logic chính 91,50%. "
    "Với 240 tin nhắn mô phỏng, thời gian mở hội thoại Wappi giảm từ 3 916 ms xuống 550 ms "
    "khi nhóm chỉ dựng các hàng gần vùng đang xem.",
)
REFERENCES = (
    "Next.js, Authentication. https://nextjs.org/docs/app/guides/authentication",
    "Zustand, Setup with Next.js. https://zustand.docs.pmnd.rs/guides/nextjs",
    "React, Passing Data Deeply with Context. https://react.dev/learn/passing-data-deeply-with-context",
    "Next.js, Preserving UI state. https://nextjs.org/docs/app/guides/preserving-ui-state",
    "React, Reusing Logic with Custom Hooks. https://react.dev/learn/reusing-logic-with-custom-hooks",
    "Next.js, Rendering philosophy. https://nextjs.org/docs/app/guides/rendering-philosophy",
    "Next.js, Incremental static regeneration with Cache Components. "
    "https://nextjs.org/docs/app/guides/incremental-static-regeneration-cache-components",
    "Next.js, loading.js. https://nextjs.org/docs/app/api-reference/file-conventions/loading",
    "Next.js, sitemap.xml. https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap",
    "TanStack, Virtual: Introduction. https://tanstack.com/virtual/latest/docs/introduction",
    "React, useMemo. https://react.dev/reference/react/useMemo",
    "Next.js, Lazy Loading. https://nextjs.org/docs/app/guides/lazy-loading",
    "Vitest, Coverage. https://vitest.dev/guide/coverage.html",
    "Testing Library, React Testing Library intro. https://testing-library.com/docs/react-testing-library/intro/",
    "TypeScript, TSConfig strict. https://www.typescriptlang.org/tsconfig#strict",
    "TypeScript Handbook, Generics. https://www.typescriptlang.org/docs/handbook/2/generics.html",
    "TypeScript Handbook, Narrowing. https://www.typescriptlang.org/docs/handbook/2/narrowing.html",
    "TypeScript Handbook, Utility Types. https://www.typescriptlang.org/docs/handbook/utility-types.html",
    "Zod. https://zod.dev/",
)
FIG_WIDTHS = {"h2-1-kien-truc.png": 10, "h2-3-er.png": 10, "h5-lighthouse.png": 10, "h6-hinh.png": 12.5}
TABLE_WIDTHS = {
    "Điều kiện": (6.32, 9.58),
    "Vai trò": (4.47, 11.43),
    "#": (1, 3, 1.8, 2, 8.1),
    "Tệp": (3.94, 5.53, 6.43),
    "Quyền": (6.11, 2.45, 2.45, 2.45, 2.44),
    "Lớp": (1.55, 3.88, 5.73, 4.74),
    "State": (3.12, 3.3, 4.52, 4.96),
    "Hook": (4.93, 4.56, 4.33, 2.08),
    "Kỹ thuật": (3.5, 7.5, 4.9),
    "Trung vị của 3 lần": (4.38, 2.36, 2.26, 2.41, 4.49),
    "Thành viên (MSV)": (4.21, 3.86, 7.83),
    "Thành viên": (2.76, 2.14, 2.14, 2.14, 2.14, 2.44, 2.14),
}
PARSER = MarkdownIt("commonmark").enable("table")


def field(paragraph, instruction):
    element = OxmlElement("w:fldSimple")
    element.set(qn("w:instr"), instruction)
    paragraph._p.append(element)


def fill_template():
    doc = Document(TEMPLATE)
    body = doc.element.body
    dividers = [p._p for p in doc.paragraphs if p._p.xpath("./w:pPr/w:sectPr")]
    cover_end, front_end = dividers
    cover_end_at = body.index(cover_end)
    for element in list(body)[cover_end_at + 1 : -1]:
        if element is not front_end:
            body.remove(element)

    for element in body.xpath(".//w:p"):
        para = Paragraph(element, doc)
        if para.text in COVER:
            runs = [run for run in para.runs if run.text]
            existing = para.text
            label, _, _ = existing.partition(" [")
            if len(runs) > 1 and runs[0].text.strip() == label.strip():
                runs[1].text = COVER[existing][len(runs[0].text) :]
                for run in runs[2:]:
                    run.text = ""
            else:
                runs[0].text = COVER[existing]
                for run in runs[1:]:
                    run.text = ""
        for run in para.runs:
            if run.style.name == "Điền vào":
                run.style = None
            run.font.highlight_color = None

    for name in ("Chú thích bảng", "Chú thích hình"):
        if name not in doc.styles:
            doc.styles.add_style(name, WD_STYLE_TYPE.PARAGRAPH).base_style = doc.styles["Caption"]
    doc.styles["Chú thích bảng"].paragraph_format.keep_with_next = True
    doc.styles["Chú thích hình"].paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER

    def front_paragraph(text="", style=None):
        para = doc.add_paragraph(text, style)
        front_end.addprevious(para._p)
        return para

    front_paragraph("Tóm tắt", "Front Heading")
    for text in ABSTRACT:
        front_paragraph(text)
    front_paragraph("Mục lục", "TOC Heading")
    field(front_paragraph(), r'TOC \o "1-3" \h \z \u')
    for label, category in (("hình", "Figure"), ("bảng", "Table")):
        front_paragraph(f"Danh mục {label}", "Front Heading")
        field(front_paragraph(), rf'TOC \h \z \c "{category}"')
    return doc


def add_caption(doc, text, category):
    label, _, separator = re.match(r"^(Hình|Bảng) (\d+\.\d+)(\.? )", text).groups()
    caption = doc.add_paragraph(style=f"Chú thích {label.lower()}")
    caption.add_run(f"{label} ")
    field(caption, r"STYLEREF 1 \s")
    caption.add_run(".")
    field(caption, rf"SEQ {category} \s 1")
    caption.add_run(separator + re.sub(r"^(Hình|Bảng) \d+\.\d+\.? ", "", text))


def add_inline(paragraph, nodes, bold=False, italic=False):
    for node in nodes:
        if node.type in {"text", "code_inline"}:
            run = paragraph.add_run(node.content)
            run.bold = bold or None
            run.italic = italic or None
            if node.type == "code_inline":
                run.font.name = "Consolas"
                run.font.size = Pt(10)
        elif node.type in {"softbreak", "hardbreak"}:
            paragraph.add_run(" ")
        elif node.type in {"strong", "em", "link", "inline"}:
            add_inline(paragraph, node.children, bold or node.type == "strong", italic or node.type == "em")
        else:
            raise ValueError(f"Inline Markdown không hỗ trợ: {node.type}")


def add_markdown_table(doc, node):
    rows = [row.children for group in node.children for row in group.children]
    header = rows[0][0].children[0].content
    column_count = len(rows[0])
    if header == "Trang":
        widths = (4.97, 2.87, 8.06) if column_count == 3 else (3.2, 1.7, 1.7, 1.7, 1.5, 2, 2.5, 1.6)
    elif header == "Kỹ thuật" and rows[0][1].children[0].content == "Cài đặt":
        widths = (2.84, 7.57, 5.49)
    else:
        widths = TABLE_WIDTHS.get(header, (15.9 / column_count,) * column_count)

    table = doc.add_table(rows=len(rows), cols=column_count)
    table.style = "Bảng báo cáo"
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    for column, width in zip(table.columns, widths, strict=True):
        column.width = Cm(width)
    for index, (row, contents) in enumerate(zip(table.rows, rows, strict=True)):
        properties = row._tr.get_or_add_trPr()
        properties.append(OxmlElement("w:cantSplit"))
        if index == 0:
            properties.append(OxmlElement("w:tblHeader"))
        for cell, markdown, width in zip(row.cells, contents, widths, strict=True):
            cell.width = Cm(width)
            para = cell.paragraphs[0]
            para.style = "Bảng tiêu đề cột" if index == 0 else "Bảng nội dung"
            add_inline(para, markdown.children)
            if index == 0:
                para.paragraph_format.keep_with_next = True


def add_chapter(doc, path):
    nodes = SyntaxTreeNode(PARSER.parse(path.read_text(encoding="utf-8"))).children
    for index, node in enumerate(nodes):
        if node.type == "heading":
            level = int(node.tag[1])
            text = re.sub(r"^(?:Chương )?\d+(?:\.\d+)*\.?\s+", "", node.children[0].content)
            heading = doc.add_heading(text.upper() if level == 1 else text, level)
            if level == 1:
                heading.paragraph_format.page_break_before = False
                heading.paragraph_format.space_before = Pt(18)
        elif node.type == "table":
            if index + 1 < len(nodes) and re.match(r"Bảng \d+\.\d+", nodes[index + 1].children[0].content):
                caption = nodes[index + 1].children[0].content.replace("`", "")
                add_caption(doc, caption, "Table")
            add_markdown_table(doc, node)
        elif node.type == "paragraph":
            inline = node.children[0]
            if index and nodes[index - 1].type == "table" and re.match(r"Bảng \d+\.\d+", inline.content):
                continue
            if len(inline.children) == 1 and inline.children[0].type == "image":
                image = inline.children[0]
                source = HERE / image.attrGet("src")
                para = doc.add_paragraph(style="Hình")
                para.paragraph_format.keep_with_next = True
                picture = para.add_run().add_picture(str(source), width=Cm(FIG_WIDTHS[source.name]))
                picture._inline.docPr.set("descr", image.content)
                add_caption(doc, image.content, "Figure")
            else:
                add_inline(doc.add_paragraph(), node.children)
        elif node.type in {"bullet_list", "ordered_list"}:
            style = "List Bullet" if node.type == "bullet_list" else "List Number"
            for item in node.children:
                for para in item.children:
                    add_inline(doc.add_paragraph(style=style), para.children)
        elif node.type == "fence":
            for line in node.content.splitlines():
                doc.add_paragraph(line, "Mã nguồn")
        elif node.type == "blockquote":
            for para in node.children:
                add_inline(doc.add_paragraph(style="Ghi chú"), para.children)
        elif node.type != "hr":
            raise ValueError(f"Markdown không hỗ trợ trong {path.name}: {node.type}")


def update_in_word(path):
    word = win32com.client.DispatchEx("Word.Application")
    word.DisplayAlerts = 0
    try:
        doc = word.Documents.Open(str(path), AddToRecentFiles=False)
        try:
            doc.Fields.Update()
            assert doc.TablesOfContents.Count == 1 and doc.TablesOfFigures.Count == 2
            doc.TablesOfContents(1).Update()
            for figures in doc.TablesOfFigures:
                figures.Update()
            doc.Repaginate()
            doc.TablesOfContents(1).UpdatePageNumbers()
            for figures in doc.TablesOfFigures:
                figures.UpdatePageNumbers()
            doc.Save()
        finally:
            doc.Close(False)
    finally:
        word.Quit()


def main():
    doc = fill_template()
    chapters = sorted(HERE.glob("ch[0-9][0-9]-*.md"))
    assert len(chapters) == 8, chapters
    for chapter in chapters:
        add_chapter(doc, chapter)
    heading = doc.add_paragraph("TÀI LIỆU THAM KHẢO", "Heading Unnumbered")
    heading.paragraph_format.page_break_before = True
    for source in REFERENCES:
        doc.add_paragraph(f"{source} (truy cập 09/12/2026).", "Tài liệu tham khảo")

    with TemporaryDirectory(dir=HERE) as temporary:
        path = Path(temporary) / OUTPUT.name
        doc.save(path)
        update_in_word(path)
        os.replace(path, OUTPUT)
    print(OUTPUT)


if __name__ == "__main__":
    main()
