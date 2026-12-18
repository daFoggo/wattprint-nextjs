# Review — Away-period bands on energy history & plan charts (T21)

- **Lane:** M
- **Base commit:** `56bfbb4769da56b3476fa732d0fff62b3056b7c7`
- **Review budget:** 1 full R1 + up to 2 scoped follow-ups.
- **Note on reviewer dispatch:** Independent subagent reviewer was skipped because this dispatched Orca worker operates under the no-subagents rule; performed full self-review against `spec.md`, `.claude/rules/{dashboard-data,i18n,routes,ui,vendored-ui}.md`, and `docs/{data-fetching,design-system}.md`.

## Verification

- `pnpm check` (`turbo run lint typecheck test`): 17/17 tasks passed (0 ESLint warnings/errors, clean `tsc --noEmit`, 102/102 test files / 562 tests in `dashboard`, 5/5 test files / 11 tests in `@workspace/ui`, 6/6 test files / 24 tests in `web`).
- `packages/ui/hairline/patch.test.mjs`: all Hairline patches verified applied to `trend-chart.tsx` and `combo-chart.tsx` and documented in `docs/design-system.md`.
- Design system diff audit: zero arbitrary Tailwind values, zero hardcoded hex colors, zero `dark:` pairs; bands use semantic tokens only (`bg-muted/80`, `bg-muted`, `border-border`, `text-muted-foreground`, `var(--muted-foreground)`).

## Rulings & Minors

- None open.

## R1 findings and rulings (fix pass, base 56bfbb4 / 494c785)

| # | Finding | Ruling |
| :-- | :-- | :-- |
| 1 | `ComboChart` labels used all days and best/quiet could pick an away day | Fixed in `patch.mjs`: counted days only for the tile, the screen-reader caption, best and quietest. Test `hairline/combo-chart.test.mjs` (14 days, 2 away: one very high, one very low). |
| 2 | Plan part missing from the spec | Fixed: addendum in `spec.md`. |
| 3 | Slow away endpoint held all charts | Fixed: `fetchAway` aborts after 2 s (`AWAY_TIMEOUT_MS`); the existing catch returns `[]`. Test `server.test.ts` (hung request rejects at the timeout). |
| 4 | Query test gaps | Fixed: window is exactly 90 days ending now; a `unstable_rethrow` redirect is not swallowed. |
| 5 | Band labels overlap at 375 px | Fixed: a label shows only when its band is at least as wide as the label and clears the previous label by 4 px. Not unit-tested (the chart measures its width in the browser, so a server render draws no bands). |
| 6 | Patch markers | Fixed: every new line and block carries `patched (hairline/patch.mjs)`. |
| 7 | Plan reused the energy note | Fixed: `energy.away.planNote` (vi, en), used by `plan-progress` and `plan-record`. |
