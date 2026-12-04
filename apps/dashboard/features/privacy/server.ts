import "server-only"

import { ApiError, isNoHome } from "@/lib/errors"
import { apiFetch, apiResponse } from "@/lib/http"

import {
  AiHomeSchema,
  ConsentsSchema,
  ExportConsentsSchema,
  ExportHomeSchema,
  ExportPreferencesSchema,
  ExportProfileSchema,
  InviteSchema,
  MembersSchema,
  OutboundSchema,
  PrivacySchema,
  type AiDetail,
  type Member,
} from "./schemas"

export async function fetchPrivacy(token: string) {
  return PrivacySchema.parse(
    await apiFetch("/homes/current/privacy", { token })
  )
}

export async function fetchAiHome(token: string) {
  return AiHomeSchema.parse(await apiFetch("/homes/current", { token }))
}

export async function fetchConsents(token: string) {
  return ConsentsSchema.parse(await apiFetch("/users/me/consents", { token }))
}

export async function fetchOutbound(token: string) {
  return OutboundSchema.parse(await apiFetch("/users/me/outbound", { token }))
}

export async function patchAiDetail(token: string, ai_detail: AiDetail) {
  await apiFetch("/homes/current", {
    token,
    method: "PATCH",
    body: JSON.stringify({ ai_detail }),
    headers: { "Content-Type": "application/json" },
  })
}

/** All of it without `before`. */
export async function deleteHistory(token: string, before?: string) {
  const query = before ? `?before=${encodeURIComponent(before)}` : ""
  await apiFetch(`/homes/current/history${query}`, { token, method: "DELETE" })
}

export async function fetchMembers(token: string) {
  return MembersSchema.parse(
    await apiFetch("/homes/current/members", { token })
  )
}

export async function createInvite(token: string) {
  return InviteSchema.parse(
    await apiFetch("/homes/current/invites", { token, method: "POST" })
  )
}

export async function patchMember(
  token: string,
  userId: string,
  detail: Member["detail"]
) {
  await apiFetch(`/homes/current/members/${encodeURIComponent(userId)}`, {
    token,
    method: "PATCH",
    body: JSON.stringify({ detail }),
    headers: { "Content-Type": "application/json" },
  })
}

export async function deleteMember(token: string, userId: string) {
  await apiFetch(`/homes/current/members/${encodeURIComponent(userId)}`, {
    token,
    method: "DELETE",
  })
}

export async function deleteMembership(token: string) {
  await apiFetch("/homes/current/membership", { token, method: "DELETE" })
}

/** The log as far as every service could tell: a file to keep must not be missing a part without saying so. */
async function fetchWholeOutbound(token: string) {
  const res = await apiResponse("/users/me/outbound", { token })
  const missing = res.headers.get("X-Missing-Services")
  if (missing) throw new ApiError(503, `Outbound log lacks ${missing}`)
  return OutboundSchema.parse(await res.json())
}

/** Everything the account may take with it. Any failure fails the whole export. */
export async function fetchMyData(token: string) {
  const get = (path: string) => apiFetch<unknown>(path, { token })
  const home = await get("/homes/current").then(
    (body) => ExportHomeSchema.parse(body),
    (error: unknown) => {
      if (isNoHome(error)) return null
      throw error
    }
  )
  const [profile, preferences, consents, sent_outside, kept, household] =
    await Promise.all([
      get("/users/me").then((b) => ExportProfileSchema.parse(b)),
      get("/users/me/preferences").then((b) =>
        ExportPreferencesSchema.parse(b)
      ),
      get("/users/me/consents").then((b) => ExportConsentsSchema.parse(b)),
      fetchWholeOutbound(token),
      home ? fetchPrivacy(token) : null,
      // A demo visitor is not part of the household.
      home && home.role !== "viewer" ? fetchMembers(token) : null,
    ])
  return {
    profile,
    preferences,
    consents,
    sent_outside,
    home,
    kept,
    household,
  }
}
