import { createRemoteJWKSet, jwtVerify } from "jose"

import type { Calendar } from "../types"

export type VerifiedKeycloakClaims = {
  userId: string
  name: string | null
  email: string | null
  /** The account photo (a Google sign-in); https only. */
  picture?: string
  calendar?: Calendar
  exp: number
}

export type VerifyKeycloakOptions = {
  clientId?: string
  expectedAudience?: string | string[]
  jwksOverride?: Parameters<typeof jwtVerify>[1]
}

const jwksCache = new Map<string, ReturnType<typeof createRemoteJWKSet>>()

function getIssuerJwks(issuer: string) {
  let jwks = jwksCache.get(issuer)
  if (!jwks) {
    const certsUrl = new URL(
      `${issuer.replace(/\/+$/, "")}/protocol/openid-connect/certs`
    )
    jwks = createRemoteJWKSet(certsUrl)
    jwksCache.set(issuer, jwks)
  }
  return jwks
}

function extractCalendar(
  claims: Record<string, unknown>
): Calendar | undefined {
  const { timezone, week_start: weekStart, adopted_on: adoptedOn } = claims
  return typeof timezone === "string" &&
    typeof weekStart === "number" &&
    typeof adoptedOn === "string"
    ? { timezone, weekStart, adoptedOn }
    : undefined
}

export async function verifyKeycloakJwt(
  token: string,
  issuer: string,
  optionsOrJwks?: VerifyKeycloakOptions | Parameters<typeof jwtVerify>[1]
): Promise<VerifiedKeycloakClaims | null> {
  try {
    const options: VerifyKeycloakOptions =
      typeof optionsOrJwks === "function" ||
      (optionsOrJwks && "keys" in (optionsOrJwks as object))
        ? { jwksOverride: optionsOrJwks as Parameters<typeof jwtVerify>[1] }
        : ((optionsOrJwks as VerifyKeycloakOptions) ?? {})

    const jwks = options.jwksOverride ?? getIssuerJwks(issuer)
    const { payload } = await jwtVerify(token, jwks, {
      issuer,
      // A token that never expires must not be accepted.
      requiredClaims: ["exp"],
      ...(options.expectedAudience
        ? { audience: options.expectedAudience }
        : {}),
    })

    if (!payload.sub) return null

    // Enforce token type: Keycloak access tokens must have typ 'Bearer' if typ is present
    if (payload.typ && payload.typ !== "Bearer") {
      return null
    }

    // Enforce authorized party (azp) binding to client_id: a token without `azp` is not proof it was issued to this app
    if (options.clientId && payload.azp !== options.clientId) {
      return null
    }

    const name =
      (typeof payload.name === "string" && payload.name) ||
      (typeof payload.preferred_username === "string" &&
        payload.preferred_username) ||
      null
    const email = typeof payload.email === "string" ? payload.email : null
    const picture =
      typeof payload.picture === "string" &&
      payload.picture.startsWith("https://")
        ? payload.picture
        : undefined
    const calendar = extractCalendar(payload as Record<string, unknown>)

    return {
      userId: payload.sub,
      name,
      email,
      picture,
      calendar,
      // requiredClaims above guarantees it
      exp: payload.exp as number,
    }
  } catch {
    return null
  }
}
