# Debt

Shortcuts and deferred findings. Each entry: what, why it was left, when to pay it.

## Open

### Quyền riêng tư: phần còn hoãn (2026-11-28)

Chi tiết: wattprint-backend `docs/legal/privacy.md` mục "Chưa làm", `docs/legal/privacy/attacks.md` "Còn mở".

- **Người "theo ngày": số hôm nay của từng thiết bị và tiền điện hôm nay vẫn chạy liên tục** (`/energy/devices`,
  `/billing/current`, cảnh báo `bill_*`): đọc ô ngày của `*_1d` nên chưa cắt theo mốc 6 giờ như tổng hôm nay
  (`daily_now`, backend `energy/services/meter.py`). Trả khi cần chặt hơn: đọc phần hôm nay từ `*_1h` tới `daily_now`.

### Backlog (cập nhật 2026-11-26)

Ưu tiên: P3 = khi còn thời gian. Độ khó: Dễ (dưới nửa ngày), Vừa (1-2 ngày), Khó (nhiều ngày hoặc cần thứ ngoài code).
Quy tắc cho phần số liệu: chỉ ghi số đo thật; chỗ chưa đo thì ghi "chưa đo", không điền số.

| # | Việc | Ưu tiên | Khó | Hiện trạng (đã kiểm chứng trong code) |
|---|------|---------|-----|----------------------------------------|
| 12 | Video motion graphic giới thiệu | P3 | Vừa | Chưa có; việc ngoài code (kịch bản, dựng) |
| 13 | ~~RAG trên tài liệu~~ | Xong (bản đầu) | Khó | Công cụ `search_documents` trên 6 tài liệu, 16 đoạn (QĐ 2892, QĐ 1279, VAT 8%, luật dữ liệu cá nhân/AI, tiết kiệm năng lượng gồm NĐ 30/2026, trích Thông tư 60/2025 về nhà thuê); embedding bge-m3 qua OpenRouter, dự phòng AstralX. Nhóm câu pháp lý 2/8 lên 8/8. Còn: toàn văn Thông tư 60/2025 (trang trả phí) và Nghị định 30/2026 (PDF ảnh, cần OCR) mới có phần trích; Nghị định 174/2025 (hướng dẫn VAT, mục 4) chỉ có bản quét, chưa nạp; lịch kiểm tra văn bản mới; đo lại ngưỡng khoảng cách khi kho lớn (xem `wattprint-backend/docs/wappi/rag.md`) |
| 14 | Nhận diện tên, địa chỉ trong PII (NER) | P3 | Khó | Hiện: regex và Luhn, báo trước khi gửi ở trình duyệt, thay bằng nhãn ở backend; không nhận ra tên, địa chỉ (`shortcut:` trong `privacy.py`) |
| 16 | Mô hình dự báo thua ở House 2, khoảng P10-P90 phủ thiếu | P3 | Khó | Người khác đang làm module forecast; xem mục 2026-11-22 |
| 17 | NILM: chỉ 5/18 mô hình thiết bị thắng trung bình; run vỡ vụn; mặt nạ giờ đo | P3 | Khó | Xem các mục 2026-11-23, 2026-11-24 |
| 19 | Nghiên cứu: vì sao Plegma House 1 ra ít tiền, dự báo cuối tháng 11 chỉ ~300K | P3 | Vừa | Đã xem sơ (2026-11-25): bill khớp biểu giá, điện 4,6 kWh/ngày tháng 11 (6,4 / 6,3 / 5,2 các tháng 8-10), nhà ở Athens nên mùa mát ít điều hòa. Chưa làm: so dự báo với số thực khi tháng 11 đóng; lập bảng tháng 8-11 cho cả 4 nhà; kiểm tra mô hình dự báo Plegma với tháng lạnh (debt cũ: phản ứng thời tiết yếu) |

Đã đóng (không còn việc):

- Xong: Keycloak nạp trang đăng nhập mới (#1), 👎 tới Telegram (#3), căn cứ giá điện trên hóa đơn kèm VAT 8% và biểu giá từ 2027-01-01 (#4; nguồn trong `wattprint-backend/docs/legal/basis.md`), storytelling/tác động xã hội ở landing (#10), tên thiết bị REFIT giữ tiếng Anh gốc (#18).
- Bỏ khỏi phạm vi: mở rộng phép đo chatbot (#2), tối ưu token (#5), guard prompt-injection đo tỉ lệ chặn (#15) vì cần đo bằng gọi mô hình thật; agent thao tác trên web (#6); test sinh tự động, ảnh. Mốc đo chatbot đã có ở wattprint-backend `docs/wappi/eval.md`.
- Đóng: hiệu năng mobile landing và dashboard (#8): đo lại 2026-11-26, vi và en như nhau (Lighthouse mobile 74–77), chênh vài điểm giữa các lần là nhiễu; chưa thay đổi nào chứng minh cải thiện.
- Không làm: sidebar và page header sang Hairline (#9): `PageHeader`/`Sidebar` của Hairline không chứa Weather, Stepper, phần ghim hiện có, đổi sẽ mất chức năng.

### Chi tiết các mục cũ

- 2026-11-22 (docs/work/2026-11-21-ai-forecast-anomaly, R1 minors and accepted limits; T02 2026-11-23: skipped,
  the forecast module is being worked on by someone else):
  - The usage model still loses its backtest on House 2 (MAPE 14.8 % vs the weekday average's 9.3 %; House 5 now
    wins 5.3 % vs 7.0 %, docs/work/2026-11-24-expect-mean-centre); there the bill forecast falls back to the
    weekday method (`trusted()`). P10–P90 coverage 35–65 % against a 72–88 % target: misses lean upward, a drift
    the frozen 7-day level does not follow (a block bootstrap and the L2 centre did not close it). Pay: a level
    that follows drift, more NILM history.
  - Weak weather response: a −8 °C cold spell raises 3 days' expectation by ~4 % while the simulated heater adds
    ~13 kWh/day; the 7-day level absorbs the season. Pay: with the item above.
  - NILM backfill was cut (House 2 has 170 older days, House 5 none); `presence` is left out where unknown.
  - `refresh_home` ~1.7 s per modelled home per hour, run serially in the insight worker: measure before more
    than a few hundred homes have a model.
- 2026-11-23 (docs/work/2026-11-23-device-ai, change 1):
  - Only 5 of 18 device models beat the weekday-hour mean (D1 runs for those); human-driven devices (dishwasher,
    kettle) lose. Pay: with a better device model (run-count features) in change 2.
  - A run ending between the last analysed time before midnight and midnight is never judged (missed, never wrong);
    during NILM catch-up a whole day can be skipped. Pay: keep a "judged up to" mark per home.
- 2026-11-24 (docs/work/2026-11-24-savings-plan; change 2 moved plans to the backend, frozen hourly):
  - The expected-usage model still under-predicts by 0.8–1.9 kWh/day out of sample (was 2.9–3.7 before the L2
    centre, docs/work/2026-11-24-expect-mean-centre): the drift above. Plans add that mean back
    (`tb_savings_plan.bias`). Pay: with the coverage item above.
  - The advice range reuses the device forecast's error %; the always-on default cut is a quarter of the load
    (`shortcut:` in `features/plan/math.ts`). Pay: when real plans show what is usual.
- 2026-11-24 (docs/work/2026-11-23-device-ai, change 2, R1 Minors):
  - The weekday fallback's 4-week history keeps demo-event hours (`echo_run`), which training and the holdout drop.
  - `/billing/devices/forecast` is cached per home and hour in each API process (`_CACHE`, shortcut); move it to the
    insight worker's hourly job when there are more than a few dozen homes.
- 2026-11-24 (change 3, explanation, R1 Minors):
  - The usual sums a day's known hours (days with 22+) and keeps demo-event hours; the model's past covers all 24 hours
    of all 28 days, so NILM gaps and scenario windows land in "other". Pay: mask both alike (`excluded_hours`).
  - "Days off" before can be fractional (one holiday in 28 days: 2,25 a week).
  - The sun line's direction comes from radiation alone, while its share also holds cloud cover and day length.
  - The model's past factor shares and level average all 28 days while `model_past` and the usual count measured
    days only: a NILM gap in a cold week moves the temperature share's past and the trend absorbs it. Last week's
    temperature averages all 7 days though the level averages its full-coverage days. Pay: one mask of measured days.
  - The trend line's weather gate (`TEMP_RESPONSE_R`) checks the shape of a device's temperature shares, not their size:
    a device with a tiny but temperature-shaped share can still read "last week was also warmer" (a fact, no cause
    claimed). Pay: also require the implied kWh to reach 5 % of the usual. (R2 Minor)
  - NILM's runs are fragmented and noisy (REFIT dishwashers: ~260 "runs" in 4 weeks, 0.1 kWh each). Advice joins
    pieces within 60 min and ignores joined runs under 300 Wh (`PROGRAM_MIN_WH`, shortcut); change 1's D2 long run
    and D3 odd hour still judge the raw pieces. Pay: join runs into programs once, in `refresh_cycles`.

Deliberate scale limits stay as `shortcut:` comments in the code, each with its trigger
(wattprint-backend: SSE polling, per-process copilot rate counts, per-process demo guest rate windows
(`auth/services/demo.py` `_quota`), pattern-only privacy, hourly
bill recompute, CPU
torch index, on/off thresholds from the NILM bundle; wattprint-web: the Hairline `action-receipt` type exclusion).

### NILM datasets and demo homes (2026-11-24)
- `shortcut:` ENERTALK `EXCESS_W = 100` is one fixed margin for the Issues flag (`scripts/enertalk_to_refit.py`); upgrade when a per-device meter error is known.
- `shortcut:` `FP_GAIN`, `W_MAX`, `EXCL_GAIN` in `dataset/research_v4/onoff_v4.py` are untuned; the variants gave no gain, so tune only if that line of work resumes.
- `shortcut:` Plegma's summer-time repeated hour keeps two rows per local time, once a year (`scripts/plegma_to_refit.py`).
- The expected-usage model has little history for the two new homes (120 and 30 days: only a short recording exists
  at the right season): its forecasts there stay weak until the recording has looped. Pay: a longer house, or accept.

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

## SOA migration debt (wattprint-fastapi, M2, 2026-12-02)
- Container and worker diagrams (`architecture-containers.svg`, `architecture-workers.svg`) still show insight sending mail and no Envoy/RabbitMQ/notification: redraw at M5 when containers are final.
- `/health` for insight, nilm and replay workers: M5.4.
- First green GitHub CI run of the `test` job not yet confirmed (`gh run list`).
- `/internal/authz` runs two queries (consents, demo flag) that no service reads: drop at M4 if still unread (`shortcut:` in code).
- `tb_outbox` rows are never pruned; `consume` handles one message at a time (fine at demo load; revisit with prefetch > 1).
- Notification revision downgrade/upgrade round trip (`-m migrations`) not run.
- OpenAPI JSON and `docs/course` still list moved routes: M7.
- Sender gives up on a parent after 5 non-outage errors without a spec; lease (60 s) is safe only with one notification process.
- Event published just before account deletion can recreate a notification row after erase: closed by the M3.3 saga or a user-existence check at send time.
- `X-Missing-Services` is not in CORS `expose_headers`; browsers cannot read it cross-origin.
- Retention test flake (passes alone, unexplained).
- Tables `tb_user_preference`, `tb_notification_log` in the main DB are dropped at M5.4.
- `DELETE /users/me` can now answer 202 `{saga_id}` (saga not finished in 8 s); the web (`features/auth/server.ts`) still waits for 204 only.
- M3 (backend): `STALE` (15 min) in core `app/common/erase.py` and the 60 s sweeper for ORPHAN/EXPIRING guests are shortcuts; no concurrency test for the join-vs-delete advisory lock; `scripts/eval_wappi.py`, `wappi_eval.py`, `seed_demo_plans.py` read members by raw SQL until M5.

## M4 (2026-12-03)
- `wattprint_common.claims` is signed but nothing verifies it until M6.2; text2sql still uses the energy-minted scope token and reads `copilot_ro` (temporary path, removed at M6.4).
- `ctx.report` progress of long energy tools is dropped (`shortcut:` NDJSON streaming if users miss it); `create_watch` dedupe not checked beyond the idempotency key.
- `copilot_service/idempotency.py` copies core's erase helper until M5; `scripts/eval_wappi.py` imports both services (EXEMPT in check_boundaries).
