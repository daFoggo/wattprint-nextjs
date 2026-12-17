# Opus R1 review of the web Wappi actions (base 9f78fac): findings and rulings

| # | Finding | Ruling | Fix and test |
|---|---|---|---|
| 1 | `readOnce` took the bearer token as a `React.cache` argument (forbidden by REVIEW.md and dashboard-data.md) | Fixed | `lib/http.ts` keys the cache on write count and path; the token sits in the per-request record and is compared, so another token refetches. `lib/__tests__/http-dedupe.test.ts`: no token in any cache key, two tokens do not share a read |
| 2 | After a 409 `action_running` the awaited result never re-read the page, so the Saving row stayed | Fixed | `copilot-provider.tsx` calls `router.refresh()` after a waited result or a refetch. `copilot-provider-race.test.tsx` |
| 3 | `add-alert` never retried after a failed source read | Fixed | closing the sheet resets a failed load; `add-alert-load.test.tsx` (close, reopen, second read) |
| 4 | `lib/settled-actions.ts` is module-level user data, never cleared on user change | Fixed | the provider's user-change subscriber calls `clearSettled()`; race test "emptied when another user signs in" |
| 5 | `a80bf3c` (pnpm 12.29, action-setup v6, next typegen) is outside the feature | Kept | Owner asked for the pnpm bump on 2026-12-18; typegen fixes a CI-only tsc failure (ci-audit.md). Checked: `pnpm/action-setup` v6 exists (latest v6.1.1), reads `packageManager` when `version` is omitted (it is), and pnpm 12.29.0 is published and is what runs locally |
| 6 | SSE closes while executing and the refetch still shows executing: card could spin | Fixed | the refetch reports `running`; the card gets `action_running` ("Still running") and its buttons back. Race test |
| 7 | A held stop whose `onRun` throws never set a problem | Fixed | `action-card.tsx` catches and sets `other`; `action-card.test.tsx` |
| 8 | `plan_progress` schema carried unread fields | Fixed | dropped `end_on`, `band_kwh`, `target_vnd` (the widget reads none; the backend still sends them and they are ignored); schema test pins that |

Seen failing first: 1, 2, 3, 4, 6. Not seen failing: 7 (test written after the fix) and 8 (a schema trim; extra fields were already ignored). Residual: the settled store stays module-level by design (browser only, emptied on user change).

## T14 live verification (2026-12-18, owner's Chrome tab, light theme, vi)

Screenshots: `shots/01..08` (cropped to the chat area, no email visible).

| # | Check | Result | Notes |
| :-- | :-- | :-- | :-- |
| 1a | create_watch card, light + vi | PASS | `01`, `02` (done + Undo), `03` (row on Alerts). Shows target, now, until, repeat, TTL. Watch cancelled afterwards. |
| 1b | stop_plan hold card | PASS | `07` card, `08` after a 1.8 s hold: Done, plan stopped. |
| 1c | start_plan card + progress widget | PASS | `04`, `05` (Done + the budget follow-up proposal, cancelled), `06` (plan_progress widget). |
| 1d | 375 px width | NOT RUN | The extension's `resize_window` returned 1722x928 for 375 and 700 (window maximized), `innerWidth` stayed 1707. An iframe is refused by the app. |
| 1e | expired / system-provenance card | NOT RUN | Only a firing money watch creates one; T4's dispatch was already completed (`dispatch_inactive`), and firing a watch sends notifications to the owner. |
| 2 | alert_feedback card | NOT RUN | Asked Wappi to record feedback on the Toaster alert: it answered that no open alert exists (all fired alerts are already resolved). |
| 3 | 409 action_running | NOT RUN | Confirm goes through a Server Action, not an HTTP route (a direct POST gave 404), so two tabs would need hand-timed clicks; covered by unit tests only. |
| 4 | `?conversation=<uuid>` deep link | PASS | `/dashboard/copilot?conversation=<id>` opened the right conversation with its card. The list is newest-first (today's chats on top, older under "30 days ago"). On `/dashboard/alerts` the param is ignored, as designed. |
| 5 | Console and network | PASS | No console errors or warnings; no failed requests on Alerts and Plan. |
| 6 | Confirm/Cancel before `done` | PASS (code), test added | `ActionCard` disables Confirm, Cancel and the stop hold until `phase === "done"` (`copilot-message.tsx` `settled`). Only Confirm had a test; added Cancel and hold. |

Cleanup: both of my conversations deleted by id; no active plan; theme dark and language en restored.
Side effects: the dev server crashed (Turbopack worker churn after `pnpm check`) and was restarted. Before the coordinator's browser rule arrived I used the chrome-devtools MCP for four calls on the dashboard tab (viewport emulation, since reset).
