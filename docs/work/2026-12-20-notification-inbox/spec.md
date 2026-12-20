# Notification inbox on the web (lane M)

Record: audit `docs/work/2026-12-20-web-app-parity/audit.md`, gap #1 and #2.

**Goal.** The web gets the inbox the Android app has (`wattprint-expo/src/screens/notifications/`), so a web-only user sees
alert and tier emails, weekly summaries, plan check-ins and Wappi's unprompted suggestions in one place, with an unread count.
**Problem.** Plan check-ins and Wappi suggestions go out only as push; a user without the app never sees them.
**Assumptions.** `GET /notifications` returns the caller's last 50 rows of both channels, newest first (notification
`routes/notification.py`); the gateway already routes `/api/v1/notifications(/.*)?`.

## Requirements

1. `/dashboard/notifications` lists the rows in day groups, Vietnam time: today, yesterday, older. Today and yesterday show the
   time, older rows the date and time.
2. Layout after Hairline `notification-inbox` (rebuilt in the app: the vendored one is English-only and renders plain `<a>`):
   one panel with Unread / All tabs (Unread shows its count), "mark all read" beside them, day headings inside the list.
   A row shows an icon by kind, the title (heavier when unread), the body on two lines, a kind label for `wappi` and
   `plan_checkin` before the time, and an unread dot that is also a mark-read button. Reads show at once (optimistic).
3. Clicking a row marks it read (`POST /notifications/{id}/read`) and opens its target: `alerts`, `bill`, `plan`, `stats`,
   `wappi` (with `conversation_id`: that conversation, `/dashboard/copilot?conversation=<id>`). A row with no known target
   expands to its full body instead.
4. "Mark all read" (`POST /notifications/read-all`) shows only while a row is unread. A link leads to the notification settings.
5. No rows: Hairline `EmptyState`; Unread tab with nothing unread: "all caught up" (`scene="done"`).
6. The sidebar has a Notifications link, just above Settings, with the unread count as its badge; the account panel has an
   inbox link with the same count. The badge follows reads (actions call `refresh()`).
   A failed count read hides the badge only (logged), so the sidebar never breaks on the notification service.
7. vi and en text.

Out of scope: deleting notifications (no backend route), push permission banner (web has no push), voice confirmation of action
cards (audit gap #3, separate change).

## Areas of concern

- `refresh()` from a Server Action must re-render the layout's sidebar badge, not only the page. Checked live.
- Marking read and navigating in one click: the action must not be lost when the Link navigates.

## Follow-up (owner: "no limitations left locally"), base bf71f8b

8. Below md the sidebar badge sits in a closed sheet, so the main header carries an inbox icon (md:hidden) with a dot when
   something is unread, as the app's header does. The icon renders at once; the dot streams in.
9. With no notifications at all, the panel shows only the empty state (no tabs, no mark all read).
