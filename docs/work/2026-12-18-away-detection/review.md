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
