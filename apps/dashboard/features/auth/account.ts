import {
  ACCOUNT_SETTINGS_PATH,
  DASHBOARD_PATH,
  GUEST_EMAIL_DOMAIN,
} from "@/config/routes"

/** What the Account tab asks Keycloak to do, by our name for it. */
export const ACCOUNT_ACTIONS = {
  profile: "UPDATE_PROFILE",
  password: "UPDATE_PASSWORD",
  twoFactor: "CONFIGURE_TOTP",
} as const
export type AccountAction = keyof typeof ACCOUNT_ACTIONS

export const ACTION_STATUSES = ["success", "cancelled", "error"] as const
export type ActionStatus = (typeof ACTION_STATUSES)[number]

export const isActionStatus = (value: unknown): value is ActionStatus =>
  ACTION_STATUSES.includes(value as ActionStatus)

/** Where the OAuth callback lands: an account action returns to its tab. Only known values reach the URL. */
export const afterSignInHref = (status: string | null) =>
  isActionStatus(status)
    ? `${ACCOUNT_SETTINGS_PATH}?action=${status}`
    : DASHBOARD_PATH

/** A demo guest: a throwaway account with no password anyone knows. */
export const isGuest = (email: string | undefined) =>
  !!email?.endsWith(`@${GUEST_EMAIL_DOMAIN}`)
