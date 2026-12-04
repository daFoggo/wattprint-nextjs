import type { NextResponse } from "next/server"

import type { KeycloakTokenResponse } from "./keycloak/oidc"
import type { Role } from "./permissions"

/** Per-app settings. Each app has its own cookie so web and admin sessions stay apart (both run on localhost in dev). */
export type AuthOptions = { cookieName: string }

/**
 * Provider-agnostic session. `accessToken` goes to FastAPI as Bearer. `role` comes
 * from a source the user cannot edit; it drives UI and early checks, and the backend still authorizes every call.
 */
export type Session = {
  userId: string
  accessToken: string
  role: Role
  name: string | null
  email: string | null
  /** Set when the provider copies the calendar preferences into the token (saves a settings read). */
  calendar?: Calendar
}

/**
 * Base seam (docs/providers.md §5): timezone (IANA), week start (0 = Sunday .. 6 = Saturday) and an
 * adoption date (`YYYY-MM-DD`) a Keycloak token mapper may copy into the token.
 */
export type Calendar = {
  timezone: string
  weekStart: number
  adoptedOn: string
}

/** Tokens as the identity provider's token endpoint returns them. */
export type TokenSet = KeycloakTokenResponse

/** Server-side contract (Server Components, Server Actions, Route Handlers). */
export interface AuthProvider {
  /** Verified session, or null. Must not refresh tokens (the proxy does that). */
  getSession(): Promise<Session | null>
  /**
   * Like `getSession`, but also asks the Auth server whether the session is still valid (not revoked).
   * Use before sensitive actions.
   */
  verifySessionFresh(): Promise<Session | null>
  /**
   * Clears the session cookies. With `redirectTo` it returns the identity provider's end-session URL (RP-initiated
   * logout): redirect the browser there and it comes back to `redirectTo`. Without it (or without an ID token) the
   * session is ended by a direct call and nothing is returned.
   */
  signOut(redirectTo?: string): Promise<string | void>
  /**
   * Reissues the token so the claims copied from user data (`calendar`) are current. Call it from the Server
   * Action that changed that data.
   */
  refreshSession(): Promise<void>
  /**
   * Signs in with tokens obtained elsewhere (a demo guest the backend made): verifies the access token like
   * `getSession`, throws if it is not valid for this app, then stores the cookies like `oauth.exchangeCode`.
   */
  signInWithTokens(tokens: TokenSet): Promise<void>
  /** True when the failure is the Auth server's answer (safe to show), not an outage (rethrow). */
  isExpectedError(error: unknown): boolean
  /** Keycloak's own account console: devices and sessions live there. */
  accountConsoleUrl(): string
  /** Sign-in through Keycloak's login page (PKCE redirect flow): email + password, or an identity provider. */
  oauth: {
    /**
     * Returns the URL to send the browser to. `provider` (e.g. "google") skips the login page for that identity
     * provider; `locale` sets the login page's language; `action` is a `kc_action` the signed-in user came to do
     * (the callback then gets `kc_action_status`).
     */
    start(
      redirectTo: string,
      options?: { provider?: string; locale?: string; action?: string }
    ): Promise<string>
    /** Completes the flow on the callback route. Throws on failure. */
    exchangeCode(code: string, state?: string | null): Promise<void>
  }
}

export type ProxyAuthResult = {
  /** Response to return from `proxy.ts` (carries refreshed cookies). */
  response: NextResponse
  /** Optimistic: a session exists. Real authorization is done in the DAL. */
  isAuthenticated: boolean
  /** Role from the token, `null` when signed out. Optimistic, like `isAuthenticated`. */
  role: Role | null
}
