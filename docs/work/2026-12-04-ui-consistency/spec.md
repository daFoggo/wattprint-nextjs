# UI consistency pass (after the account-privacy review)

Goal: finish the UI polish that followed the account-privacy and action-buttons changes. Lane M, base `6ea44bf`.

Requirements:

1. Controls on one row share one height (36px by default); action buttons keep their intent hierarchy and icons.
2. Hairline strings the dashboard shows or announces are Vietnamese in the Vietnamese UI, and unchanged in English.
3. Vendored files change only through `packages/ui/hairline/patch.mjs`; `pnpm hairline` stays idempotent, also on a CRLF checkout.
4. Keycloak generic pages keep list markers, checkbox spacing and visible links.
5. Action button components live in `apps/dashboard/components/shared` (one app uses them).

Areas of concern:

- A patch whose `from` overlaps another patch's `to` on the same file can break a fresh install even though the committed tree passes: applying all patches in order to pristine upstream must give the committed files.
- `apply()` normalises CRLF to LF before matching.
