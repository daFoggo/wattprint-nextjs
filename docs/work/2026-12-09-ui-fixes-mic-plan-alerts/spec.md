# Spec: Wappi mic error, past-plans link, 5 alerts per page (lane M)

Record: user report 2026-12-09 (items 1-4; item 5, SMTP, is an answer only).

## Restatement
- Goal: three UI regressions fixed in `apps/dashboard`.
- Problem: (a) the dictation error (`VoiceInput`) opens inside a 12 rem box, one word per line, composer grows tall; (b) the "Past plans" link is gone on the plan page; (c) the alert list shows 20 per page.
- Assumptions: (b) the link was hidden on purpose when history is empty (commit 622e3cb) and the user now wants it always visible; for a demo/guest viewer `/insights/plans/history` answers 404, which `getPlanHistory` turns into `null`.

## Requirements
1. Dictation error/blocked states render as a full-width `Alert` above the composer with a Close action; `VoiceInput` itself stays `idle` while a problem shows. Texts from `messages/{vi,en}/copilot.json` (`voice.blocked`, `voice.close` new).
2. The past-plans link renders whenever the plan page renders; label has no count when there are 0 past plans (`plan.history.link` ICU plural, `=0` branch). `null` history counts as 0.
3. `ALERT_PAGE_SIZE` = 5; tests follow the constant.

## Areas of concern
- Mic error paths were not exercised live (the Wappi consent dialog is the user's to accept).
- Dev server on 11092 is `next start` (old build): live checks ran on a dev server at 11093.
