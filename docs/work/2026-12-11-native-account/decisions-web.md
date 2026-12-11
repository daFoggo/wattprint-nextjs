# Decisions: Stage 2, Web (native account settings)

1. **`startSignIn` moved to `apps/dashboard/features/auth/start-sign-in.ts` (`server-only`) instead of exporting it from `"use server"` `actions.ts`.**
   - Why: every export of a `"use server"` module is a public Server Action callable from the browser. Sharing `startSignIn` between `actions.ts` and `account-actions.ts` via a `server-only` helper keeps arbitrary `provider`/`action`/`reauth` parameters private to server code.
2. **Hairline text localization patches added for `code-input.tsx`, `inline-edit.tsx`, and `relative-time.tsx`.**
   - Why: `.claude/rules/vendored-ui.md` requires any new visible built-in English string in vendored Hairline components to go through `packages/ui/hairline/patch.mjs` (`useHairlineText()`) and `packages/ui/src/lib/hairline-messages.ts`, so Vietnamese users never see untranslated English labels (`"Verified"`, `"Resend code"`, `"min ago"`, `"Saved"`).
3. **`"forgot-password"` added to `DASHBOARD_PATHS` in `apps/web/next.config.ts`.**
   - Why: `.claude/rules/routes.md` requires every new top-level dashboard route to be listed in the multi-zone rewrite prefix so `/forgot-password` and `/en/forgot-password` resolve behind `apps/web` instead of 404ing.
4. **Danger tile (`DeleteAccountRow`) hidden for demo guests on `settings/account`.**
   - Why: the plan's Global Constraints specify that guests (`@guest.wattprint.local`) receive 403 `guest_account` on `DELETE /users/me` and auto-delete after 24 hours. Hiding the tile avoids showing a non-functional delete flow to demo guests, while `deleteAccountAction` still refuses guests server-side.
5. **Normalized `\r\n` to `\n` in `packages/ui/hairline/patch.test.mjs`.**
   - Why: `patch.mjs` already normalizes CRLF to LF for Windows checkouts (`a1ccb0a`), but line 33 of `patch.test.mjs` read `date-picker.tsx` raw, causing `pnpm check` to fail on a fresh Windows worktree checkout with `core.autocrlf=true`.
