import createIntlMiddleware from "next-intl/middleware"

import { routing } from "@/i18n/routing"

/** `/en/...` stays English, any other path is served from `/vi/...` (next-intl). */
export default createIntlMiddleware(routing)

export const config = {
  // Not the dashboard's paths (DASHBOARD_PATHS in next.config.ts; Next needs a literal here, multi-zone.test.ts keeps them in step), nor files.
  matcher: [
    "/((?!api|_next|_vercel|dashboard-static|(?:en/)?(?:sign-in|forgot-password|dashboard|auth)(?:/|\\.segments|$)|.*\\..*).*)",
  ],
}
