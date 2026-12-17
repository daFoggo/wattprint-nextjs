# Wappi actions on the web (T7)

Plan: `wattprint-fastapi/docs/work/2026-12-17-wappi-actions/` (spec, plan T7, research 3.4 and 3.5).

Decisions:
- Confirm, cancel and undo are one Server Action, `runWappiAction` (`features/copilot/actions.ts`). A backend 4xx comes back as `{ ok: false, code }`, because a thrown error loses its body in production; anything else is rethrown. `refresh()` runs after confirm and undo, not cancel.
- Cards are fed from `message.actions`: events first, then the stored `reply.actions` at `done` (it wins). History reads the same field, so a reopened chat shows each card's last state. Status changes are applied locally from the `ActionResult`.
- Unknown SSE events and unreadable `action_proposal` / `ui_command` are skipped; a core event that does not parse still fails the answer.
- `ui_command`: `fresh` (set only on `done` of a live stream) lets the page open by itself for a lone `navigate` with `auto`, and applies a theme once. `set_language` shows only after `done` and runs only on a tap, through `i18n/switch-locale.ts` (the path `LocaleSwitch` uses, now shared).
- Added `next-themes` to the dashboard (it was only in `ui-patterns`) to call `useTheme` from the chip.
- Not exercised in a live browser: the card needs the signed-in app and an LLM proposal that would write a real watch.

## Live check (2026-12-18)

Throwaway user, dev stack. Propose, confirm, watch in Alerts, undo all passed in vi/dark and en/light (screenshots in `docs/work/2026-12-17-wappi-actions/screenshots/`). Test user, watches, consent and home membership were deleted afterwards. The undo refresh of the Alerts page lags about 2 s behind the card state.

## Alerts refresh lag (2026-12-18)

Cause: the alerts page read every device's detail (`/energy/devices/{id}`, about 2.5 s each in dev) while rendering, only to feed the Add alert preview. `refresh()` re-renders the page, so every confirm and undo waited for those reads. The preview now reads a device's runs through a server action when it is shown. Measured in dev with a seeded owner account: confirm POST 2.7 s to 2.1 s, undo POST 10 to 14 s to 1.4 s; the page still renders about 1 s after the card (14 backend reads, dev build).

## Alerts render: 15 backend reads to 7 (2026-12-18)

Cause: `apiFetch` read the same path again for each caller (`/homes/current` twice), and the add-alert button read 6 more (`/billing/history`, 5 `/energy/series`, `/expected`) on every render, though they only fill a sheet.

| Fix | Where | Test (seen failing first) |
|---|---|---|
| A plain GET is read once per request (`React.cache`, new write invalidates) | `lib/http.ts` | `lib/__tests__/http-dedupe.test.ts` |
| Sheet sources and price load when it opens (server action) | `alerts/page.tsx`, `add-alert.tsx` | `features/insight/__tests__/add-alert-load.test.tsx` |

Live, dev server, owner session: 15 reads then, 7 now in one wave (`/homes/current`, `/users/me/preferences`, `/insights/watches`, `/insights/alerts`, `/billing/current`, `/energy/devices`, `/energy/overview`). Confirm and undo each re-render with the same 7. Per-user data stays fresh and is not tagged (docs/data-fetching.md §5.2); the write's `refresh()` is the invalidation. Not done: an optimistic row (needs a cross-feature store), the Plan page audit.

## Phase 2 cards, settled actions, plan reads (2026-12-18)

- Cards: `stop_plan` is a hold (`HoldToConfirm`), `alert_feedback` a tap; both show the server's `note` ("This cannot be undone."). `start_plan` keeps Undo while `undo` is set. The `plan_progress` widget links `plan.record{id}`; a confirm result's `follow_up` joins the answer as its own card (`applyActionResult`).
- Settled actions: `lib/settled-actions.ts` (shared layer, browser-only) carries what a card just did to `WatchList` (new row "Saving", undone/cancelled row removed) and `PlanSettled` (starting / stopping notice). An entry is dropped once the page lists it.
- Plan page reads (running plan): 11, each once: `/homes/current`, `/insights/plans/current`, `/insights/plans/history` (behind its own Suspense), `/billing/current`, `/billing/forecast`, `/billing/devices/forecast`, `/insights/plans/basis`, `/energy/overview`, `/energy/series` (90 days, after the overview), and one `/energy/devices/{id}` per planned device (a promise the comparison panels await, not the page). No duplicate. Slowest are backend compute (overview 0.4-4 s, basis and forecast about 1 s under load).

## Build tooling in a80bf3c (2026-12-18)

Kept: owner asked for the pnpm 12.29 bump; `next typegen` before tsc fixes a CI-only failure (docs ci-audit.md). `pnpm/action-setup@v6` verified to exist and to read `packageManager`.
