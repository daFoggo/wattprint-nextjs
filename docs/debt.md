# Debt

Shortcuts and deferred findings. Each entry: what, why it was left, when to pay it.

## Open

Nợ của backend nằm ở `wattprint-fastapi/docs/debt.md` (chuyển ngày 2026-12-03).

### Backlog (cập nhật 2026-11-26)

Ưu tiên: P3 = khi còn thời gian. Độ khó: Dễ (dưới nửa ngày), Vừa (1-2 ngày), Khó (nhiều ngày hoặc cần thứ ngoài code).
Quy tắc cho phần số liệu: chỉ ghi số đo thật; chỗ chưa đo thì ghi "chưa đo", không điền số.

| # | Việc | Ưu tiên | Khó | Hiện trạng (đã kiểm chứng trong code) |
|---|------|---------|-----|----------------------------------------|
| 12 | Video motion graphic giới thiệu | P3 | Vừa | Chưa có; việc ngoài code (kịch bản, dựng) |

Đã đóng (không còn việc):

- Xong: Keycloak nạp trang đăng nhập mới (#1), 👎 tới Telegram (#3), căn cứ giá điện trên hóa đơn kèm VAT 8% và biểu giá từ 2027-01-01 (#4; nguồn trong `wattprint-backend/docs/legal/basis.md`), storytelling/tác động xã hội ở landing (#10), tên thiết bị REFIT giữ tiếng Anh gốc (#18).
- Bỏ khỏi phạm vi: mở rộng phép đo chatbot (#2), tối ưu token (#5), guard prompt-injection đo tỉ lệ chặn (#15) vì cần đo bằng gọi mô hình thật; agent thao tác trên web (#6); test sinh tự động, ảnh. Mốc đo chatbot đã có ở wattprint-backend `docs/wappi/eval.md`.
- Đóng: hiệu năng mobile landing và dashboard (#8): đo lại 2026-11-26, vi và en như nhau (Lighthouse mobile 74–77), chênh vài điểm giữa các lần là nhiễu; chưa thay đổi nào chứng minh cải thiện.
- Không làm: sidebar và page header sang Hairline (#9): `PageHeader`/`Sidebar` của Hairline không chứa Weather, Stepper, phần ghim hiện có, đổi sẽ mất chức năng.

### Chi tiết các mục cũ

- 2026-11-24 (docs/work/2026-11-24-savings-plan):
  - The advice range reuses the device forecast's error %; the always-on default cut is a quarter of the load
    (`shortcut:` in `features/plan/math.ts`). Pay: when real plans show what is usual.
Deliberate scale limits stay as `shortcut:` comments in the code, each with its trigger
(wattprint-backend: SSE polling, per-process copilot rate counts, per-process demo guest rate windows
(`auth/services/demo.py` `_quota`), pattern-only privacy, hourly
bill recompute, CPU
torch index, on/off thresholds from the NILM bundle; wattprint-web: the Hairline `action-receipt` type exclusion).

## Paid

- 2026-11-25 (docs/work/2026-11-25-delete-account, lane L, R1 + R2 ship; plus lane S/M items):
  - `DELETE /users/me` erases an account: profile and what hangs on it, the home with its readings and the six
    aggregates' stored rows when the owner is alone (409 `home_has_members` otherwise), the meter unlinked, a used invite
    cleared, the Keycloak account last. Menu row "Xóa tài khoản" in the dashboard. Found by tests: Timescale's 100000-row
    decompression limit on DELETE, and a 500 for a member who used an invite.
  - Privacy and Terms rewritten from what the code does (no SLA days, DPO, SCC, GDPR or CCPA promises; the sharing with
    OpenRouter, AstralX and OpenWeather named; retention 400 days). Still to be read by a lawyer (backlog).
  - Wappi: no raw markdown (`plainText`, prompt), the copy button copies clean text, a source is marked once as a bare
    number with one legend line under the answer (`citedSegments`, tested), the prompt asks to cite each source once.
  - The landing preloads two Geist files instead of five; the production Docker build stops when
    `apps/web/.env.local` lacks `NEXT_PUBLIC_APP_URL`; dashboard pages carry the Open Graph image (a link to
    `/sign-in` previews; takes effect on the next deploy); the alert mail links to the alerts page.
  - Measured, not guessed: `scripts/eval_wappi.py` and `docs/wappi/eval.md` in the backend (84/84 right on 7 kinds of
    question over 4 homes, first word about 2 s; its limits are written there); every stored answer now carries `first_ms`
    and `ms`. A thumbs-down on Wappi reaches the maintainers' Telegram chat (`app/common/notify.py`, off until
    `FEEDBACK_TELEGRAM_TOKEN` and `_CHAT` are set; a repeat adds nothing).

- 2026-11-25 (docs/work/2026-11-25-demo-homes-debt): the replay plays the whole recording again past its end
  (whole weeks rounded down, weekday kept) instead of repeating its last week, and the home weather loops with it; Plegma's
  clock is UTC (checked against ERA5, r 0.95) and now becomes Athens wall clock before training; "Other" is named
  "Khác" in every demo home; screen readers hear each forecast day's ₫ and range; the holdout's `tail_as_of`
  wiring has a test. The heater scenario code stays: it is a supported, tested feature, not dead code.

- 2026-11-24 (docs/work/2026-11-24-demo-readiness, lane L, R1 ship after one fix pass): the REFIT replay is its own
  `replay` container (restarts with Docker); staged demo runs (`train = false` scenarios) are left out of D2/D3
  history; a weaker same-day finding never rewrites a stored alert payload; Wappi's `explain_usage` and
  `compare_periods` use billing's `cycle_start` and say "no whole hour yet" before 01:00; the device forecast cache
  is dropped when the billing cycle day changes; the device forecast and heater advice count the running hour by its
  rest and heater advice stops at the scenario's `ends_at`; the heater's name no longer sits beside a "Mô phỏng"
  badge; the bill page's forecast note gives the kWh range; the top-tier card says what the price means.
  ("Vì sao" with nothing under it was already handled by `noFactor`: that entry was stale.)

- 2026-11-24 (savings plan, `freeze_plans` cost): measured on REFIT House 5 with 6 guest plans, every day unfrozen:
  1.4 s for the home, run once per plan per new day (a frozen day is never measured again); guests are capped by the
  demo quota and purged after 24 h. Nothing to change.

- 2026-11-24 (docs/work/2026-11-24-plan-device-weather, R1-R2 ship): a planned device with a trusted model is
  measured against its own model per day (weather observed, its level and the home's presence as at the start),
  frozen with the home's day once NILM has finished it (at most 2 days' wait); the page and week chips say which
  basis each device uses.

- 2026-11-24 (docs/work/2026-11-24-wappi-plan-handoff, R1-R2 ship): Wappi's `propose_plan` takes 1-3
  `device_forecast` advice ids, prices them from the service and links to `/dashboard/plan?add=…`, where the builder
  picks them; the 14-day trial (accept route, `measure_plans`, the approval card) is gone. `tb_suggestion`,
  `tb_suggestion_feedback`, `tb_savings_measure` are no longer written; their rows stay as history.

- 2026-11-24 (savings plan debt, lane L; docs/work/2026-11-24-savings-plan/review.md "Debt pass"):
  - Change 2 Minors: a running plan stays readable from its own record when the basis or forecast is gone
    (`measuredBy`, tested), and with the tariff gone the page says why; two creates at once answer 409
    (`plan_exists`); a failed freeze in `create_plan` is logged and the plan is stored (both tested). After a refit
    each new day takes the predicting model's own mean error (`day_bias`, tested).
  - Change 3 Minors: past plans read in the past tense; the device list's phone card shows the plain name
    (DataTable `cardCell` feature patch), no link inside its button; the history pill and the older/newer chips
    hide on a history error (`HideOnError`); the record page reads device types from `getDevices`; vi/en copy in
    step; the device "Mẹo tiết kiệm" tile leads with its tip; unused keys/props gone; an open alert is first in the
    DOM on the Overview (focus order), lg keeps the bento with `order`; a past plan's end date carries its year.
    Backend: the seed keeps the stored demo plans when it can rebuild none (`replace_plans`, tested);
    `measure_days` no longer exported for the seed.
  - Weather: Wappi's weather tool names ERA5 via Open-Meteo for a demo home, as the card does (tested).
  - laws-of-ux audit leftovers: the statistics page in three headed groups (money first, then energy, then similar
    homes, which shows only with enough homes; one NoHome without a home); the bill's forecast is the hero with the
    cycle's progress, its missing-data / tariff-change chips are an Alert that says why; settings puts the location
    right after "Ngôi nhà" and says "Đã lưu vị trí"; the cycle day is a pick of 1–28; the standby cut has 25/50/75%
    quick picks (`alwaysOnPresets`, tested).

- 2026-11-24 (demo R1 Minors): `create_guest` answers 503 on a refused token or key fetch (`jwt.PyJWTError`), with a
  test; a refused Keycloak delete is logged; the sidebar demo row reads the demo homes only for a viewer, and is a
  bordered notice instead of a second account-style row.

- 2026-11-24 (demo homes viewed read-only, lane L; wattprint-backend docs/work/2026-11-23-demo-view, R1-R3 ship):
  - Demo sign-in no longer password-grants the real owner: a visitor signs in (or signs up) with their own account
    and picks a demo home on the dashboard's empty state (since 2026-11-24 the sign-in page instead makes a guest
    account per click: wattprint-backend docs/work/2026-11-24-demo-guest); the backend makes them a read-only `viewer` (403 `home_read_only` on
    every shared write, Wappi's `create_watch`/`propose_plan` refuse, no alert or weekly mail). Direct Access
    Grants off on every client (`wattprint-web`, `admin-cli`), service account `wattprint-demo-admin` deleted, the
    demo owners' sessions ended, `signInWithTokens` removed from `@workspace/auth`. Pays the shared-owner entry, the
    per-process session caps and `_unlock`'s unchecked body (all removed with the password grant).
- 2026-11-24 (prod services, lane S: config only): the dashboard and landing run as containers (`compose.yaml`,
  `Dockerfile`, host network, `restart: unless-stopped`; redeploy `docker compose up -d --build`); Keycloak runs
  `start` (production mode behind nginx); db, keycloak-db, keycloak, mailpit and api restart with Docker.
- 2026-11-24 (wattprint-expo docs/work/2026-11-23-scheme-per-env, lane M, R2 ship): a URL scheme per build
  (`wattprint-dev`, `wattprint-preview`, `wattprint`, registered on `wattprint-mobile`), and the public API/realm by
  default (no localhost issuer).
- 2026-11-24 (docs/work/2026-11-23-voice-wappi-chat-fixes, lane L, R2 ship):
  - Voice orb gone: Wappi stands on Hairline's DitherHorizon in voice mode (VoiceTalk `visual` patch).
  - A stored chat whose watch statuses cannot be read still opens (rule card exception).
  - Wappi draft per conversation, gestures only on a change of state (R1 Minors, fixed).

- 2026-11-23 (debt-watch-status, lane M, R1 ship; docs/work/2026-11-23-debt-watch-status):
  - Alerts v3: a Wappi watch widget in a stored chat shows "Ended" and drops its `#watch-<id>` link once the alerts
    list has that watch as fired, expired or cancelled (read on chat load, only when the chat holds a watch widget).
  - T02 R1 Minors: tests pin the LogStream `timeZone` patch (hairline/log-stream.test.mjs), `getDevice` reusing the
    request's `getDevices` read (energy queries.test.ts) and a 0-spend roommate making a room lone (rooms.test.ts).
  - `pnpm --filter @workspace/ui hairline` passes again: the voice-talk hook anchor re-cut for upstream's `tone` prop.

- 2026-11-23 (T03 debt fixes): the shared demo owner locked by wrong passwords now unlocks itself (the API clears the
  lockout with service account `wattprint-demo-admin` and retries); `/demo/session` answers only the dashboard (its
  client secret) and caps each visitor (5 a minute, by the address nginx saw) under the global 20, so one script no
  longer keeps everyone on 429.
- 2026-11-23 (T02, uncommitted; lane M, R1 ship, lane S for nginx/docs/copy):
  - Alerts v3: `getDevice` reuses the request's `getDevices` and a cached `tips`, so the add button reads
    `/energy/devices` once (7 devices: 8 backend calls, was 15). The per-device read stays as a `shortcut:`.
  - Alerts v3: a broken watch can be cancelled: backend `cancel_watch` ends active or broken rows
    (tests/test_watches.py), the alerts page shows the cancel button on every listed watch.
  - Alerts v3: with under two points of history a money template steps by 1,000 ₫ from the figure now rounded to it
    (templates.test.ts).
  - Public domains: `apply.sh` stops on a failed `nginx -t`; all three sites send `X-Forwarded-For $remote_addr`
    (both domains answer `server: nginx` with no CDN/proxy headers, so nginx is the edge); README/.env.example LAN
    recipe names `API_BIND=0.0.0.0`. Takes effect only after `sudo ./apply.sh` on the nginx host (not this server);
    then check Keycloak logs the real client IP, and a private IP there means a proxy in front: revert to
    `$proxy_add_x_forwarded_for` with `real_ip`.
  - Room spending: when the tile is by device, a lone device in a room is named by the device (rooms.test.ts).
  - Device log: LogStream takes a `timeZone` (patch.mjs feature patch, docs/design-system.md); the device timeline
    passes the home's `Asia/Ho_Chi_Minh`, so server, browser and the rest of the app agree.
  - Device page: with no runs the log subtitle is just "Chạy 0 lần".
- 2026-11-21 (change D, after docs/work/2026-11-21-alerts-v2):
  - Home settings location card: title left, field right from `md` (`md:grid-cols-3`), like the SettingsForm rows.
  - Hallmark beside the design system: the first real new page (Alerts) was built with Hallmark's app-screen
    rules inside `docs/design-system.md`; the ESLint design rules pass, nothing of Hallmark's theme was imported.
    Keep `ui-new` = hallmark with the repo's design system winning.
  - Wappi chart widget: a null x reads as an empty label; booleans read `true`/`false`; the data step is found
    once; infinities in a table are null (tested); hours over two days carry their day; `AreaChart` takes a `unit`
    (Hairline feature patch, `area-chart.tsx`, listed in docs/design-system.md).
  - Alert settings: the Overview links a watch alert only for its owner (the viewer's own watches); the unit words
    live in one `unitLabel` (minutes from Intl, no hard-coded words).
  - Alerts v2: repeating custom alerts read "daily"; the "tell you again" copy fits days, cycles and hours (web and
    mail); device details carry at least the last 30 days, so levels can be set on the 1st (the month chart filters
    to its month); in-app device on/off alerts show the run's time; `bad_device` has its own words.
  - wattprint-backend `DilatedResidualBlock`: a dilation list other than the trained (1, 2, 4, 8) is refused, not
    silently ignored (tests/test_nilm_block.py; torch runs in the nilm image).
- 2026-11-22 `packages/ui-patterns/src/ajv-browser.ts`: browser stub for `ajv/dist/2020.js` accepts any data (shortcut:
  only avatar-core validates our bundled Wappi character in the client). The alias key matches avatar-core 1.2.1's exact
  specifier; on an avatar-core upgrade, re-grep the client chunks for Ajv codegen, since a changed specifier brings the
  CSP crash back while the config test still passes. (R1 Minor)
