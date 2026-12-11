import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))
vi.mock("next/cache", () => ({ updateTag: vi.fn(), refresh: vi.fn() }))
vi.mock("next/headers", () => ({ cookies: async () => ({ set: vi.fn() }) }))
vi.mock("next-intl/server", () => ({
  getLocale: async () => "vi",
  getTranslations: async () => (key: string) => key,
}))
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`NEXT_REDIRECT ${url}`)
  },
}))
vi.mock("@/i18n/navigation", () => ({
  getPathname: ({ href }: { href: string }) => href,
}))
const session = { email: "a@wattprint.example" }
vi.mock("@/lib/dal", () => ({
  SESSION_TAG: "session",
  requirePermission: async () => session,
}))
vi.mock("@/lib/env.public", () => ({
  publicEnv: { NEXT_PUBLIC_APP_URL: "https://wattprint.example" },
}))
const start = vi.fn(async () => "https://auth.example/go")
vi.mock("@/lib/auth", () => ({
  getAuthProvider: async () => ({
    oauth: { start },
    isExpectedError: () => false,
  }),
}))
vi.mock("../server", () => ({}))

const { accountAction } = await import("../actions")

describe("accountAction", () => {
  beforeEach(() => {
    start.mockClear()
    session.email = "a@wattprint.example"
  })

  it("sends the browser to Keycloak with the action", async () => {
    await expect(accountAction("twoFactor")).rejects.toThrow(
      "NEXT_REDIRECT https://auth.example/go"
    )
    expect(start).toHaveBeenCalledWith(
      "https://wattprint.example/auth/callback",
      { action: "CONFIGURE_TOTP", locale: "vi" }
    )
  })

  it("accepts linkGoogle and refuses UPDATE_PASSWORD", async () => {
    await expect(accountAction("linkGoogle")).rejects.toThrow(
      "NEXT_REDIRECT https://auth.example/go"
    )
    expect(start).toHaveBeenLastCalledWith(
      "https://wattprint.example/auth/callback",
      { action: "idp_link:google", locale: "vi" }
    )
    start.mockClear()
    await expect(
      accountAction("UPDATE_PASSWORD" as "twoFactor")
    ).rejects.toThrow("refused")
    await expect(accountAction("password" as "twoFactor")).rejects.toThrow(
      "refused"
    )
    expect(start).not.toHaveBeenCalled()
  })

  it("refuses a demo guest", async () => {
    session.email = "x@guest.wattprint.local"
    await expect(accountAction("twoFactor")).rejects.toThrow("refused")
    expect(start).not.toHaveBeenCalled()
  })

  it("refuses an action it does not know", async () => {
    await expect(
      accountAction("delete_account" as "twoFactor")
    ).rejects.toThrow("refused")
    expect(start).not.toHaveBeenCalled()
  })
})
