# Handoff (2026-12-04)

Lane L, built and reviewed (see review.md). Committed locally, not pushed. Bases: nextjs a5fcd51, fastapi d03e211.
Later fixes (36px controls, keycloak-theme generic pages, e2e consent step) came after the review and were not reviewed.

Verify on the final nextjs tree: 17/17 tasks, skills and routing diffs clean. Theme JAR built and loaded.

Checked live (Chrome, localhost):
- Privacy page: demo viewer, homeless account, export, `?export=failed` alert, light theme.
- Account tab: 36px buttons, name change, password change cancel, 2FA page, session console, delete-account confirm dialog (cancelled).
- Keycloak: sign-in, register, verify email, forgot password.

Open for the owner:
- Delete-account was not run to the end; `delete.uitest@wattprint.test` is a disposable local account for it.
- Flows that need an owner with a home (erase history date picker, home settings form) were not checked live.
- The verify-email link underline was built but not looked at in the browser.
- e2e suite not run.
