"""Render two decks with PowerPoint and report the pixel difference per slide (Windows only).

uv run verify.py <original.pptx> <built.pptx> [--out DIR]
Exit code 1 if the slide count, slide text or more than 0.5 % of any slide's pixels differ.
"""

# /// script
# requires-python = ">=3.12"
# dependencies = ["python-pptx==1.0.2", "pillow"]
# ///
import argparse
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageChops
from pptx import Presentation

EXPORT = """
$app = New-Object -ComObject PowerPoint.Application
$deck = $app.Presentations.Open('{src}', -1, 0, 0)
$i = 0
foreach ($s in $deck.Slides) {{ $i++; $s.Export((Join-Path '{out}' "$i.png"), 'PNG', 1920, 1080) }}
$deck.Close()
if ($app.Presentations.Count -eq 0) {{ $app.Quit() }}
"""


def render(src, out):
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob("*.png"):
        old.unlink()
    quoted = {k: str(v.resolve()).replace("'", "''") for k, v in {"src": src, "out": out}.items()}
    script = EXPORT.format(**quoted)
    subprocess.run(["powershell", "-NoProfile", "-Command", script], check=True)


def text(path):
    out = []
    for slide in Presentation(path).slides:
        found = [t.text or "" for t in slide.shapes._spTree.iter() if t.tag.endswith("}t")]
        notes = slide.notes_slide.notes_text_frame.text if slide.has_notes_slide else ""
        out.append((found, notes))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("original", type=Path)
    ap.add_argument("built", type=Path)
    ap.add_argument("--out", type=Path, default=Path(tempfile.gettempdir()) / "deck-verify")
    args = ap.parse_args()

    a, b = args.out / "original", args.out / "built"
    render(args.original, a)
    render(args.built, b)
    ta, tb = text(args.original), text(args.built)
    bad = len(ta) != len(tb)
    print(f"slides: {len(ta)} vs {len(tb)}")
    for i, (x, y) in enumerate(zip(ta, tb), 1):
        diff = ImageChops.difference(
            Image.open(a / f"{i}.png").convert("RGB"), Image.open(b / f"{i}.png").convert("RGB")
        ).convert("L").point(lambda v: 255 if v > 24 else 0)
        pct = 100 * diff.histogram()[255] / (diff.width * diff.height)
        same = x == y
        bad |= pct > 0.5 or not same
        print(f"slide {i:2}: {pct:6.3f} % pixels differ, text+notes {'same' if same else 'DIFFER'}"
              + (f", box {diff.getbbox()}" if diff.getbbox() else ""))
        if diff.getbbox():
            diff.save(args.out / f"diff-{i}.png")
    print(f"renders in {args.out}")
    sys.exit(bad)


if __name__ == "__main__":
    main()
