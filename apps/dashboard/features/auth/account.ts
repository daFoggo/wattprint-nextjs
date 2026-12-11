import {
  ACCOUNT_SETTINGS_PATH,
  DASHBOARD_PATH,
  GUEST_EMAIL_DOMAIN,
} from "@/config/routes"
import type { ActionFailure } from "@/lib/action-result"
import { ApiError, errorCode } from "@/lib/errors"

/** Cookie set before browser re-authentication so the OAuth callback lands back on Account. */
export const AFTER_SIGN_IN_COOKIE = "wp-after-sign-in"

/** What the Account tab asks Keycloak to do, by our name for it. */
export const ACCOUNT_ACTIONS = {
  profile: "UPDATE_PROFILE",
  password: "UPDATE_PASSWORD",
  twoFactor: "CONFIGURE_TOTP",
} as const
export type AccountAction = keyof typeof ACCOUNT_ACTIONS

export const ACTION_STATUSES = [
  "success",
  "cancelled",
  "error",
  "reauth",
] as const
export type ActionStatus = (typeof ACTION_STATUSES)[number]

export const isActionStatus = (value: unknown): value is ActionStatus =>
  ACTION_STATUSES.includes(value as ActionStatus)

/** Where the OAuth callback lands: an account action or browser re-auth returns to Account. Only known values reach the URL. */
export const afterSignInHref = (
  status: string | null,
  after?: string | null
) =>
  after === "reauth"
    ? `${ACCOUNT_SETTINGS_PATH}?action=reauth`
    : isActionStatus(status)
      ? `${ACCOUNT_SETTINGS_PATH}?action=${status}`
      : DASHBOARD_PATH

/** A demo guest: a throwaway account with no password anyone knows. */
export const isGuest = (email: string | undefined) =>
  !!email?.endsWith(`@${GUEST_EMAIL_DOMAIN}`)

export type AccountFailure = ActionFailure & { stepUp?: true }

type AccountErrorKey =
  | "errors.stepUpRequired"
  | "errors.codeInvalid"
  | "errors.codeInvalidAttempts"
  | "errors.codeLocked"
  | "errors.rateLimited"
  | "errors.stepUpBrowser"
  | "errors.passwordPolicy"
  | "errors.emailTaken"
  | "errors.lastCredential"
  | "errors.sessionNotFound"
  | "errors.unavailable"
  | "errors.guest"

type AccountErrorTranslator = (
  key: AccountErrorKey,
  values?: Record<string, string | number>
) => string

/** Maps expected account-settings backend codes into localized action failures; rethrows anything unexpected. */
export function accountError(
  error: unknown,
  t: AccountErrorTranslator
): AccountFailure {
  if (!(error instanceof ApiError)) throw error
  const code = errorCode(error)
  switch (code) {
    case "step_up_required":
      return { ok: false, error: t("errors.stepUpRequired"), stepUp: true }
    case "code_invalid": {
      const attempts =
        error.body &&
        typeof error.body === "object" &&
        "attempts_left" in error.body &&
        typeof error.body.attempts_left === "number"
          ? error.body.attempts_left
          : null
      if (attempts !== null && attempts > 0) {
        return {
          ok: false,
          error: t("errors.codeInvalidAttempts", { count: attempts }),
        }
      }
      if (attempts === 0) {
        return { ok: false, error: t("errors.codeLocked") }
      }
      return { ok: false, error: t("errors.codeInvalid") }
    }
    case "rate_limited":
      return { ok: false, error: t("errors.rateLimited") }
    case "step_up_browser":
      return { ok: false, error: t("errors.stepUpBrowser") }
    case "password_policy":
      return {
        ok: false,
        error: error.message || t("errors.passwordPolicy"),
      }
    case "email_taken":
      return { ok: false, error: t("errors.emailTaken") }
    case "last_credential":
      return { ok: false, error: t("errors.lastCredential") }
    case "session_not_found":
      return { ok: false, error: t("errors.sessionNotFound") }
    case "account_admin_unavailable":
    case "mail_unavailable":
      return { ok: false, error: t("errors.unavailable") }
    case "guest_account":
      return { ok: false, error: t("errors.guest") }
    default:
      throw error
  }
}
