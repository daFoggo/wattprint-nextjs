# Plan: account & privacy

Base: nextjs a5fcd51, fastapi d03e211 (clean). Build inline.

| # | Task | Files | Proof |
|---|---|---|---|
| 1 | Name sync (R5) | account `services/user.py` | new tests in `test_api.py`, red first |
| 2 | `kc_action` in auth start; callback return (R4) | `packages/auth/src/{types.ts,keycloak/*}`, `app/auth/callback/route.ts`, `config/routes.ts`, `features/auth/{actions,schemas}.ts` | unit tests: authorization URL, return path |
| 3 | Settings layout + tabs | `settings/layout.tsx`, `settings/_components/settings-tabs.tsx`, routes, i18n | e2e smoke routes |
| 4 | Nhà tab with household | settings page, move Members/JoinHome | live |
| 5 | Account tab; slim user menu (R2, R3) | `settings/account/page.tsx`, `session-nav.tsx`, `delete-account.tsx` | live |
| 6 | Notifications tab (R6, R7) | `settings/notifications/*`, alerts page, home-settings (weekly leaves) | live |
| 7 | Privacy tab without a home; export (R1, R8) | privacy page, queries, `settings/privacy/export/route.ts`, `features/privacy/export.ts` | unit test of the export assembly |
| 8 | Remove dead code/strings, update docs that name old places | | `pnpm check`, grep |

Standards: next-mono-base, design-system, hairline-ui (no edits to vendored hairline), vercel-react-best-practices.
Risks: auth riskyPaths (task 2, 5); Keycloak action pages fall back to the generic themed page.
