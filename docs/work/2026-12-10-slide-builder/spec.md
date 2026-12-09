# Slide builder (lane M)
Goal: Python code in docs/course/web/slides that rebuilds the contest deck "AI26C0062 - WattPrint - Final.pptx" (original generator lost) so it renders identically, and is hand-editable and reusable for a course deck.
Requirements:
- `uv run final.py` writes final.pptx with the same 11 slides, text, notes, links, tables, native charts.
- lib.py is the reusable drawing API; text passed to it may be any string.
- `uv run verify.py original built` fails on slide count, text or >0.5 % pixel difference.
- final.py was machine-generated once from the original; review lib.py and verify.py, final.py only by sampling.
Out of scope: PowerPoint shape names, connector bindings.
