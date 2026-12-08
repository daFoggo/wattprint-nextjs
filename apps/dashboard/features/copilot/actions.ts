"use server"

import { refresh } from "next/cache"
import { z } from "zod"

import { requirePermission } from "@/lib/dal"

import { ConsentSchema, type Purpose } from "./schemas"
import {
  deleteConversations,
  patchConversation,
  putConsent,
  putFeedback,
} from "./server"

// The chat's mutations, called from the client provider. Reads live in GET /api/copilot/* Route Handlers
// (docs/data-fetching.md §8.1). Every id is checked here (the trust boundary); a conversation that is not
// the caller's is a 404 on the backend.

const Id = z.uuid()

export async function updateConversationAction(
  id: string,
  patch: { title?: string; pinned?: boolean }
) {
  const { accessToken } = await requirePermission("account:view")
  const valid = z
    .object({
      title: z.string().trim().min(1).max(200).optional(),
      pinned: z.boolean().optional(),
    })
    .strict()
    .parse(patch)
  await patchConversation(accessToken, Id.parse(id), valid)
}

export async function deleteConversationsAction() {
  const { accessToken } = await requirePermission("account:view")
  await deleteConversations(accessToken)
}

export async function rateAnswerAction(
  messageId: string,
  value: "up" | "down" | null,
  shareContent = false
) {
  const { accessToken } = await requirePermission("account:view")
  await putFeedback(
    accessToken,
    Id.parse(messageId),
    z.enum(["up", "down"]).nullable().parse(value),
    // Content leaves only on an explicit true.
    shareContent === true
  )
}

export async function setConsentAction(purpose: Purpose, granted: boolean) {
  const { accessToken } = await requirePermission("account:view")
  await putConsent(
    accessToken,
    ConsentSchema.shape.purpose.parse(purpose),
    z.boolean().parse(granted)
  )
  refresh() // the privacy page reads the consents on the server
}
