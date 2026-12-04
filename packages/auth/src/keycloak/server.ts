import "server-only"

import { io } from "next/cache"
import { cookies } from "next/headers"

import { authConfig } from "../config"
import type { AuthOptions, AuthProvider, Session } from "../types"
import {
  getKeycloakCookieNames,
  parsePkceCookie,
  tokenCookieOptions,
} from "./cookies"
import { verifyKeycloakJwt } from "./jwks"
import {
  buildAuthorizationUrl,
  buildEndSessionUrl,
  createPkceChallenge,
  exchangeAuthorizationCode,
  fetchKeycloakUserInfo,
  logoutKeycloakSession,
  refreshKeycloakTokens,
  type KeycloakOidcConfig,
  type KeycloakTokenResponse,
} from "./oidc"

const oidcConfig: KeycloakOidcConfig = {
  issuer: authConfig.KEYCLOAK_ISSUER,
  clientId: authConfig.KEYCLOAK_CLIENT_ID,
  clientSecret: authConfig.KEYCLOAK_CLIENT_SECRET,
}

export function createKeycloakProvider(options: AuthOptions): AuthProvider {
  const cookieNames = getKeycloakCookieNames(options.cookieName)

  /** Writes the token cookies; the one place for the callback, the refresh and a token sign-in. */
  function storeTokens(
    cookieStore: Awaited<ReturnType<typeof cookies>>,
    tokens: KeycloakTokenResponse
  ) {
    const refreshMaxAge = tokens.refresh_expires_in || 30 * 24 * 3600
    cookieStore.set(
      cookieNames.access,
      tokens.access_token,
      tokenCookieOptions(tokens.expires_in || 300)
    )
    if (tokens.refresh_token) {
      cookieStore.set(
        cookieNames.refresh,
        tokens.refresh_token,
        tokenCookieOptions(refreshMaxAge)
      )
    }
    if (tokens.id_token) {
      cookieStore.set(
        cookieNames.id,
        tokens.id_token,
        tokenCookieOptions(refreshMaxAge)
      )
    }
  }

  return {
    async getSession(): Promise<Session | null> {
      await io()
      const cookieStore = await cookies()
      const accessToken = cookieStore.get(cookieNames.access)?.value
      if (!accessToken) return null

      const claims = await verifyKeycloakJwt(accessToken, oidcConfig.issuer, {
        clientId: oidcConfig.clientId,
      })
      if (!claims) return null

      return {
        userId: claims.userId,
        accessToken,
        role: claims.role,
        name: claims.name,
        email: claims.email,
        calendar: claims.calendar,
      }
    },

    async verifySessionFresh(): Promise<Session | null> {
      await io()
      const session = await this.getSession()
      if (!session) return null

      const userInfo = await fetchKeycloakUserInfo(
        oidcConfig,
        session.accessToken
      )
      if (!userInfo) return null

      return session
    },

    async refreshSession(): Promise<void> {
      const cookieStore = await cookies()
      const refreshToken = cookieStore.get(cookieNames.refresh)?.value
      if (!refreshToken) return

      try {
        storeTokens(
          cookieStore,
          await refreshKeycloakTokens(oidcConfig, refreshToken)
        )
      } catch (err) {
        console.error("[keycloak] refreshSession error:", err)
      }
    },

    async signInWithTokens(tokens: KeycloakTokenResponse): Promise<void> {
      // Same checks as getSession (signature, issuer, azp = this client) before any cookie is written.
      const claims = await verifyKeycloakJwt(
        tokens.access_token,
        oidcConfig.issuer,
        { clientId: oidcConfig.clientId }
      )
      if (!claims) throw new Error("Keycloak token rejected: not valid for this app")
      storeTokens(await cookies(), tokens)
    },

    async signOut(redirectTo?: string): Promise<string | void> {
      const cookieStore = await cookies()
      const refreshToken = cookieStore.get(cookieNames.refresh)?.value
      const idToken = cookieStore.get(cookieNames.id)?.value

      try {
        if (redirectTo && idToken) {
          return buildEndSessionUrl(oidcConfig, {
            idTokenHint: idToken,
            redirectTo,
          })
        }
        if (refreshToken) {
          await logoutKeycloakSession(oidcConfig, refreshToken)
        }
      } catch (err) {
        console.warn("[keycloak] logout error:", err)
      } finally {
        cookieStore.delete(cookieNames.access)
        cookieStore.delete(cookieNames.refresh)
        cookieStore.delete(cookieNames.id)
        cookieStore.delete(cookieNames.pkce)
      }
    },

    accountConsoleUrl(): string {
      return `${oidcConfig.issuer.replace(/\/$/, "")}/account/`
    },

    isExpectedError(error: unknown): boolean {
      return error instanceof Error && error.message.includes("Keycloak")
    },

    oauth: {
      async start(redirectTo, options = {}) {
        const cookieStore = await cookies()
        const pkce = createPkceChallenge()

        cookieStore.set(
          `${cookieNames.pkce}.${pkce.state}`,
          JSON.stringify({
            state: pkce.state,
            codeVerifier: pkce.codeVerifier,
            redirectUri: redirectTo,
          }),
          {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            path: "/",
            maxAge: 600,
          }
        )

        return buildAuthorizationUrl(oidcConfig, {
          redirectUri: redirectTo,
          state: pkce.state,
          codeChallenge: pkce.codeChallenge,
          ...options,
        })
      },

      async exchangeCode(code: string, state?: string | null): Promise<void> {
        const cookieStore = await cookies()
        // The state names the cookie (one per login attempt); keep it to cookie-safe characters.
        if (!state || !/^[\w-]{1,64}$/.test(state)) {
          throw new Error("State mismatch: possible CSRF attempt.")
        }
        const pkceName = `${cookieNames.pkce}.${state}`
        const rawPkce = cookieStore.get(pkceName)?.value
        cookieStore.delete(pkceName)

        const pkce = parsePkceCookie(rawPkce)
        if (!pkce) {
          throw new Error("Invalid or expired PKCE state session.")
        }

        if (state !== pkce.state) {
          throw new Error("State mismatch: possible CSRF attempt.")
        }

        const tokens = await exchangeAuthorizationCode(oidcConfig, {
          code,
          codeVerifier: pkce.codeVerifier,
          redirectUri: pkce.redirectUri,
        })

        storeTokens(cookieStore, tokens)
      },
    },
  }
}
