# Away-period bands on energy history charts (T21)

Lane: M (feature inside `features/energy`, Hairline chart patches, and statistics/device pages; no `riskyPaths`).
Base: `56bfbb4769da56b3476fa732d0fff62b3056b7c7`

## Goal & Problem

Show detected away periods (`GET /api/v1/energy/away?since=<aware datetime>&until=<aware datetime>`) as calm shaded bands behind the series on energy history charts so homeowners understand standby-only stretches without mistaking them for normal usage or meter dropouts.

## Contract

- Endpoint (from `wattprint-fastapi/docs/course/soa/api/openapi-energy.json`):
  `GET /api/v1/energy/away?since=<ISO aware datetime>&until=<ISO aware datetime>` (window <= 90 days; naive datetimes return 422).
- Response: `Array<{ start: string, end: string, kind?: "away", confidence: number (0..1) }>`. Unknown fields ignored by Zod.
- Whole local days for members who see days only (`detail === "daily"`).

## Requirements

1. Server-side fetch in `features/energy/server.ts` (`fetchAway`) + `React.cache`-deduped `getAwayPeriods` in `features/energy/queries.ts` (90-day window `[now - 90d, now]`).
2. Missing or failed away request returns `[]` (logged, `unstable_rethrow` preserved for redirects) so an outage hides only the band and never errors the chart.
3. Band geometry (`features/energy/away.ts`): clips periods partly outside the visible range, merges overlapping/adjacent clipped bands, returns `[]` when none overlap; maps daily bar charts (`ComboChart`) to fractional slot positions `[from, to]`.
4. UI on energy history charts (`PowerChart`, `CycleCompare`, `Standby`, `DailyTrend`, `DeviceDays`):
   - Calm shaded band drawn behind the line/bars using semantic tokens only (`bg-muted/80`, `border-border`, `text-muted-foreground`), working in light and dark mode.
   - Short clamped label (`Vắng nhà` / `Away`, i18n keys `energy.away.label` in `vi` + `en`) readable at 375 px.
   - Plain one-line note under the chart only when the visible range contains an away period (`energy.away.note`: `Nhà chạy ở mức chờ, không tính vào mức dùng thường lệ.` / `Home ran on standby; left out of usual usage.`).
5. Hairline `TrendChart` and `ComboChart` changes go through `packages/ui/hairline/patch.mjs` and are documented in `docs/design-system.md`.
6. Tests for Zod parsing, query fallback, and band clipping/geometry.

## Addendum: plan charts (added after R1)

The first commit also reached the savings plan (`PlanDay.away`, `features/plan/math.ts`, `plan-progress`, `plan-record`, greyed `muted` combo bars). This was missing from the scope above.

Reason: the backend's plan progress already leaves away days out of the savings and the measured-day count. The client must not add them back: away days are drawn greyed and shaded, and `ComboChart` leaves them out of its total, daily average, best and quietest day and the "over N days" texts (counted days only). The note under a plan chart says the days are left out of the savings (`energy.away.planNote`), not of "usual usage", which is the energy-history wording.

Optional data: `fetchAway` aborts after 2 s (`AWAY_TIMEOUT_MS`), so a hung away endpoint shows no bands instead of holding the charts on skeletons.
