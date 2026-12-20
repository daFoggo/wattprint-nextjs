import "server-only"

import { z } from "zod"

import { apiFetch, apiResponse } from "@/lib/http"

import {
  ActionResultSchema,
  ConsentSchema,
  ConversationSchema,
  ConversationSummarySchema,
  ReplyVerdictSchema,
  TranscriptSchema,
  type Purpose,
} from "./schemas"

const json = (body: unknown) => ({
  body: JSON.stringify(body),
  headers: { "Content-Type": "application/json" },
})

export async function fetchConversations(token: string) {
  return z
    .array(ConversationSummarySchema)
    .parse(await apiFetch("/copilot/conversations", { token }))
}

export async function fetchConversation(token: string, id: string) {
  return ConversationSchema.parse(
    await apiFetch(`/copilot/conversations/${encodeURIComponent(id)}`, {
      token,
    })
  )
}

/** The watches' statuses only, to show which watch widgets in a stored chat have ended. */
export async function fetchWatchStatuses(token: string) {
  return z
    .array(z.object({ id: z.string(), status: z.string() }))
    .parse(await apiFetch("/insights/watches", { token }))
}

export async function patchConversation(
  token: string,
  id: string,
  patch: { title?: string; pinned?: boolean }
) {
  return ConversationSummarySchema.parse(
    await apiFetch(`/copilot/conversations/${encodeURIComponent(id)}`, {
      token,
      method: "PATCH",
      ...json(patch),
    })
  )
}

export async function deleteConversation(token: string, id: string) {
  await apiFetch(`/copilot/conversations/${encodeURIComponent(id)}`, {
    token,
    method: "DELETE",
  })
}

export async function deleteConversations(token: string) {
  await apiFetch("/copilot/conversations", { token, method: "DELETE" })
}

export async function putFeedback(
  token: string,
  messageId: string,
  value: "up" | "down" | null,
  shareContent = false
) {
  await apiFetch(
    `/copilot/messages/${encodeURIComponent(messageId)}/feedback`,
    { token, method: "PUT", ...json({ value, share_content: shareContent }) }
  )
}

export async function fetchConsents(token: string) {
  return z
    .array(ConsentSchema)
    .parse(await apiFetch("/users/me/consents", { token }))
}

/** Each call is a new record on the backend; withdrawing is `granted: false`. */
export async function putConsent(
  token: string,
  purpose: Purpose,
  granted: boolean
) {
  return ConsentSchema.parse(
    await apiFetch(`/users/me/consents/${purpose}`, {
      token,
      method: "PUT",
      ...json({ granted }),
    })
  )
}

/** The answer's event stream, passed on as it comes. */
export async function streamChat(token: string, body: unknown) {
  return apiResponse("/copilot/chat", {
    token,
    method: "POST",
    ...json(body),
    headers: { ...json(body).headers, Accept: "text/event-stream" },
  })
}

/** Confirm, cancel or undo what Wappi proposed: the server runs it (never the model) and answers with the result. */
export async function postAction(
  token: string,
  id: string,
  verb: "confirm" | "cancel" | "undo"
) {
  return ActionResultSchema.parse(
    await apiFetch(`/copilot/actions/${encodeURIComponent(id)}/${verb}`, {
      token,
      method: "POST",
    })
  )
}

/** One action's `action_result` SSE stream: waits while `executing`, then sends the final state and closes. */
export async function streamActionEvents(
  token: string,
  id: string,
  signal?: AbortSignal
) {
  return apiResponse(`/copilot/actions/${encodeURIComponent(id)}/events`, {
    token,
    headers: { Accept: "text/event-stream" },
    signal,
  })
}

export async function transcribe(
  token: string,
  audio: ArrayBuffer,
  contentType: string,
  lang: string
) {
  return TranscriptSchema.parse(
    await apiFetch(`/copilot/voice/transcribe?lang=${lang}`, {
      token,
      method: "POST",
      body: audio,
      headers: { "Content-Type": contentType },
    })
  )
}

/** What a spoken reply means for one pending card; runs nothing. */
export async function classifyReply(
  token: string,
  body: { transcript: string; action_id: string; locale: "vi" | "en" }
) {
  return ReplyVerdictSchema.parse(
    await apiFetch("/copilot/voice/classify-reply", {
      token,
      method: "POST",
      ...json(body),
    })
  )
}

/** Some text of an answer being written, read aloud: an MP3 stream, stopped when `signal` aborts. */
export async function speak(
  token: string,
  body: { text: string; lang: "vi" | "en" },
  signal: AbortSignal
) {
  return apiResponse("/copilot/voice/speak", {
    token,
    method: "POST",
    ...json(body),
    signal,
  })
}

/** One of Wappi's answers read aloud: an MP3 stream, stopped when `signal` aborts. */
export async function speech(
  token: string,
  messageId: string,
  lang: "vi" | "en",
  signal: AbortSignal
) {
  return apiResponse(`/copilot/messages/${messageId}/speech?lang=${lang}`, {
    token,
    signal,
  })
}
