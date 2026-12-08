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
ChatScroll appears while away. No console errors after a fresh load.

`wappi-240-messages-desktop-bottom.jpg`, `wappi-240-messages-desktop-scrolled-up.jpg`.

React Profiler flame graphs were not captured (no automated way through the browser tool); the counts above are the
before/after measure. To capture one by hand: React DevTools, Profiler, record, open the 240-message conversation, stop.

## Not done

- 375 px screenshots: the Chrome window is maximized and `resize_window` did not change `innerWidth` (1707); an iframe
  at 375 px was refused by the page. Tried twice, stopped. The pager is a three-item flex row, so it needs checking by
  hand at 375 px.
- The "history" list on the left of the Wappi page is Hairline `ChatHistory` (vendored, grouped by day); it is not
  virtualized (12 conversations here). The devices list is not virtualized by decision D17.
- The seeded rows' timestamps interleave when the seed is run twice with different sizes, so the message order in the
  widened conversation looks shuffled ("lan 101", "lan 17"). That is the seed, not the list.
