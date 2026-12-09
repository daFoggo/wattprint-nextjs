# Review: Web defense deck

Base `cbcd87b`. R1 snapshot `fef14dd`. Budget: R1 full plus up to two scoped rounds. Used: R1 and R2.

## R1 (full, Opus): fix 1, 2, 3

| # | Finding | Fix |
|---|---|---|
| 1 Must | Slide 7 had no `notification-db` or `text2sql-db` (`wattprint-fastapi/docker-compose.yml:144,202`) | Each of the five stores sits on its owner service's row |
| 2 Must | Slide 22 showed a path that does not exist, and `home_not_found` read as "không thuộc nhà" | `PATCH /api/v1/insights/alerts/{alert_id}`; "Tài khoản chưa có nhà" |
| 3 Should | `framed()` read the shared `assets/frames`, so a plain `frames.py` run could swap old report shots into the deck | Frames now live in `frames/` beside their screenshots; both decks were regenerated and the shared folder removed |
| Minor | Eyebrow number one lower than the page number | Eyebrows match page numbers |
| Minor | Presenter note on slide 16 | Moved to the speaker notes, with the localhost fallback |
| Minor | `shot.mjs` defaulted to a relative out dir | The out dir is required |
| Minor | `~$` Word lock file tracked | Untracked; `~$*` in `.gitignore` |
| Minor | 375 px tong-quan shot sits under the Dynamic Island | Not fixed: it needs a reshoot with the stack running |

## R2 (scoped, Sonnet): ship

All three findings are addressed. Minors: the slides README still named `assets/frames` (fixed, `logos.py` added there too). The stray `slide-web-wattprint - Copy.pptx` was left for the owner to decide.

## After the loop (user requests)

- The "Vì sao FastAPI" note was removed from slide 7, and the code-path source lines were removed from every slide.
- Tech logos (Simple Icons, CC0, pinned 16.40.0) were added through `logos.py`, `ds.tech`, and `node`/`boundary(logo=)`. They are on slides 7 and 26.
- Slide 4 now covers NILM research on the new-home problem, with figures from the `nilm-self-discovery` and `nilm-limit` dev reports (5 dev homes, not validation). Later page references moved up by one. The deck has 26 slides.

## Sau R2

Sửa theo góp ý của người dùng, không qua vòng review: khối QR ở slide demo, phân công có phần tài liệu và quản lý, slide cảm ơn có QR và link repo, năm slide dự phòng nghiệp vụ (35 đến 39). Kiểm bằng render toàn deck. Số test sửa thành 480 (99 tệp) theo lần chạy `pnpm -r test` ngày 2026-12-10.
