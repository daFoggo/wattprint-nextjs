# Review: account & privacy

Bases: nextjs a5fcd51, fastapi d03e211. Budget used: R1 full, R2 scoped, R3 scoped (cap reached, nothing open).
Snapshots: R2 packaged since nextjs 3c65e80 / fastapi 0046427; R3 since nextjs 6ea44bf.
Verifier agent skipped (global rule: checked live by hand).

## R1
fastapi, must=1 minor=1: M1 a token name over 255 chars made every authenticated call 500; minor: two live tokens with different names flip the name until the older one expires.
nextjs, must=1 should=4 minor=5: (1) export returned unparsed backend JSON; (2) any 404 read as "no home"; (3) X-Missing-Services ignored; (4) tree holds unrelated changes; (5) no test for accountAction; (6) ?action=error tone; (7) /homes/current read twice on Settings; (8) same name flip-flop; (9) docs/authentication.md missed accountAction; (10) failed export downloaded a broken file.

Fixed: M1, 1, 2, 3, 5 (test only), 6, 9, 10.

## R2
fastapi: ship. nextjs: must=1: (11) the new profile schema required fields GET /users/me never sends, so every export failed. Fixed, test fixture now matches schema_user.Me.

## R3
nextjs: ship.

## Rulings
- Ruling: 4 — split into separate commits when the user asks to commit (action buttons, Impeccable install, sdlc/CI edits are other work) — cost if wrong: a mixed commit. keycloak-theme and apps/web were not reviewed here.
- Ruling: 7 — same URL and headers in one render, deduplicated by fetch request memoization (not measured) — cost if wrong: one extra GET on the Privacy tab.
- Ruling: name flip-flop — only while two sessions hold different names, ends when the old access token expires — cost if wrong: a stale name for minutes.

## Checks
- nextjs `pnpm check` 17/17; dashboard vitest 262 + the export cases (8) passed.
- fastapi pytest in the api container: 1283 passed, 4 skipped, 26 deselected (700 s), before the M1 fix; after it, the 3 name tests passed; ruff, format, boundaries, ownership OK.
- Live: GET export as a demo viewer answers 200 with all seven parts.
- e2e: 16 passed, 2 failed (copilot-history: the test never accepts the AI consent dialog); not rerun (user: no Playwright).

## Not checked
Export as a home owner, the ?export=failed page in a browser, kc_action round trips, name sync live, account deletion on a throwaway account, light theme, Keycloak register/reset pages, landing at narrow width, Keycloak JAR build (needs Maven).
