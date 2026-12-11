import "server-only"

import { cookies } from "next/headers"
import { getLocale } from "next-intl/server"
// eslint-disable-next-line no-restricted-imports -- redirects to Keycloak (external) or a getPathname({ locale }) path (docs/internationalization.md)
import { redirect } from "next/navigation"

import { OAUTH_CALLBACK_PATH, SIGN_IN_PATH } from "@/config/routes"
import { getPathname } from "@/i18n/navigation"
import { getAuthProvider } from "@/lib/auth"
import { publicEnv } from "@/lib/env.public"

/**
 * Sends the browser to Keycloak in the page's language. With `provider` Keycloak goes straight to that identity
 * provider; without it, it shows its login page (the WattPrint theme: email + password, Google beside it).
 * `reauth` forces a fresh sign-in (`prompt=login&max_age=0`). An expected provider error lands back on sign-in.
 */
export async function startSignIn(options: {
  provider?: string
  action?: string
  reauth?: boolean
}): Promise<never> {
  const auth = await getAuthProvider()
  const locale = await getLocale()
  // The OAuth callback has no `[locale]`: it reads this to land back in the same language.
  const cookieStore = await cookies()
  cookieStore.set("NEXT_LOCALE", locale, { path: "/", sameSite: "lax" })
  let url: string | undefined
  try {
    url = await auth.oauth.start(
      `${publicEnv.NEXT_PUBLIC_APP_URL}${OAUTH_CALLBACK_PATH}`,
      { ...options, locale }
    )
  } catch (error) {
    if (!auth.isExpectedError(error)) throw error
  }
  redirect(url ?? `${getPathname({ href: SIGN_IN_PATH, locale })}?error=oauth`)
}
