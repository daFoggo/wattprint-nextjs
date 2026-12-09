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

## Performance before and after (WEB-5a)

Production builds (`next build` + `next start`) on one machine, the installed Chrome (headless), Lighthouse 12.8.2 (mobile
preset: 412 px, simulated 4x CPU and slow 4G, performance only). "Before" = commit `69f4342` (git worktree, port 11096),
"after" = `39b0d1f` (worktree, port 11095). The two differ by 21 commits, not only by the list work: the table says which
change each number comes from. Runs alternate before/after; 3 runs each; the median is shown, all runs are in
`perf/alerts-runs.jsonl` and `perf/chat-runs.jsonl`. Demo guest of "REFIT House 2", signed in through the real
button flow (`/vi/sign-in`, "Xem nha demo", "REFIT House 2"); the simulated rows are the seeds above.

### Alerts: `/dashboard/alerts` (240 simulated alerts) vs `?page=1`

| Median of 3 | Performance | LCP | TBT | CLS | DOM nodes (Lighthouse) | Nodes in page | JS heap |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Before (no pager, `limit` 20) | 99 | 1 856 ms | 102 ms | 0 | 815 | 1 331 | 6.8 MB |
| After (`?page=1`, 20 per page) | 98 | 1 861 ms | 138 ms | 0 | 822 | 1 342 | 6.8 MB |

No gain, and none was expected: both pages render 20 alerts, so the page weighs the same. What the pager changes is that
the other 220 alerts can now be reached (13 pages); it is a correctness feature, not a speed one. One "after" run had CLS
0.526 and performance 73 (runs: 98 / 73 / 99), which the median drops; it was not reproduced in the other two.

### Wappi chat: one conversation of 240 messages, opened

Lighthouse cannot do this one: the conversation is opened by a click in the history list (state, no URL), and a page load
shows the empty chat. So this is a Chrome Performance API measurement (Puppeteer, same Chrome, 412 x 823 phone viewport,
CPU throttled 4x with `Emulation.setCPUThrottlingRate`), the fallback allowed for the case: load `/dashboard/copilot`,
click the conversation, wait for its messages, scroll up 10 x 1 200 px, force a GC, read the counters. Long tasks come from
a `PerformanceObserver` on `longtask` started before the click.

| Median of 3 | Open (click to messages) | DOM nodes | JS heap | Long tasks (count / total / longest) |
| :--- | ---: | ---: | ---: | ---: |
| Before (all 240 rendered) | 3 916 ms | 11 188 | 11.8 MB | 9 / 4 116 ms / 2 082 ms |
| After (virtualized, 18 rows in the DOM) | 550 ms | 1 583 | 8.7 MB | 21 / 2 543 ms / 242 ms |

Opening is about 7x faster and the longest single block of main-thread work drops from 2.1 s to 0.24 s. After has more,
shorter long tasks (the window re-renders while scrolling). The heap is `JSHeapUsedSize` after GC, much lower than the
60 MB / 47 MB of the table in the section above, which was the DevTools memory figure on a desktop viewport; do not
compare the two tables. The earlier desktop counts (8 753 to 1 459 nodes) stand as they were.

### Sign-in (not a gain)

`/sign-in` is untouched by the list work. Earlier runs: 78 vs 78 performance, within noise (`lighthouse-sign-in-runs.json`).
Kept only as a no-regression line.

### Reproduce

```bash
git worktree add --detach C:/w/before 69f4342 && git worktree add --detach C:/w/after HEAD
# in each: pnpm install --frozen-lockfile; copy apps/dashboard/.env.local; KEYCLOAK_CLIENT_SECRET=<any> pnpm --filter dashboard build
# start with the real secret from .env.local (the guest sign-in needs it): pnpm --filter dashboard exec next start -p 11096 (before) / 11095 (after)
# tools in a folder outside the repo: npm i lighthouse@12.8.2 puppeteer-core   (scripts in perf/)
node measure.mjs before 11096 /dashboard/alerts 1;  node measure.mjs after 11095 "/dashboard/alerts?page=1" 1   # x3, alternating
node login.mjs   # signs a guest in to C:/w/prof (edit the port); seed the chat for that guest's user id, give wappi consent
PROFILE=C:/w/prof node chat.mjs before 11096 1;  PROFILE=C:/w/prof node chat.mjs after 11095 1                  # x3, alternating
```

The chat seed needs the guest's user id (`tb_users`) and a `wappi` row in `tb_consent`; both are dev-database rows of
a guest that deletes itself in 24 h.

## Devices list: search and pages

`DeviceList` and the Wappi `table` widget use Hairline `DataTable`, which already pages (`pageSize` 10) and searches
(`searchable`, with the "no device matches" row) inside the vendored component, so there is no hand-written paging to
replace. `usePaginatedList` was removed (see status.md, WEB-5a); `useDebouncedValue` was restored in R1 and is used by the
members search input (`apps/dashboard/features/privacy/components/members.tsx:51`).

The devices search check (desktop, dark, typing `"zzzz"` to verify the empty row) ran with no console errors on
`/dashboard/devices`; screenshots for that check were not committed to this folder.
## Not done

- 375 px screenshots: the Chrome window is maximized and `resize_window` did not change `innerWidth` (1707); an iframe
  at 375 px was refused by the page; Lighthouse emulates 412 px, not 375. The visual check at 375 px is still missing.
  By CSS: `AlertPager` is `flex items-center justify-between gap-3` with two `md` outline buttons and a `text-sm` label, no
  wrap needed (about 300 px of content in the 343 px left by a 16 px gutter); confirm by eye on a phone.
- The "history" list on the left of the Wappi page is Hairline `ChatHistory` (vendored, grouped by day); it is not
  virtualized (12 conversations here). The devices list is not virtualized by decision D17.
- The seeded rows' timestamps interleave when the seed is run twice with different sizes, so the message order in the
  widened conversation looks shuffled ("lan 101", "lan 17"). That is the seed, not the list.
