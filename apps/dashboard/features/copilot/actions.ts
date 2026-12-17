"use server"

import { refresh } from "next/cache"
import { z } from "zod"

import { requirePermission } from "@/lib/dal"
import { isExpectedDataError } from "@/lib/errors"

import { ConsentSchema, type ActionResult, type Purpose } from "./schemas"
import {
  deleteConversations,
  patchConversation,
  postAction,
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

export type ActionOutcome =
  { ok: true; result: ActionResult } | { ok: false; code: string }

/**
 * Confirm, cancel or undo one of Wappi's proposals. The backend re-checks the role, consent and the proposal's
 * hash; a refusal (`action_conflict`, `undo_expired`...) comes back as a code for the card, not an exception.
 * A change re-reads the page, so the alerts or plan page under the open panel shows it at once.
 */
export async function runWappiAction(
  id: string,
  verb: "confirm" | "cancel" | "undo"
): Promise<ActionOutcome> {
  const { accessToken } = await requirePermission("account:view")
  const valid = z.enum(["confirm", "cancel", "undo"]).parse(verb)
  try {
    const result = await postAction(accessToken, Id.parse(id), valid)
    if (valid !== "cancel") refresh()
    return { ok: true, result }
  } catch (error) {
    if (!isExpectedDataError(error)) throw error
    const code = (error.body as { code?: string } | undefined)?.code
    return { ok: false, code: code ?? "error" }
  }
}
