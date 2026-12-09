"""Self-check for lib.py: uv run test_lib.py"""

# /// script
# requires-python = ">=3.12"
# dependencies = ["python-pptx==1.0.2"]
# ///
import io

from pptx import Presentation
from pptx.oxml.ns import qn

from lib import Deck, P, R

d = Deck()
d.slide()
# pasted text carries soft breaks (\x0b), newlines and stray control characters
d.text(0, 0, 100, 100, P(R("a\x0bb\r\nc\x00\x1f", 20)))
d.chart(0, 0, 200, 200, "chart1.xml", ["x"], {"s": [1]})
d.shape(0, 0, 10, 10)

buf = io.BytesIO()
d.save(buf)
slide = Presentation(buf).slides[0]
assert slide.shapes[0].text_frame.text == "a\x0bb\x0bc"  # python-pptx reads <a:br/> as \v
ids = [el.get("id") for el in slide.shapes._spTree.iter(qn("p:cNvPr"))]
assert len(ids) == len(set(ids)), ids
chart = slide.shapes[1].chart
links = [r for r in chart.part.rels.values() if r.reltype.endswith("/package")]
assert len(links) == 1, f"{len(links)} embedded workbooks"
print("ok")
