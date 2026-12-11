"use server"

import { cookies } from "next/headers"
import { getTranslations } from "next-intl/server"

import type { ActionFailure, ActionResult } from "@/lib/action-result"
import { requirePermission } from "@/lib/dal"

import {
  AFTER_SIGN_IN_COOKIE,
  accountError,
  isGuest,
  type AccountFailure,
} from "./account"
import {
  StepUpBody,
  VerifyBody,
  type StepUpPurpose,
} from "./schemas"
import { sendStepUp, verifyStepUp } from "./server"
import { startSignIn } from "./start-sign-in"

export type StepUpResult = { ok: true; token: string } | ActionFailure

export async function sendStepUpAction(
  purpose: StepUpPurpose
): Promise<ActionResult | AccountFailure> {
  const [{ accessToken, email }, t] = await Promise.all([
    requirePermission("account:view"),
    getTranslations("auth.account"),
  ])
  if (isGuest(email ?? undefined)) return { ok: false, error: t("errors.guest") }
  const parsed = StepUpBody.safeParse({ purpose })
  if (!parsed.success) return { ok: false, error: t("errors.unavailable") }
  try {
    await sendStepUp(accessToken, parsed.data.purpose)
    return { ok: true }
  } catch (error) {
    return accountError(error, t)
  }
}

export async function verifyStepUpAction(
  purpose: StepUpPurpose,
  code: string
): Promise<StepUpResult> {
  const [{ accessToken, email }, t] = await Promise.all([
    requirePermission("account:view"),
    getTranslations("auth.account"),
  ])
  if (isGuest(email ?? undefined)) return { ok: false, error: t("errors.guest") }
  const parsed = VerifyBody.safeParse({ purpose, code })
  if (!parsed.success) return { ok: false, error: t("errors.codeInvalid") }
  try {
    const { token } = await verifyStepUp(
      accessToken,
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
