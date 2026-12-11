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
const renameAccount = vi.fn()
const changePassword = vi.fn()
const requestEmailChange = vi.fn()
const confirmEmailChange = vi.fn()
const unlinkGoogle = vi.fn()
const disableTotp = vi.fn()
const endSession = vi.fn()
const endOtherSessions = vi.fn()
const requestPasswordReset = vi.fn()
vi.mock("../server", () => ({
  sendStepUp: (...a: unknown[]) => sendStepUp(...a),
  verifyStepUp: (...a: unknown[]) => verifyStepUp(...a),
  renameAccount: (...a: unknown[]) => renameAccount(...a),
  changePassword: (...a: unknown[]) => changePassword(...a),
  requestEmailChange: (...a: unknown[]) => requestEmailChange(...a),
  confirmEmailChange: (...a: unknown[]) => confirmEmailChange(...a),
  unlinkGoogle: (...a: unknown[]) => unlinkGoogle(...a),
  disableTotp: (...a: unknown[]) => disableTotp(...a),
  endSession: (...a: unknown[]) => endSession(...a),
  endOtherSessions: (...a: unknown[]) => endOtherSessions(...a),
  requestPasswordReset: (...a: unknown[]) => requestPasswordReset(...a),
}))

const { accountError } = await import("../account")
const { forgotPasswordAction } = await import("../actions")
const {
  changePasswordAction,
  confirmEmailChangeAction,
  disableTotpAction,
  endOtherSessionsAction,
  endSessionAction,
  reauthAction,
  renameAction,
  requestEmailChangeAction,
  sendStepUpAction,
  unlinkGoogleAction,
  verifyStepUpAction,
} = await import("../account-actions")

describe("step-up actions", () => {
  beforeEach(() => {
    session.email = "an@example.com"
    for (const fn of [
      sendStepUp,
      verifyStepUp,
      renameAccount,
      changePassword,
      requestEmailChange,
      confirmEmailChange,
      unlinkGoogle,
      disableTotp,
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

describe("account settings actions", () => {
  beforeEach(() => {
    session.email = "an@example.com"
    for (const fn of [
      renameAccount,
      changePassword,
      requestEmailChange,
      confirmEmailChange,
      unlinkGoogle,
      disableTotp,
      updateTag,
      refresh,
    ]) {
      fn.mockReset()
    }
  })

  it("rename trims and refuses empty", async () => {
    await expect(renameAction("   ")).resolves.toEqual({
      ok: false,
      error: "name.invalid",
    })
    expect(renameAccount).not.toHaveBeenCalled()

    renameAccount.mockResolvedValue({
      id: "01950000-0000-7000-8000-000000000001",
      email: "an@example.com",
      full_name: "Trần An",
      is_active: true,
    })
    await expect(renameAction("  Trần An  ")).resolves.toEqual({
      ok: true,
      fullName: "Trần An",
    })
    expect(renameAccount).toHaveBeenCalledWith("tok", "Trần An")
    expect(refresh).toHaveBeenCalledOnce()
  })

  it("password_policy shows Keycloak's reason", async () => {
    changePassword.mockRejectedValue(
      new ApiError(422, "Invalid password: minimum length 12.", {
        code: "password_policy",
        detail: "Invalid password: minimum length 12.",
      })
    )
    await expect(changePasswordAction("short", "su-1")).resolves.toEqual({
      ok: false,
      error: "Invalid password: minimum length 12.",
    })
    expect(changePassword).toHaveBeenCalledWith("tok", "short", "su-1")
    expect(refresh).not.toHaveBeenCalled()
  })

  it("reports a successful password change when sessions could not be revoked", async () => {
    changePassword.mockResolvedValue({ sessions_revoked: false })
    await expect(changePasswordAction("Secret123456!", null)).resolves.toEqual({
      ok: true,
      sessionsRevoked: false,
    })
    expect(refresh).toHaveBeenCalledOnce()
  })

  it("reports a temporary outage for both password and email changes", async () => {
    const unavailable = new ApiError(503, "Unavailable", {
      code: "account_admin_unavailable",
    })
    changePassword.mockRejectedValue(unavailable)
    confirmEmailChange.mockRejectedValue(unavailable)

    const failure = { ok: false, error: "errors.unavailable" }
    await expect(changePasswordAction("Secret123456!", null)).resolves.toEqual(
      failure
    )
    await expect(confirmEmailChangeAction("123456")).resolves.toEqual(failure)
    expect(refresh).not.toHaveBeenCalled()
    expect(updateTag).not.toHaveBeenCalled()
  })

  it("requestEmailChange trims email and passes step-up", async () => {
    requestEmailChange.mockResolvedValue(undefined)
    await expect(
      requestEmailChangeAction("  new@example.com ", "su-2")
    ).resolves.toEqual({ ok: true })
    expect(requestEmailChange).toHaveBeenCalledWith(
      "tok",
      "new@example.com",
      "su-2"
    )
    expect(refresh).toHaveBeenCalledOnce()
  })

  it("email confirm refreshes the session tag and reports the revocation result", async () => {
    confirmEmailChange.mockResolvedValue({
      id: "01950000-0000-7000-8000-000000000001",
      email: "new@example.com",
      full_name: "An",
      is_active: true,
      sessions_revoked: false,
    })
    await expect(confirmEmailChangeAction("123456")).resolves.toEqual({
      ok: true,
      sessionsRevoked: false,
    })
    expect(confirmEmailChange).toHaveBeenCalledWith("tok", "123456")
    expect(updateTag).toHaveBeenCalledWith("session")
    expect(refresh).toHaveBeenCalledOnce()
  })

  it("unlink without a password maps last_credential", async () => {
    unlinkGoogle.mockRejectedValue(
      new ApiError(409, "Last credential", { code: "last_credential" })
    )
    await expect(unlinkGoogleAction("su-3")).resolves.toEqual({
      ok: false,
      error: "errors.lastCredential",
    })
    expect(refresh).not.toHaveBeenCalled()
  })

  it("disableTotp calls the backend with step-up and refreshes", async () => {
    disableTotp.mockResolvedValue(undefined)
    await expect(disableTotpAction(null)).resolves.toEqual({ ok: true })
    expect(disableTotp).toHaveBeenCalledWith("tok", null)
    expect(refresh).toHaveBeenCalledOnce()
  })

  it("ending another user's session maps session_not_found", async () => {
    endSession.mockReset()
    endSession.mockRejectedValue(
      new ApiError(404, "Not found", { code: "session_not_found" })
    )
    await expect(endSessionAction("other-sid")).resolves.toEqual({
      ok: false,
      error: "errors.sessionNotFound",
    })
    expect(refresh).not.toHaveBeenCalled()
  })

  it("ends a session or all other sessions and refreshes", async () => {
    endSession.mockReset().mockResolvedValue(undefined)
    endOtherSessions.mockReset().mockResolvedValue(undefined)

    await expect(endSessionAction("sid-2")).resolves.toEqual({ ok: true })
    expect(endSession).toHaveBeenCalledWith("tok", "sid-2")

    await expect(endOtherSessionsAction()).resolves.toEqual({ ok: true })
    expect(endOtherSessions).toHaveBeenCalledWith("tok")
    expect(refresh).toHaveBeenCalledTimes(2)
  })
  it("refuses malformed or newline stepUp tokens without calling the backend", async () => {
    const obj = { toString: () => "tok" } as unknown as string
    const newline = "tok\r\nX-Evil: 1"

    await expect(requestEmailChangeAction("a@example.com", obj)).resolves.toMatchObject({ ok: false })
    await expect(requestEmailChangeAction("a@example.com", newline)).resolves.toMatchObject({ ok: false })
    await expect(changePasswordAction("Secret123456!", obj)).resolves.toMatchObject({ ok: false })
    await expect(changePasswordAction("Secret123456!", newline)).resolves.toMatchObject({ ok: false })
    await expect(disableTotpAction(obj)).resolves.toMatchObject({ ok: false })
    await expect(disableTotpAction(newline)).resolves.toMatchObject({ ok: false })
    await expect(unlinkGoogleAction(obj)).resolves.toMatchObject({ ok: false })
    await expect(unlinkGoogleAction(newline)).resolves.toMatchObject({ ok: false })

    expect(requestEmailChange).not.toHaveBeenCalled()
    expect(changePassword).not.toHaveBeenCalled()
    expect(disableTotp).not.toHaveBeenCalled()
    expect(unlinkGoogle).not.toHaveBeenCalled()
  })

  it("refuses malformed or newline session ids without calling the backend", async () => {
    endSession.mockReset()
    await expect(endSessionAction({} as unknown as string)).resolves.toEqual({
      ok: false,
      error: "errors.sessionNotFound",
    })
    await expect(endSessionAction("sid\nnext")).resolves.toEqual({
      ok: false,
      error: "errors.sessionNotFound",
    })
    await expect(endSessionAction("sid\n")).resolves.toEqual({
      ok: false,
      error: "errors.sessionNotFound",
    })
    expect(endSession).not.toHaveBeenCalled()
  })
})

describe("forgotPasswordAction", () => {
  beforeEach(() => {
    requestPasswordReset.mockReset()
  })

  it("forgot password always reports sent on 202", async () => {
    requestPasswordReset.mockResolvedValue(undefined)
    await expect(forgotPasswordAction("  an@example.com ")).resolves.toEqual({
      ok: true,
    })
    expect(requestPasswordReset).toHaveBeenCalledWith("an@example.com")
  })

  it("invalid email never calls the API", async () => {
    await expect(forgotPasswordAction("not-an-email")).resolves.toEqual({
      ok: false,
      error: "invalid",
    })
    expect(requestPasswordReset).not.toHaveBeenCalled()
  })

  it("429 returns the wait text", async () => {
    requestPasswordReset.mockRejectedValue(
      new ApiError(429, "Too many requests", { code: "rate_limited" })
    )
    await expect(forgotPasswordAction("an@example.com")).resolves.toEqual({
      ok: false,
      error: "rateLimited",
    })
  })
})
