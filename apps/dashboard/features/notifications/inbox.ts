import {
  ALERTS_PATH,
  BILL_PATH,
  COPILOT_PATH,
  PLAN_PATH,
  STATISTICS_PATH,
} from "@/config/routes"
import { DAY, localDate } from "@/lib/time"

import type { Notification } from "./schemas"

export const GROUPS = ["today", "yesterday", "older"] as const
export type Group = (typeof GROUPS)[number]

/** Rows by Vietnam day, keeping the backend's newest-first order; empty groups are left out. */
export function inboxGroups(rows: Notification[], now: number) {
  const today = localDate(now)
  const yesterday = localDate(now - DAY)
  const groups = new Map<Group, Notification[]>()
  for (const row of rows) {
    const day = localDate(Date.parse(row.created_at))
    const group: Group =
      day === today ? "today" : day === yesterday ? "yesterday" : "older"
    groups.set(group, [...(groups.get(group) ?? []), row])
  }
  return GROUPS.flatMap((group) => {
    const items = groups.get(group)
    return items ? [{ group, items }] : []
  })
}

const PATHS: Record<string, string> = {
  alerts: ALERTS_PATH,
  bill: BILL_PATH,
  plan: PLAN_PATH,
  stats: STATISTICS_PATH,
  wappi: COPILOT_PATH,
}

/** Where a row leads (the app's `knownNotificationRoute`); null when it has nowhere to go and opens in place. */
export function notificationHref(row: Notification) {
  // hasOwn: a target such as "toString" must not reach the object prototype.
  const path =
    row.target && Object.hasOwn(PATHS, row.target) ? PATHS[row.target] : null
  if (!path) return null
  return row.target === "wappi" && row.conversation_id
    ? `${path}?conversation=${encodeURIComponent(row.conversation_id)}`
    : path
}

/** Whether a row was sent in the current Vietnam calendar year (older rows from another year show the year). */
export const sameYear = (createdAt: string, now: number) =>
  localDate(Date.parse(createdAt)).slice(0, 4) === localDate(now).slice(0, 4)
