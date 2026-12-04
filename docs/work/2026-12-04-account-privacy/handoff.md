# Handoff (2026-12-04)

Lane L, built and reviewed (see review.md). Committed locally, not pushed. Bases: nextjs a5fcd51, fastapi d03e211.
Later fixes (36px controls, keycloak-theme generic pages, e2e consent step) were reviewed afterwards: ../2026-12-04-ui-consistency/review.md.

Verify on the final nextjs tree: 17/17 tasks, skills and routing diffs clean. Theme JAR built and loaded.

Checked live (Chrome, localhost):
- Privacy page: demo viewer, homeless account, export, `?export=failed` alert, light theme.
- Account tab: 36px buttons, name change, password change cancel, 2FA page, session console, delete-account confirm dialog (cancelled).
- Keycloak: sign-in, register, verify email, forgot password.

Checked live later the same day: delete account end to end (a disposable local account), erase-history date picker (not executed), home settings form, province combobox, notifications tab.

Not checked:
- Erase history was not executed.
- The verify-email link underline was not looked at in the browser.
- e2e suite not run (the owner asked for no Playwright).

Local test data left in the dev databases: home "Nhà test UI" (id `01a241cd-8813-7ded-a13b-e52b584a96a4`), owned by the local test account.
