import "server-only"

import { cache } from "react"

import { requirePermission } from "@/lib/dal"
import { ApiError } from "@/lib/errors"

import { fetchAlerts, fetchCohort, fetchWatches } from "./server"

/**
 * This home against similar homes over the last 30 whole days. Null while fewer than 10 homes can be compared
 * (the backend's 404) or this home's meter missed too much of the window to compare fairly.
 */
export const getCohort = cache(async () => {
  const { accessToken } = await requirePermission("account:view")
  const cohort = await fetchCohort(accessToken).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  })
  return cohort?.kwh == null ? null : { ...cohort, kwh: cohort.kwh }
})

/** One page of the home's alerts (unresolved first, then newest first) and the total; null without a home (the backend's 404). */
export const getAlertPage = cache(async (page: number, status?: "open") => {
  const { accessToken } = await requirePermission("account:view")
  return fetchAlerts(accessToken, page, status).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  })
})

/** The latest alerts: the first page. */
export const getAlerts = async () => (await getAlertPage(1))?.alerts ?? null

/** The alerts this user set in their home, active first; null without a home. Read fresh: Wappi sets them too. */
export const getWatches = cache(async () => {
  const { accessToken } = await requirePermission("account:view")
  return fetchWatches(accessToken).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  })
})
