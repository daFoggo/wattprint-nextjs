"""Product screenshots in device frames, rendered to transparent PNGs in frames/ beside the screenshots.

Phone: iPhone 14 Pro from devices.css (MIT, wattprint-expo/docs/design-system/vendor/devices-css).
Desktop: a plain browser window drawn in CSS, clipped so the screenshot follows the rounded corners.
Run: uv run frames.py [screenshot dir] (needs Microsoft Edge; default dir web/report/img). Rerun only when a screenshot changes.
"""
# /// script
# requires-python = ">=3.12"
# dependencies = ["pillow"]
# ///

import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
IMG = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE.parent / "web" / "report" / "img"
OUT = IMG / "frames"  # beside its screenshots, so a deck never reads another deck's frames
CSS = HERE.parents[2].parent / "wattprint-expo" / "docs" / "design-system" / "vendor" / "devices-css" / "devices.min.css"
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

PHONE = """<div class="device device-iphone-14-pro"><div class="device-frame">
<img class="device-screen" src="{src}" style="object-fit:cover;object-position:top"></div>
<div class="device-stripe"></div><div class="device-header"></div><div class="device-sensors"></div>
<div class="device-btns"></div><div class="device-power"></div></div>"""

BROWSER = """<div style="width:1440px;border-radius:20px;overflow:hidden;background:#1c1c1e;
box-shadow:0 0 0 1px #3a3a3c">
<div style="height:44px;display:flex;gap:9px;align-items:center;padding:0 18px">
<i style="width:13px;height:13px;border-radius:50%;background:#48484a"></i>
<i style="width:13px;height:13px;border-radius:50%;background:#48484a"></i>
<i style="width:13px;height:13px;border-radius:50%;background:#48484a"></i></div>
<img src="{src}" style="display:block;width:1440px"></div>"""


def render(html, out, w, h):
    page = f"""<!doctype html><link rel="stylesheet" href="{CSS.as_uri()}">
<style>html,body{{margin:0;background:transparent}} body{{padding:8px}}</style>{html}"""
    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp) / "f.html"
        src.write_text(page, encoding="utf-8")
        subprocess.run([EDGE, "--headless", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=2",
                        "--default-background-color=00000000", f"--window-size={w + 16},{h + 200}",
                        f"--screenshot={out}", f"--user-data-dir={tmp}", src.as_uri()],
                       check=True, capture_output=True, timeout=60)
    with Image.open(out) as im:  # the window is taller than the frame: trim to the opaque pixels
        im.crop(im.getbbox()).save(out)
    assert out.stat().st_size > 10_000, out


if __name__ == "__main__":
    assert CSS.exists(), CSS
    OUT.mkdir(parents=True, exist_ok=True)
    for f in IMG.glob("h6-*-375.png"):
        render(PHONE.format(src=f.as_uri()), OUT / f"phone-{f.stem[3:-4]}.png", 428, 868)
    for f in IMG.glob("h6-*-desktop.png"):
        with Image.open(f) as im:  # window height follows the screenshot: 44 px bar + the image at 1440 wide
            h = 44 + round(1440 * im.height / im.width)
        render(BROWSER.format(src=f.as_uri()), OUT / f"browser-{f.stem[3:-8]}.png", 1440, h)
    print(*sorted(p.name for p in OUT.iterdir()))
