import "server-only"

import { cache } from "react"
import { cacheLife, cacheTag } from "next/cache"
import { getLocale } from "next-intl/server"
// eslint-disable-next-line no-restricted-imports -- redirects to /auth/expired, a route handler outside [locale] (docs/internationalization.md)
import { forbidden, redirect } from "next/navigation"

import { authConfig } from "@workspace/auth/config"
import { can, type AccountPermission } from "@workspace/auth/permissions"

import { SESSION_EXPIRED_PATH } from "@/config/routes"

import { getAuthProvider, type Calendar, type Session } from "./auth"

export type { Calendar, Session }

/**
 * Data Access Layer entry point. `"use cache: private"` (not React `cache`, which each cache scope
 * isolates) so every query's private scope joins one session read per request, and the read
 * (cookies + the SDK's `Date.now()` expiry check) can run in the per-session App Shell.
 * Never stored on the server across production requests.
 */
export const SESSION_TAG = "session"

export async function getSession(): Promise<Session | null> {
  "use cache: private"
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 })
  cacheTag(SESSION_TAG)
  const provider = await getAuthProvider()
  return provider.getSession()
}

/** The route that clears the session, told the page's language (it has no `[locale]`; see i18n/cookie-locale.ts). */
export async function sessionExpiredPath() {
  return `${SESSION_EXPIRED_PATH}?locale=${await getLocale()}`
}

/** Call close to the data (queries, actions), not in layouts. */
export const verifySession = cache(async (): Promise<Session> => {
  const session = await getSession()
  if (!session) redirect(await sessionExpiredPath())
  return session
})

/**
 * The signed-in session for an account permission, else the nearest forbidden.tsx (403). Every signed-in user holds
 * `account:view`; permissions inside a home need the home role from the backend: check `can(home, ...)`
 * after `getHome()` (features/home/queries.ts), or use a query that checks it (`getMembersToManage`). Call in the page or action that needs it, not in a layout.
 */
export const requirePermission = cache(
  async (permission: AccountPermission): Promise<Session> => {
    const session = await verifySession()
    if (!can(null, permission)) forbidden()
    return session
  }
)
/**
 * `requirePermission` for Route Handlers under `/api`: a `fetch()` cannot follow a redirect to a page, so an expired
 * session is 401 JSON and a missing permission 403 JSON (`{ code, detail }`, the shape `failure()` also uses).
 * The handler returns the `Response` as is: `if (auth instanceof Response) return auth`.
 */
export async function requireApiPermission(
  permission: AccountPermission
): Promise<Session | Response> {
  const session = await getSession()
  if (!session)
    return Response.json(
      { code: "unauthorized", detail: "Session expired" },
      { status: 401 }
    )
  if (!can(null, permission))
    return Response.json(
      { code: "forbidden", detail: "Forbidden" },
      { status: 403 }
    )
  return session
}

/**
 * For sensitive actions (change password, delete account, payments): also confirms with
 * the identity system that the session was not revoked. Costs a network round trip.
 * Call it from a Server Action or Route Handler: some providers rotate the session cookies here.
 */
export const verifySessionFresh = cache(async (): Promise<Session> => {
  const provider = await getAuthProvider()
  const session = await provider.verifySessionFresh()
  if (!session) redirect(await sessionExpiredPath())
  return session
})

/**
 * After a Server Action changes data the provider copies into the token (`Session.calendar`):
 * reissues the token so the next request reads the new values. No-op for providers without it.
 */
export async function refreshSessionClaims(): Promise<void> {
  const provider = await getAuthProvider()
  await provider.refreshSession?.()
}

/** This app's client secret: the backend makes demo guests only for a caller that sends it. */
export function demoGuestSecret(): string {
  return authConfig.KEYCLOAK_CLIENT_SECRET
}
