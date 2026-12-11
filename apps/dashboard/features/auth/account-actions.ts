"use server"

import { refresh, updateTag } from "next/cache"
import { cookies } from "next/headers"
import { getTranslations } from "next-intl/server"

import type { ActionFailure, ActionResult } from "@/lib/action-result"
import { requirePermission, SESSION_TAG } from "@/lib/dal"

import {
  AFTER_SIGN_IN_COOKIE,
  accountError,
  isGuest,
  type AccountFailure,
} from "./account"
import {
  CodeBody,
  EmailBody,
  NameBody,
  PasswordBody,
  SessionIdSchema,
  StepUpBody,
  StepUpHeaderSchema,
  VerifyBody,
  type StepUpPurpose,
} from "./schemas"
import {
  changePassword,
  confirmEmailChange,
  disableTotp,
  endOtherSessions,
  endSession,
  renameAccount,
  requestEmailChange,
  sendStepUp,
  unlinkGoogle,
  verifyStepUp,
} from "./server"
import { startSignIn } from "./start-sign-in"

export type StepUpResult = { ok: true; token: string } | ActionFailure

async function authorizeAccount() {
  const [session, t] = await Promise.all([
    requirePermission("account:view"),
    getTranslations("auth.account"),
  ])
  return { session, t }
}

export async function sendStepUpAction(
  purpose: StepUpPurpose
): Promise<ActionResult | AccountFailure> {
  const { session, t } = await authorizeAccount()
  if (isGuest(session.email ?? undefined))
    return { ok: false, error: t("errors.guest") }
  const parsed = StepUpBody.safeParse({ purpose })
  if (!parsed.success) return { ok: false, error: t("errors.unavailable") }
  try {
    await sendStepUp(session.accessToken, parsed.data.purpose)
    return { ok: true }
  } catch (error) {
    return accountError(error, t)
  }
}

export async function verifyStepUpAction(
  purpose: StepUpPurpose,
  code: string
): Promise<StepUpResult> {
  const { session, t } = await authorizeAccount()
  if (isGuest(session.email ?? undefined))
    return { ok: false, error: t("errors.guest") }
  const parsed = VerifyBody.safeParse({ purpose, code })
  if (!parsed.success) return { ok: false, error: t("errors.codeInvalid") }
  try {
    const { token } = await verifyStepUp(
      session.accessToken,
      parsed.data.purpose,
      parsed.data.code
    )
    return { ok: true, token }
  } catch (error) {
    return accountError(error, t)
  }
}

/** Sends a TOTP user back to Keycloak with `prompt=login&max_age=0` to refresh `auth_time`. */
export async function reauthAction(): Promise<void> {
  const { email } = await requirePermission("account:view")
  if (isGuest(email ?? undefined)) throw new Error("reauth refused")
  const cookieStore = await cookies()
  cookieStore.set(AFTER_SIGN_IN_COOKIE, "reauth", {
    path: "/",
    maxAge: 600,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  })
  await startSignIn({ reauth: true })
}

export async function renameAction(
  fullName: string
): Promise<ActionResult<{ fullName: string }> | AccountFailure> {
  const { session, t } = await authorizeAccount()
  if (isGuest(session.email ?? undefined))
    return { ok: false, error: t("errors.guest") }
  const parsed = NameBody.safeParse({ full_name: fullName })
  if (!parsed.success) return { ok: false, error: t("name.invalid") }
  try {
    const user = await renameAccount(session.accessToken, parsed.data.full_name)
    refresh()
    return { ok: true, fullName: user.full_name ?? parsed.data.full_name }
  } catch (error) {
    return accountError(error, t)
  }
}

export async function requestEmailChangeAction(
  email: string,
  stepUp: string | null
): Promise<ActionResult | AccountFailure> {
  const { session, t } = await authorizeAccount()
  if (isGuest(session.email ?? undefined))
    return { ok: false, error: t("errors.guest") }
  const parsed = EmailBody.safeParse({ new_email: email })
  if (!parsed.success) return { ok: false, error: t("email.invalid") }
  const parsedStepUp = StepUpHeaderSchema.safeParse(stepUp)
  if (!parsedStepUp.success)
    return { ok: false, error: t("errors.stepUpRequired") }
  try {
    await requestEmailChange(
      session.accessToken,
      parsed.data.new_email,
      parsedStepUp.data
    )
    refresh()
    return { ok: true }
  } catch (error) {
    return accountError(error, t)
  }
}

export async function confirmEmailChangeAction(
  code: string
): Promise<ActionResult<{ sessionsRevoked: boolean }> | AccountFailure> {
  const { session, t } = await authorizeAccount()
  if (isGuest(session.email ?? undefined))
    return { ok: false, error: t("errors.guest") }
  const parsed = CodeBody.safeParse({ code })
  if (!parsed.success) return { ok: false, error: t("errors.codeInvalid") }
  try {
    const result = await confirmEmailChange(session.accessToken, parsed.data.code)
    updateTag(SESSION_TAG)
    refresh()
    return { ok: true, sessionsRevoked: result.sessions_revoked }
  } catch (error) {
    return accountError(error, t)
  }
}

export async function changePasswordAction(
  password: string,
  stepUp: string | null
): Promise<ActionResult<{ sessionsRevoked: boolean }> | AccountFailure> {
  const { session, t } = await authorizeAccount()
  if (isGuest(session.email ?? undefined))
    return { ok: false, error: t("errors.guest") }
  const parsed = PasswordBody.safeParse({ new_password: password })
  if (!parsed.success) return { ok: false, error: t("password.invalid") }
  const parsedStepUp = StepUpHeaderSchema.safeParse(stepUp)
  if (!parsedStepUp.success)
    return { ok: false, error: t("errors.stepUpRequired") }
  try {
    const result = await changePassword(
      session.accessToken,
      parsed.data.new_password,
      parsedStepUp.data
    )
    refresh()
    return { ok: true, sessionsRevoked: result.sessions_revoked }
  } catch (error) {
    return accountError(error, t)
  }
}

export async function disableTotpAction(
  stepUp: string | null
): Promise<ActionResult | AccountFailure> {
  const { session, t } = await authorizeAccount()
  if (isGuest(session.email ?? undefined))
    return { ok: false, error: t("errors.guest") }
  const parsedStepUp = StepUpHeaderSchema.safeParse(stepUp)
  if (!parsedStepUp.success)
    return { ok: false, error: t("errors.stepUpRequired") }
  try {
    await disableTotp(session.accessToken, parsedStepUp.data)
    refresh()
    return { ok: true }
  } catch (error) {
    return accountError(error, t)
  }
}

export async function unlinkGoogleAction(
  stepUp: string | null
): Promise<ActionResult | AccountFailure> {
  const { session, t } = await authorizeAccount()
  if (isGuest(session.email ?? undefined))
    return { ok: false, error: t("errors.guest") }
  const parsedStepUp = StepUpHeaderSchema.safeParse(stepUp)
  if (!parsedStepUp.success)
    return { ok: false, error: t("errors.stepUpRequired") }
  try {
    await unlinkGoogle(session.accessToken, parsedStepUp.data)
    refresh()
    return { ok: true }
  } catch (error) {
    return accountError(error, t)
  }
}

export async function endSessionAction(
  id: string
): Promise<ActionResult | AccountFailure> {
  const { session, t } = await authorizeAccount()
  if (isGuest(session.email ?? undefined))
    return { ok: false, error: t("errors.guest") }
  const parsed = SessionIdSchema.safeParse(id)
  if (!parsed.success)
    return { ok: false, error: t("errors.sessionNotFound") }
  try {
    await endSession(session.accessToken, parsed.data)
    refresh()
    return { ok: true }
  } catch (error) {
    return accountError(error, t)
  }
}

export async function endOtherSessionsAction(): Promise<
  ActionResult | AccountFailure
> {
  const { session, t } = await authorizeAccount()
  if (isGuest(session.email ?? undefined))
    return { ok: false, error: t("errors.guest") }
  try {
    await endOtherSessions(session.accessToken)
    refresh()
    return { ok: true }
  } catch (error) {
    return accountError(error, t)
  }
}
