import "server-only"

import { z } from "zod"

import { ApiError } from "@/lib/errors"
import { apiFetch } from "@/lib/http"

import {
  ActivitySchema,
  AwayPeriodSchema,
  DeviceApiSchema,
  DeviceDetailApiSchema,
  ExpectedHourSchema,
  OverviewSchema,
  SeriesPointSchema,
} from "./schemas"

export async function fetchOverview(token: string) {
  return OverviewSchema.parse(await apiFetch("/energy/overview", { token }))
}

/** How finely the owner lets this account see the home (R4.3). */
export async function fetchDetail(token: string) {
  return z
    .object({ detail: z.enum(["full", "daily"]) })
    .parse(await apiFetch("/homes/current", { token })).detail
}

export async function fetchSeries(
  token: string,
  since: Date,
  until: Date,
  maxPoints: number
) {
  const query = new URLSearchParams({
    since: since.toISOString(),
    until: until.toISOString(),
    max_points: String(maxPoints),
  })
  return z
    .array(SeriesPointSchema)
    .parse(await apiFetch(`/energy/series?${query}`, { token }))
}

export async function fetchDevices(token: string) {
  return z
    .array(DeviceApiSchema)
    .parse(await apiFetch("/energy/devices", { token }))
}

/** Null when the home has no such device (the backend's `device_not_found`). */
export async function fetchDevice(token: string, id: string) {
  try {
    return DeviceDetailApiSchema.parse(
      await apiFetch(`/energy/devices/${encodeURIComponent(id)}`, { token })
    )
  } catch (error) {
    const body = error instanceof ApiError ? error.body : undefined
    if ((body as { code?: string } | undefined)?.code === "device_not_found")
      return null
    throw error
  }
}

export async function fetchActivity(token: string) {
  return z
    .array(ActivitySchema)
    .parse(await apiFetch("/energy/activity", { token }))
}

export async function fetchExpected(token: string, from: Date, to: Date) {
  const query = new URLSearchParams({
    from: from.toISOString(),
    to: to.toISOString(),
  })
  return z
    .array(ExpectedHourSchema)
    .parse(await apiFetch(`/expected?${query}`, { token }))
}

/** The bands are optional: past this a hung request is dropped (the caller shows none) rather than holding the charts. */
export const AWAY_TIMEOUT_MS = 2000

export async function fetchAway(token: string, since: Date, until: Date) {
  const query = new URLSearchParams({
    since: since.toISOString(),
    until: until.toISOString(),
  })
  return z
    .array(AwayPeriodSchema)
    .parse(await apiFetch(`/energy/away?${query}`, {
      token,
      signal: AbortSignal.timeout(AWAY_TIMEOUT_MS),
    }))
}
