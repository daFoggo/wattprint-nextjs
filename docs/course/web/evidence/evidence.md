# Long lists: evidence (WEB-3)

All rows are simulated data from seed scripts (decision D15). Nothing here is a real home's data.

## Reproduce

```bash
# 240 alerts for the demo home "REFIT House 2" (wattprint-fastapi)
docker compose cp services/core/scripts/seed_alerts_demo.py api:/code/scripts/
docker compose exec -T api python -m scripts.seed_alerts_demo --home 01a23ff5-4cf0-7054-8c05-293a2d9c24b7

# 240 chat messages (12 conversations x 20) for the demo guest user
docker compose cp services/copilot/scripts/seed_chat_demo.py copilot:/code/services/copilot/scripts/
docker compose exec -T copilot python -m scripts.seed_chat_demo --home <home uuid> --user <user uuid>
```

One conversation holding 240 messages (the case the virtualization is for) has no flag in the script; for this run the
first conversation was widened by calling `seed_chat_demo.seed(session, home, user, conversations=1, pairs=120)`.
Purge both with `--purge`.

## Alerts: server pagination

`/vi/dashboard/alerts?page=N`, 20 per page, total from `X-Total-Count` (13 pages). The pager is two `<Link>`s (Previous / Next) and "Page 1 / 13"; no client state.

| Page | File |
| :--- | :--- |
| 1, pager at the foot | `alerts-page1-desktop-pager.jpg` |
| 2 (after clicking Next; URL `?page=2`, Previous links to the bare path) | `alerts-page2-desktop.jpg` |

## Wappi chat: virtualization

One conversation of 240 messages, opened in the full Wappi page (Chrome, desktop, dark theme). Rows are counted with
`document.querySelectorAll` while the conversation is open at its bottom:

| | Rows in DOM | Nodes inside the thread | Nodes in the page | JS heap |
| :--- | ---: | ---: | ---: | ---: |
| Before (virtualization off: `threshold: Infinity`) | 240 | 7 680 | 8 753 | 60 MB |
| After (default threshold 30) | 13 | 386 | 1 459 | 47 MB |

Checks done in the browser: the conversation opens at its latest message; a wheel scroll up of 10 ticks moved the window
to rows 218 to 236 with no overlap between rows; scrolling back down returns to the bottom; the "new reply" button of
ChatScroll appears while away.
After the review fix (`unread` only when the distance to the bottom grows), 20 wheel ticks up in the 240-message
conversation leave the button as "Jump to latest" (aria-label), not "New reply"; before it flipped as rows were re-measured.
A real incoming message was not tried (no live reply source here). No console errors after a fresh load.

`wappi-240-messages-desktop-bottom.jpg`, `wappi-240-messages-desktop-scrolled-up.jpg`.

React Profiler flame graphs were not captured (no automated way through the browser tool). The scope was changed to
Lighthouse mobile (below) plus the node counts above.

## Lighthouse mobile, before and after

Production builds (`next build` + `next start`), Lighthouse 12.8.2, Chrome headless, default mobile preset (Moto G Power
profile, 412 px wide, simulated 4x CPU and slow 4G), performance category only, 3 runs each (alternating), median shown.
"Before" = commit `69f4342` (worktree, port 11096), "after" = `4e87fee` (worktree, port 11095).

| `/sign-in` (no login) | Performance | LCP | TBT | CLS |
| :--- | ---: | ---: | ---: | ---: |
| Before (69f4342) | 78 | 5 591 ms | 94 ms | 0 |
| After (4e87fee) | 78 | 5 623 ms | 135 ms | 0 |

Runs (performance / LCP ms / TBT ms): before 80/5006/116, 78/5591/94, 78/5602/76; after 77/5748/160, 79/5562/88,
78/5623/135. All runs in `lighthouse-sign-in-runs.json`. The two builds are within run-to-run noise (about 3 points):
the sign-in page is untouched by the list work, so this is a no-regression check, not a gain.

Not measured: `/dashboard/alerts?page=2`. The session cookie of the demo guest is `HttpOnly` (not readable from the
page) and the guest sign-in is a Server Action, so there was no cookie to pass to `--extra-headers`. The alerts page
and the 240-message chat are therefore covered only by the node counts above.

```bash
git worktree add --detach C:/w/before 69f4342 && git worktree add --detach C:/w/after HEAD
# in each: pnpm install --frozen-lockfile; copy apps/dashboard/.env.local;
KEYCLOAK_CLIENT_SECRET=x pnpm --filter dashboard build
KEYCLOAK_CLIENT_SECRET=x pnpm --filter dashboard exec next start -p 11096   # before (11095 for after)
pnpm dlx lighthouse@12.8.2 http://localhost:11096/sign-in --only-categories=performance \
  --output=json --output-path=before-1.json --chrome-flags="--headless=new --no-sandbox"
```
## Not done

- 375 px screenshots: the Chrome window is maximized and `resize_window` did not change `innerWidth` (1707); an iframe
  at 375 px was refused by the page; Lighthouse emulates 412 px, not 375. The visual check at 375 px is still missing.
  By CSS: `AlertPager` is `flex items-center justify-between gap-3` with two `md` outline buttons and a `text-sm` label, no
  wrap needed (about 300 px of content in the 343 px left by a 16 px gutter); confirm by eye on a phone.
- The "history" list on the left of the Wappi page is Hairline `ChatHistory` (vendored, grouped by day); it is not
  virtualized (12 conversations here). The devices list is not virtualized by decision D17.
- The seeded rows' timestamps interleave when the seed is run twice with different sizes, so the message order in the
  widened conversation looks shuffled ("lan 101", "lan 17"). That is the seed, not the list.
