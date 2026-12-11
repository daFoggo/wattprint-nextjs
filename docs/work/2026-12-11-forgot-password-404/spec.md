# /forgot-password 404 on the landing domain, password dialog width

Lane M (bug fix).

- Goal: https://wattprint-web.vercel.app/forgot-password opens the dashboard's forgot-password page, as /en/forgot-password already does.
- Cause: apps/web/proxy.ts matcher lists the dashboard paths by hand and lacks forgot-password, so next-intl takes /forgot-password, serves /vi/forgot-password from the landing and 404s before the multi-zone rewrite.
- Requirements:
  1. The landing proxy matcher skips every path that next.config.ts rewrites to the dashboard (sign-in, forgot-password, dashboard, auth, with en/ and .segments).
  2. A test fails if a rewritten dashboard path is matched by the proxy again (Next needs the matcher as a literal, so the list cannot be shared).
  3. The change-password dialog is wide enough that the strength label morphing to "Trung bình" does not flash a scrollbar (user request: make the dialog larger).
- Areas of concern: the test imports proxy.ts with next-intl/middleware mocked and adds the `@` alias to the web vitest config.
