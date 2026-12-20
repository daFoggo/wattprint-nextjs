"use server"

import { refresh } from "next/cache"
import { z } from "zod"

import { requirePermission } from "@/lib/dal"
import { isExpectedDataError } from "@/lib/errors"

import { markAllRead, markRead } from "./server"

/** Marks one row read; a row already gone (or another user's: the backend's 404) is nothing to do. */
export async function markNotificationReadAction(id: string) {
  const { accessToken } = await requirePermission("account:view")
  const parsed = z.uuid().safeParse(id)
  if (!parsed.success) return
  try {
    await markRead(accessToken, parsed.data)
  } catch (error) {
    if (!isExpectedDataError(error)) throw error
  }
  refresh()
}

export async function markAllNotificationsReadAction() {
  const { accessToken } = await requirePermission("account:view")
  await markAllRead(accessToken)
  refresh()
}
