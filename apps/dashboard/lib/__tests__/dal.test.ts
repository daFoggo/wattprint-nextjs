import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))
vi.mock("next/cache", () => ({ cacheLife: () => {}, cacheTag: () => {} }))
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`)
  },
  forbidden: () => {
    throw new Error("forbidden")
  },
}))
vi.mock("next-intl/server", () => ({ getLocale: async () => "en" }))
const provider = vi.hoisted(() => ({
  getSession: vi.fn(),
  verifySessionFresh: vi.fn(),
  refreshSession: undefined as undefined | (() => Promise<void>),
}))
vi.mock("../auth", () => ({ getAuthProvider: async () => provider }))

import {
  demoGuestSecret,
  getSession,
  refreshSessionClaims,
  requirePermission,
  sessionExpiredPath,
  verifySession,
  verifySessionFresh,
} from "../dal"

beforeEach(() => {
  provider.getSession.mockReset()
  provider.verifySessionFresh.mockReset()
  provider.refreshSession = undefined
})

describe("dal", () => {
  it("names the expiry route with the page's language", async () => {
    await expect(sessionExpiredPath()).resolves.toBe("/auth/expired?locale=en")
  })

  it("returns the session the provider reads", async () => {
    const session = { accessToken: "t" }
    provider.getSession.mockResolvedValue(session)
    await expect(getSession()).resolves.toBe(session)
    await expect(verifySession()).resolves.toBe(session)
  })

  it("sends a visitor without a session to the expiry route", async () => {
    provider.getSession.mockResolvedValue(null)
    await expect(verifySession()).rejects.toThrow(
      "redirect:/auth/expired?locale=en"
    )
  })

  it("lets a signed-in session through for the account permission", async () => {
    provider.getSession.mockResolvedValue({ accessToken: "t" })
    await expect(requirePermission("account:view")).resolves.toMatchObject({
      accessToken: "t",
    })
  })

  it("answers a visitor without a session with the expiry route, not a 403", async () => {
    provider.getSession.mockResolvedValue(null)
    await expect(requirePermission("account:view")).rejects.toThrow(
      "redirect:/auth/expired"
    )
  })

  it("turns an unknown permission into a 403", async () => {
    provider.getSession.mockResolvedValue({ accessToken: "t" })
    await expect(
      requirePermission("staff:manage" as never)
    ).rejects.toThrow("forbidden")
  })
  it("checks a sensitive action with the identity system and redirects a revoked session", async () => {
    provider.verifySessionFresh.mockResolvedValueOnce({ accessToken: "t" })
    await expect(verifySessionFresh()).resolves.toEqual({ accessToken: "t" })
    provider.verifySessionFresh.mockResolvedValueOnce(null)
    await expect(verifySessionFresh()).rejects.toThrow("redirect:/auth/expired")
  })

  it("reissues claims only for a provider that can", async () => {
    await expect(refreshSessionClaims()).resolves.toBeUndefined()
    provider.refreshSession = vi.fn(async () => {})
    await refreshSessionClaims()
    expect(provider.refreshSession).toHaveBeenCalledTimes(1)
  })

  it("hands over the Keycloak client secret for demo guests", () => {
    expect(demoGuestSecret()).toBe("test-secret")
  })
})
