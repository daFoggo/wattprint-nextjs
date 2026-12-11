import "server-only"

import { cache } from "react"
import { cacheLife, io } from "next/cache"

import { requirePermission } from "@/lib/dal"

import type { Account, AccountSession, DemoHome } from "./schemas"
import { fetchAccount, fetchDemoHomes, fetchSessions } from "./server"

/** Public and the same for everyone; cached for the hour (a throw is not cached). */
async function cachedDemoHomes() {
  "use cache"
  cacheLife("hours")
  return fetchDemoHomes()
}

/**
 * The seeded demo homes, public (no session). The demo button is optional: when the backend is down
 * it is left out and the other sign-in buttons still work, so a failure becomes no homes, logged.
 */
export async function getDemoHomes(): Promise<DemoHome[]> {
  // At request time only: a failed fetch inside a cache scope fails the whole prerender, caught or not (no backend
  // at build in CI). The list still comes from the hour's cache.
  await io()
  try {
    return await cachedDemoHomes()
  } catch (error) {
    console.error("demo homes unavailable", error)
    return []
  }
}

/** Current user's account security state from Keycloak via the account service, deduped per request. */
export const getAccount = cache(async (): Promise<Account> => {
  const { accessToken } = await requirePermission("account:view")
  return fetchAccount(accessToken)
})

/** Active Keycloak sessions of the current user, deduped per request. */
export const getSessions = cache(async (): Promise<AccountSession[]> => {
  const { accessToken } = await requirePermission("account:view")
  return fetchSessions(accessToken)
})
