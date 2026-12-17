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
