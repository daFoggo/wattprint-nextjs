import "server-only"

import { io } from "next/cache"
import { unstable_rethrow } from "next/navigation"
import { cache } from "react"

import { requirePermission } from "@/lib/dal"

import { fetchInbox } from "./server"

/** The inbox and the instant it was read, for the day groups (the clock is read at request time, after `io()`). */
export const getInbox = cache(async () => {
  const { accessToken } = await requirePermission("account:view")
  const rows = await fetchInbox(accessToken)
  await io()
  return { rows, now: Date.now() }
})

/**
 * Unread rows for the sidebar badge. A failed read is no badge, logged: the count only decorates a link, and the
 * notification service being down must not break the sidebar (.claude/rules/dashboard-data.md, exceptions).
 */
export const getUnreadCount = cache(async () => {
  try {
    const { rows } = await getInbox()
    return rows.filter((row) => row.read_at === null).length
  } catch (error) {
    unstable_rethrow(error) // a redirect (no session) still redirects
    console.error("inbox count failed", error)
    return 0
  }
})
