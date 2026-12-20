# Review: notification inbox

Base: bba9d85. Lane M. Budget: R1 full + up to two scoped rounds.

## R1 (full, sdlc:reviewer)

Snapshot: 7092b48f84c4d93e8ecfae73811a410a8896a1ec. Counts: must=0 should=2 minor=1.

1. Should: a failed read (one row or mark all) showed as read and was never rolled back.
   Fix: `inbox-panel.tsx` undoes the optimistic read and shows `toast.error(readFailed)`; test `inbox-panel.test.tsx` (failed first).
2. Should: `SessionNav` awaited the unread count before rendering any link, so a slow notification service hid the menu.
   Fix: the menu renders at once as the Suspense fallback; `BadgedNav` streams the badged menu after. Checked live (badge
   still shows; menu renders). No unit test: it is Suspense placement in a Server Component, not logic.
3. Minor: older rows from another year showed no year. Fix: `sameYear` in `inbox.ts` (test failed first); the page adds
   the year for those rows.

Added with R1's fixes, at the owner's request: account panel as a menu (inbox, account and security, sign out as ghost rows);
`linkButton` gains a `ghost` variant matching Hairline's ghost Button.

## R2 (scoped, sdlc:reviewer)

Package `--since 7092b48`. Snapshot: 9c2d67a. Findings 1–3 addressed; no new breakage. Counts: must=0 should=0 minor=0. Verdict: ship.

Out of scope, fixed anyway (same pattern as finding 2): `SessionAccount` also awaited the count; the count now streams into
the panel through its own `<Suspense>` (`InboxCount`). Checked live.

## Checks

- `pnpm check` + skills diff + routing cmp: Tasks 17/17, no diff output (51 s).
- Live, local stack, demo guest "REFIT House 2": groups, tabs, per-row and all reads with badge following, expand in place,
  links (alerts, Wappi conversation), account panel rows and count, 375 px light theme without horizontal scroll.
- Not run: production; the failure toast live (covered by `inbox-panel.test.tsx`).
