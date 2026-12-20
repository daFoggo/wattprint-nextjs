import "server-only"

import { cacheLife } from "next/cache"
import { cache } from "react"

import { requirePermission } from "@/lib/dal"
import { isNoHome } from "@/lib/errors"

import { fetchHome, fetchPreferences, fetchProvinces } from "./server"

/** The account's home and its role in it, fresh per request. Null when the account has no home. */
export const getHome = cache(async () => {
  const { accessToken } = await requirePermission("account:view")
  return fetchHome(accessToken).catch((error: unknown) => {
    if (isNoHome(error)) return null
    throw error
  })
})

/** A demo visitor: the backend refuses its writes to the home, so the pages leave out their controls. */
export const isDemoViewer = async () => (await getHome())?.role === "viewer"

/** Only the owner may change the home (its province, say), as in the app; members and demo viewers may not. */
export const isHomeOwner = async () => (await getHome())?.role === "owner"

/** The home and this account's choices, fresh per request. Null when the account has no home. */
export const getHomeSettings = cache(async () => {
  const { accessToken } = await requirePermission("account:view")
  const [home, preferences] = await Promise.all([
    getHome(),
    fetchPreferences(accessToken),
  ])
  return home && { home, preferences }
})

/** What this account is told about; it has these with or without a home. */
export async function getPreferences() {
  const { accessToken } = await requirePermission("account:view")
  return fetchPreferences(accessToken)
}

/** The 34 province-level units: reference data, the same for everyone. */
export async function getProvinces() {
  "use cache"
  cacheLife("days")
  return fetchProvinces()
}
