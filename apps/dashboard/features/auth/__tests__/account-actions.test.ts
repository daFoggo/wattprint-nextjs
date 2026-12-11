import { beforeEach, describe, expect, it, vi } from "vitest"

import { ApiError } from "@/lib/errors"

vi.mock("server-only", () => ({}))
const updateTag = vi.fn()
const refresh = vi.fn()
vi.mock("next/cache", () => ({
  updateTag: (...a: unknown[]) => updateTag(...a),
  refresh: (...a: unknown[]) => refresh(...a),
}))
const cookieSet = vi.fn()
vi.mock("next/headers", () => ({
  cookies: async () => ({ set: (...a: unknown[]) => cookieSet(...a) }),
  headers: async () => new Headers(),
}))
vi.mock("next-intl/server", () => ({
  getLocale: async () => "vi",
  getTranslations: async () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key}:${JSON.stringify(values)}` : key,
}))
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`NEXT_REDIRECT ${url}`)
  },
}))
vi.mock("@/i18n/navigation", () => ({
  getPathname: ({ href }: { href: string }) => href,
}))
const session = { accessToken: "tok", email: "an@example.com" }
vi.mock("@/lib/dal", () => ({
  SESSION_TAG: "session",
  requirePermission: async () => session,
}))
vi.mock("@/lib/env.public", () => ({
  publicEnv: { NEXT_PUBLIC_APP_URL: "https://wattprint.example" },
}))
const oauthStart = vi.fn<(...a: unknown[]) => Promise<string>>(
  async () => "https://auth.example/reauth"
)
vi.mock("@/lib/auth", () => ({
  getAuthProvider: async () => ({
    oauth: { start: (...a: unknown[]) => oauthStart(...a) },
    isExpectedError: () => false,
  }),
}))

const sendStepUp = vi.fn()
const verifyStepUp = vi.fn()
vi.mock("../server", () => ({
  sendStepUp: (...a: unknown[]) => sendStepUp(...a),
  verifyStepUp: (...a: unknown[]) => verifyStepUp(...a),
}))

const { accountError } = await import("../account")
const { reauthAction, sendStepUpAction, verifyStepUpAction } = await import(
  "../account-actions"
)

describe("step-up actions", () => {
  beforeEach(() => {
    session.email = "an@example.com"
    for (const fn of [
      sendStepUp,
      verifyStepUp,
      oauthStart,
      cookieSet,
      updateTag,
      refresh,
    ]) {
      fn.mockReset()
    }
    oauthStart.mockResolvedValue("https://auth.example/reauth")
  })

  it("verify returns the token", async () => {
    verifyStepUp.mockResolvedValue({ token: "su-token", expires_in: 300 })
    await expect(verifyStepUpAction("password", "042137")).resolves.toEqual({
      ok: true,
      token: "su-token",
    })
    expect(verifyStepUp).toHaveBeenCalledWith("tok", "password", "042137")
  })

  it("a wrong code returns the attempts left", async () => {
    verifyStepUp.mockRejectedValue(
      new ApiError(400, "Bad code", { code: "code_invalid", attempts_left: 3 })
    )
    await expect(verifyStepUpAction("password", "000000")).resolves.toEqual({
      ok: false,
      error: 'errors.codeInvalidAttempts:{"count":3}',
    })
  })

  it("step_up_required maps to stepUp", () => {
    const t = (key: string) => key
    const err = new ApiError(403, "Step-up required", {
      code: "step_up_required",
    })
    expect(accountError(err, t)).toEqual({
      ok: false,
      error: "errors.stepUpRequired",
      stepUp: true,
    })
  })

  it("guests are refused before any call", async () => {
    session.email = "guest-ab12@guest.wattprint.local"
    await expect(sendStepUpAction("password")).resolves.toEqual({
      ok: false,
      error: "errors.guest",
    })
    await expect(verifyStepUpAction("password", "123456")).resolves.toEqual({
      ok: false,
      error: "errors.guest",
    })
    expect(sendStepUp).not.toHaveBeenCalled()
    expect(verifyStepUp).not.toHaveBeenCalled()
  })

  it("reauth sets the return cookie and redirects with prompt=login", async () => {
    await expect(reauthAction()).rejects.toThrow(
      "NEXT_REDIRECT https://auth.example/reauth"
    )
    expect(cookieSet).toHaveBeenCalledWith(
      "wp-after-sign-in",
      "reauth",
      expect.objectContaining({
        path: "/",
        maxAge: 600,
        httpOnly: true,
      })
    )
    expect(oauthStart).toHaveBeenCalledWith(
      "https://wattprint.example/auth/callback",
      { reauth: true, locale: "vi" }
    )
  })
})
