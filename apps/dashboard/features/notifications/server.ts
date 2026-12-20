import "server-only"

import { z } from "zod"

import { apiFetch } from "@/lib/http"

import { NotificationSchema } from "./schemas"

/** The caller's last 50 messages of every channel (email and push), newest first. */
export async function fetchInbox(token: string) {
  return z
    .array(NotificationSchema)
    .parse(await apiFetch("/notifications", { token }))
}

export async function markRead(token: string, id: string) {
  await apiFetch(`/notifications/${encodeURIComponent(id)}/read`, {
    token,
    method: "POST",
  })
}

export async function markAllRead(token: string) {
  await apiFetch("/notifications/read-all", { token, method: "POST" })
}
