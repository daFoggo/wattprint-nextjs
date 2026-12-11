import "server-only"

import { headers } from "next/headers"

import { demoGuestSecret } from "@/lib/dal"
import { apiFetch } from "@/lib/http"

import {
  AccountSchema,
  DeleteResultSchema,
  DemoHomesSchema,
  DemoTokensSchema,
  EmailChangeResultSchema,
  PasswordChangeResultSchema,
  SessionsSchema,
  StepUpTokenSchema,
  UserSchema,
  type StepUpPurpose,
} from "./schemas"

const stepUpHeaders = (stepUp?: string | null): Record<string, string> =>
  stepUp ? { "X-Step-Up": stepUp } : {}

export async function fetchDemoHomes() {
  return DemoHomesSchema.parse(await apiFetch("/demo/homes"))
}

/** Makes the account a read-only viewer of that demo home (the backend refuses members of a real home). */
export async function viewDemoHome(token: string, key: string) {
  await apiFetch(`/demo/homes/${encodeURIComponent(key)}/view`, {
    token,
    method: "POST",
  })
}

export async function fetchAccount(token: string) {
  return AccountSchema.parse(await apiFetch("/users/me/account", { token }))
}

export async function renameAccount(token: string, fullName: string) {
  return UserSchema.parse(
    await apiFetch("/users/me", {
      token,
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name: fullName }),
    })
  )
}

export async function fetchSessions(token: string) {
  return SessionsSchema.parse(await apiFetch("/users/me/sessions", { token }))
}

export async function endSession(token: string, id: string) {
  await apiFetch(`/users/me/sessions/${encodeURIComponent(id)}`, {
    token,
    method: "DELETE",
  })
}

export async function endOtherSessions(token: string) {
  await apiFetch("/users/me/sessions/sign-out-others", {
    token,
    method: "POST",
  })
}

export async function sendStepUp(token: string, purpose: StepUpPurpose) {
  await apiFetch("/users/me/step-up", {
    token,
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ purpose }),
  })
}

export async function verifyStepUp(
  token: string,
  purpose: StepUpPurpose,
  code: string
) {
  return StepUpTokenSchema.parse(
    await apiFetch("/users/me/step-up/verify", {
      token,
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ purpose, code }),
    })
  )
}

export async function changePassword(
  token: string,
  password: string,
  stepUp?: string | null
) {
  return PasswordChangeResultSchema.parse(
    await apiFetch("/users/me/password", {
      token,
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...stepUpHeaders(stepUp),
      },
      body: JSON.stringify({ new_password: password }),
    })
  )
}

export async function requestEmailChange(
  token: string,
  email: string,
  stepUp?: string | null
) {
  await apiFetch("/users/me/email", {
    token,
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...stepUpHeaders(stepUp),
    },
    body: JSON.stringify({ new_email: email }),
  })
}

export async function confirmEmailChange(token: string, code: string) {
  return EmailChangeResultSchema.parse(
    await apiFetch("/users/me/email/confirm", {
      token,
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    })
  )
}

export async function unlinkGoogle(token: string, stepUp?: string | null) {
  await apiFetch("/users/me/identities/google", {
    token,
    method: "DELETE",
    ...(stepUp ? { headers: { "X-Step-Up": stepUp } } : {}),
  })
}

export async function disableTotp(token: string, stepUp?: string | null) {
  await apiFetch("/users/me/totp", {
    token,
    method: "DELETE",
    ...(stepUp ? { headers: { "X-Step-Up": stepUp } } : {}),
  })
}

/** Erases the account (and its home with every reading when it is the only member); the backend answers 204, or 202 when it finishes in the background. */
export async function deleteAccount(token: string, stepUp?: string | null) {
  return DeleteResultSchema.parse(
    await apiFetch("/users/me", {
      token,
      method: "DELETE",
      ...(stepUp ? { headers: { "X-Step-Up": stepUp } } : {}),
    })
  )
}

async function visitorHeaders(): Promise<Record<string, string>> {
  const h = await headers()
  const visitor =
    h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? ""
  return {
    "X-Demo-Secret": demoGuestSecret(),
    "X-Demo-Visitor": visitor.slice(0, 64),
  }
}

/** Public forgot-password trigger: sends the dashboard secret and visitor IP so per-IP limits stay per visitor. */
export async function requestPasswordReset(email: string) {
  await apiFetch("/users/password-reset", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(await visitorHeaders()),
    },
    body: JSON.stringify({ email }),
  })
}

/**
 * A new guest account viewing that demo home, signed in for this app. The backend makes guests only for us (our
 * client secret) and caps them per visitor, so it gets the address the edge proxy saw (nginx sets `X-Real-IP`).
 */
export async function createDemoGuest(key: string) {
  return DemoTokensSchema.parse(
    await apiFetch(`/demo/homes/${encodeURIComponent(key)}/guest`, {
      method: "POST",
      headers: await visitorHeaders(),
    })
  )
}
