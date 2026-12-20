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

## Follow-up change (base bf71f8b): mobile header inbox, empty panel

### R1 (full)
Snapshot 3426dab. must=0 should=1 minor=1.
1. Should: `HeaderInbox`'s `aria-label` hid the unread count from screen readers. Fix: the name is an sr-only span inside
   the link; the browser's accessibility tree reads "Thông báo … 1 tin chưa đọc". Markup only, checked live, no unit test.
2. Minor: en `unreadCount` plural with identical branches. Fix: `"{count} unread"`.
Declined to judge in R1 (Wappi's page had no mobile inbox icon): added it.

### R2 (scoped)
Snapshot c11e0ec. Both addressed, no new breakage. Verdict: ship.

### Checks
- Empty panel shows only EmptyState: `inbox-panel.test.tsx` (failed first).
- Live: header icon and dot below md on pages and Wappi, hidden from 768 px; 375/768/1024/1440 without horizontal scroll,
  dark and light; notification service stopped: a failed read rolls back with the toast, Overview loads without the dot,
  the inbox page shows the app's shared error page (same as every page whose main read fails). Service restarted.
- Local test rows removed after the checks.
- `pnpm check` + skills diff + routing cmp: Tasks 17/17, no diff output.
