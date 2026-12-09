"""Tech-stack logos for the decks: Simple Icons (CC0) SVGs in brand colour (and white, -w), rendered to PNG in assets/tech/.

Run: uv run logos.py (needs Microsoft Edge and network). Rerun only to add a logo: list its slug in SLUGS.
"""
# /// script
# requires-python = ">=3.12"
# dependencies = ["pillow"]
# ///

import json
import subprocess
import tempfile
import urllib.request
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
OUT = HERE / "assets" / "tech"
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
CDN = "https://cdn.jsdelivr.net/npm/simple-icons@16.40.0"  # pinned: a logo never changes under a built deck
SLUGS = ["nextdotjs", "fastapi", "envoyproxy", "keycloak", "postgresql", "timescale", "qdrant", "vercel", "react",
         "typescript", "docker", "vitest", "pytest", "githubactions", "python", "zod", "nginx", "turborepo", "pnpm",
         "sqlalchemy", "rabbitmq", "openrouter", "eslint", "tailwindcss", "pytorch", "langchain", "uv", "shadcnui",
         "pydantic"]
# brand colours too light to read on white paper: use the brand's dark variant instead
DARKER = {"react": "087EA4", "zod": "3068B7", "timescale": "141E35"}


def get(url):
    with urllib.request.urlopen(url, timeout=30) as r:
        return r.read().decode()


def render(svg, out):
    page = f"<!doctype html><style>html,body{{margin:0;background:transparent}}svg{{width:128px;height:128px}}</style>{svg}"
    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp) / "l.html"
        src.write_text(page, encoding="utf-8")
        subprocess.run([EDGE, "--headless", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=2",
                        "--default-background-color=00000000", "--window-size=128,128", f"--screenshot={out}",
                        f"--user-data-dir={tmp}", src.as_uri()], check=True, capture_output=True, timeout=60)
    with Image.open(out) as im:
        assert im.getbbox(), f"{out} rendered empty"


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    hexes = {i["slug"]: i["hex"] for i in json.loads(get(f"{CDN}/data/simple-icons.json"))}
    for slug in SLUGS:
        svg = get(f"{CDN}/icons/{slug}.svg").replace("<svg ", f'<svg fill="#{DARKER.get(slug, hexes[slug])}" ', 1)
        (OUT / f"{slug}.svg").write_text(svg, encoding="utf-8")
        render(svg, OUT / f"{slug}.png")
        render(svg.replace(f'fill="#{DARKER.get(slug, hexes[slug])}"', 'fill="#FFFFFF"', 1), OUT / f"{slug}-w.png")  # on brand fills
    print(len(SLUGS), "logos in", OUT)
