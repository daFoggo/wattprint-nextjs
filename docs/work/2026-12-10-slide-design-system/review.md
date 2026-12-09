# Review

Base: `c071690`. R1 snapshot: `2e2f73dc81e5a87a576529462da50fafb133be50`. Budget: R1 full + up to 2 scoped.

## R1 (full, opus): must 1, should 3, minor 4

| # | Finding | Outcome |
|---|---|---|
| 1 | Catalog slides present wrong figures as real | Fixed: 5 services, `/insights/alerts?limit=5&offset=5`, errors `{detail, code}`, coverage gate 60 % (`vitest.config.ts`), "Review" gate replaced by "Build", screenshots credited to REFIT House 2, settings use `refresh()`. Also found: page size is 5 since `7da89c0`, not 20; fixed in `catalog.py` and `web.py` |
| 2 | Doc deletions in `docs/course/web/` are outside this spec | Ruling below |
| 3 | Deployment slide draws 19 nodes, breaks the 9-node rule | Fixed: grouped into 7 nodes |
| 4 | `embed-fonts.ps1` quits a PowerPoint the user has open | Fixed: quits only when no presentation is open, same guard as `verify.py` |
| 5 | `lib.py` needs Python 3.12 | Fixed: `requires-python = ">=3.12"` in every PEP 723 header; `catalog.py` got a header |
| 6 | Slides README out of date | Fixed: lists `ds.py`, `catalog.py`, `embed-fonts.ps1` and the embed step |
| 7 | Spec lists a `timeline` component that does not exist | Fixed: spec names `disc` on a hairline instead of `route`/`timeline` |
| 8 | State-matrix pills off-centre | Fixed: centred with the `pill()` width formula |

Ruling: #2 — the deletions and `notes.md` are the user's own edits, not this change; the user's standing rule is never to restore removed docs. They stay out of this change's commit. Cost if wrong: the stale D24 link in `wattprint-fastapi/docs/work/2026-12-09-course-docs/decisions.md:69` stays until the user's cleanup commit fixes it.

Not in this change, reported to the user: `report/ch05-hieu-nang-kiem-thu.md:9` still says 20 rows per page.

Incident during the fix pass: a PowerShell replace loop unrolled a one-pair array and turned every `"` in `web.py` into `/`. Restored byte-for-byte from the R1 package (checked: restored text with `"`→`/` equals the damaged file), then the intended edit was applied.

Checks: `uv run test_lib.py` ok; `web.py` and `catalog.py` build; `embed-fonts.ps1` embeds 9 font files in the catalog, 4 in the Web deck; catalog re-rendered and slides 34, 40, 43, 56 inspected.

## R2 (scoped, sonnet): verdict ship, minor 1

R1 findings 1, 3-8 confirmed fixed. Minor 9: deployment slide omitted `qdrant`. Fixed: Postgres node now reads "5 Postgres + qdrant". Catalog rebuilt and fonts re-embedded.
