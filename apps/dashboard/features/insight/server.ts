import "server-only"

import { z } from "zod"

import { apiFetch, apiResponse } from "@/lib/http"

import { ALERT_PAGE_SIZE, parseTotal } from "./alert-page"
import {
  AlertSchema,
  CohortSchema,
  WatchSchema,
  type WatchCreate,
} from "./schemas"

export async function fetchCohort(token: string) {
  return CohortSchema.parse(await apiFetch("/insights/cohort", { token }))
}

/** One page of alerts and the total across pages (the backend's `X-Total-Count`). */
export async function fetchAlerts(
  token: string,
  page: number,
  status?: "open"
) {
  const res = await apiResponse(
    `/insights/alerts?limit=${ALERT_PAGE_SIZE}&offset=${(page - 1) * ALERT_PAGE_SIZE}${status ? `&status=${status}` : ""}`,
    { token, headers: { Accept: "application/json" } }
  )
  return {
    alerts: z.array(AlertSchema).parse(await res.json()),
    total: parseTotal(res.headers.get("X-Total-Count")),
  }
}

export async function acknowledgeAlert(token: string, id: string) {
  await apiFetch(`/insights/alerts/${encodeURIComponent(id)}`, {
    token,
    method: "PATCH",
    body: JSON.stringify({ status: "acknowledged" }),
    headers: { "Content-Type": "application/json" },
  })
}

export async function sendAlertFeedback(
  token: string,
  id: string,
  verdict: string
) {
  await apiFetch(`/insights/alerts/${encodeURIComponent(id)}/feedback`, {
    token,
    method: "POST",
    body: JSON.stringify({ verdict }),
    headers: { "Content-Type": "application/json" },
  })
}

export async function fetchWatches(token: string) {
  return z
    .array(WatchSchema)
    .parse(await apiFetch("/insights/watches", { token }))
}

export async function createWatch(token: string, body: WatchCreate) {
  return WatchSchema.parse(
    await apiFetch("/insights/watches", {
      token,
      method: "POST",
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json" },
    })
  )
}

export async function cancelWatch(token: string, id: string) {
  await apiFetch(`/insights/watches/${encodeURIComponent(id)}`, {
    token,
    method: "DELETE",
  })
}
