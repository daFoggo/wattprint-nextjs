"use server"

import { refresh, updateTag } from "next/cache"
import { headers } from "next/headers"
import { getLocale, getTranslations } from "next-intl/server"
// eslint-disable-next-line no-restricted-imports -- redirects to Keycloak (external) or a getPathname({ locale }) path (docs/internationalization.md)
import { redirect } from "next/navigation"

import { DASHBOARD_PATH, SIGN_IN_PATH } from "@/config/routes"
import { getPathname } from "@/i18n/navigation"
import type { ActionFailure } from "@/lib/action-result"
import { getAuthProvider } from "@/lib/auth"
import { requirePermission, SESSION_TAG } from "@/lib/dal"
import { ApiError, errorCode, isExpectedDataError } from "@/lib/errors"
import { publicEnv } from "@/lib/env.public"

import { ACCOUNT_ACTIONS, isGuest, type AccountAction } from "./account"
import { DemoKeySchema, ResetBody } from "./schemas"
import {
  createDemoGuest,
  deleteAccount,
  requestPasswordReset,
  viewDemoHome,
} from "./server"
import { startSignIn } from "./start-sign-in"

export async function signInWithGoogleAction(): Promise<void> {
  await startSignIn({ provider: "google" })
}

export async function signInWithEmailAction(): Promise<void> {
  await startSignIn({})
}

/** Change name, password or two-factor on Keycloak's page; the callback brings the browser back to Account. */
export async function accountAction(action: AccountAction): Promise<void> {
  const { email } = await requirePermission("account:view")
  if (!Object.hasOwn(ACCOUNT_ACTIONS, action) || isGuest(email ?? undefined))
    throw new Error("account action refused")
  await startSignIn({ action: ACCOUNT_ACTIONS[action] })
}

/**
 * One click on the sign-in page: the backend makes a guest account viewing that demo home (deleted after a day)
 * and hands us its tokens, checked and stored like the OAuth callback's. Then the dashboard opens on the home.
 */
export async function startDemoAction(
  key: string
): Promise<ActionFailure | void> {
  const [locale, t] = await Promise.all([
    getLocale(),
    getTranslations("auth.demo"),
  ])
  const parsed = DemoKeySchema.safeParse(key)
  if (!parsed.success) return { ok: false, error: t("failed") }
  try {
    const tokens = await createDemoGuest(parsed.data)
    await (await getAuthProvider()).signInWithTokens(tokens)
  } catch (error) {
    console.error("demo guest failed", error)
    const busy =
      error instanceof ApiError &&
      (error.status === 429 || error.status === 503)
    return { ok: false, error: t(busy ? "busy" : "failed") }
  }
  updateTag(SESSION_TAG)
  redirect(getPathname({ href: DASHBOARD_PATH, locale }))
}

/** Views a demo home read-only from the signed-in account, then opens the dashboard on it. */
export async function viewDemoHomeAction(
  key: string
): Promise<ActionFailure | void> {
  const { accessToken } = await requirePermission("account:view")
  const [locale, t] = await Promise.all([
    getLocale(),
    getTranslations("auth.demo"),
  ])
  const parsed = DemoKeySchema.safeParse(key)
  if (!parsed.success) return { ok: false, error: t("failed") }
  try {
    await viewDemoHome(accessToken, parsed.data)
  } catch (error) {
    if (!isExpectedDataError(error)) throw error
    const code = errorCode(error)
    return {
      ok: false,
      error: t(code === "demo_not_for_members" ? "notForMembers" : "failed"),
    }
  }
  refresh() // the layouts too: the sidebar's demo row shows the new home
  redirect(getPathname({ href: DASHBOARD_PATH, locale }))
}

/**
 * Deletes the signed-in account for good. The backend refuses while other people belong to the home
 * (`home_has_members`) and when Keycloak could not finish (503): both come back as words to show, and the session
 * stays. A 202 means the backend finishes in the background: a second try meanwhile gets `account_deleting`. On success the local session is cleared and sign-in opens.
 */
export async function deleteAccountAction(
  stepUp: string | null = null
): Promise<(ActionFailure & { household?: true; stepUp?: true }) | void> {
  const { accessToken, email } = await requirePermission("account:view")
  const [locale, t] = await Promise.all([getLocale(), getTranslations("auth")])
  if (isGuest(email ?? undefined))
    return { ok: false, error: t("account.errors.guest") }
  try {
    await deleteAccount(accessToken, stepUp)
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    const code = errorCode(error)
    if (code === "step_up_required")
      return {
        ok: false,
        error: t("account.errors.stepUpRequired"),
        stepUp: true,
      }
    if (code === "home_has_members")
      return {
        ok: false,
        error: t("deleteAccount.homeHasMembers"),
        household: true,
      }
    if (code === "account_deleting")
      return { ok: false, error: t("deleteAccount.alreadyDeleting") }
    if (code === "account_delete_unavailable")
      return { ok: false, error: t("deleteAccount.unavailable") }
    if (code === "guest_account")
      return { ok: false, error: t("account.errors.guest") }
    throw error
  }
  const signIn = getPathname({ href: SIGN_IN_PATH, locale })
  await (await getAuthProvider()).signOut() // clears our cookies; the Keycloak session is gone with the account
  updateTag(SESSION_TAG)
  redirect(signIn)
}

export async function forgotPasswordAction(
  email: string
): Promise<{ ok: true } | ActionFailure> {
  const t = await getTranslations("auth.forgotPassword")
  const parsed = ResetBody.safeParse({ email: email.trim() })
  if (!parsed.success) return { ok: false, error: t("invalid") }
  const h = await headers()
  const visitor =
    h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? ""
  try {
    await requestPasswordReset(parsed.data.email, visitor)
    return { ok: true }
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 429 || errorCode(error) === "rate_limited") {
        return { ok: false, error: t("rateLimited") }
      }
      if (isExpectedDataError(error) || error.status === 503) {
        return { ok: false, error: t("failed") }
      }
    }
    throw error
  }
}

export async function signOutAction(): Promise<void> {
  const provider = await getAuthProvider()
  const signIn = getPathname({ href: SIGN_IN_PATH, locale: await getLocale() })
  // Keycloak ends its SSO session when the browser visits the end-session URL, then returns to the sign-in page.
  const endSessionUrl = await provider.signOut(
    `${publicEnv.NEXT_PUBLIC_APP_URL}${signIn}`
  )
  updateTag(SESSION_TAG)
  redirect(endSessionUrl ?? signIn)
}
