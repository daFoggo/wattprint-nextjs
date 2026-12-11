import { beforeEach, describe, expect, it, vi } from "vitest"
import { ZodError } from "zod"

vi.mock("server-only", () => ({}))
vi.mock("@/lib/dal", () => ({ demoGuestSecret: () => "web-secret" }))
let incoming = new Headers()
vi.mock("next/headers", () => ({ headers: async () => incoming }))
const apiFetch = vi.fn()
vi.mock("@/lib/http", () => ({
  apiFetch: (...a: unknown[]) => apiFetch(...a),
}))

const {
  changePassword,
  confirmEmailChange,
  deleteAccount,
  disableTotp,
  endOtherSessions,
  endSession,
  fetchAccount,
  fetchSessions,
  renameAccount,
  requestEmailChange,
  requestPasswordReset,
  sendStepUp,
  unlinkGoogle,
  verifyStepUp,
} = await import("../server")

describe("account server calls", () => {
  beforeEach(() => {
    apiFetch.mockReset()
  })

  it("fetches and parses the account", async () => {
    const account = {
      email: "an@example.com",
      email_verified: true,
      full_name: "Trần Văn An",
      has_password: true,
      totp_enabled: false,
      google_linked: true,
    }
    apiFetch.mockResolvedValue(account)
    await expect(fetchAccount("tok")).resolves.toEqual(account)
    expect(apiFetch).toHaveBeenCalledWith("/users/me/account", { token: "tok" })
  })

  it("renames the account and parses the user", async () => {
    const user = {
      id: "01950000-0000-7000-8000-000000000001",
      email: "an@example.com",
      full_name: "Trần An",
      is_active: true,
    }
    apiFetch.mockResolvedValue(user)
    await expect(renameAccount("tok", "Trần An")).resolves.toEqual(user)
    expect(apiFetch).toHaveBeenCalledWith("/users/me", {
      token: "tok",
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name: "Trần An" }),
    })
  })

  it("fetchSessions rejects a malformed answer", async () => {
    apiFetch.mockResolvedValue([{ id: "s1", current: "yes" }])
    await expect(fetchSessions("tok")).rejects.toBeInstanceOf(ZodError)
  })

  it("encodes session id on endSession and posts sign-out-others", async () => {
    apiFetch.mockResolvedValue(undefined)
    await endSession("tok", "sid/1 2")
    expect(apiFetch).toHaveBeenCalledWith("/users/me/sessions/sid%2F1%202", {
      token: "tok",
      method: "DELETE",
    })
    await endOtherSessions("tok")
    expect(apiFetch).toHaveBeenLastCalledWith(
      "/users/me/sessions/sign-out-others",
      { token: "tok", method: "POST" }
    )
  })

  it("sends and verifies step-up codes", async () => {
    apiFetch.mockResolvedValueOnce(undefined)
    await sendStepUp("tok", "password")
    expect(apiFetch).toHaveBeenCalledWith("/users/me/step-up", {
      token: "tok",
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ purpose: "password" }),
    })

    apiFetch.mockResolvedValueOnce({ token: "su-token", expires_in: 300 })
    await expect(verifyStepUp("tok", "password", "042137")).resolves.toEqual({
      token: "su-token",
      expires_in: 300,
    })
    expect(apiFetch).toHaveBeenLastCalledWith("/users/me/step-up/verify", {
      token: "tok",
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ purpose: "password", code: "042137" }),
    })
  })

  it("sends X-Step-Up only when given", async () => {
    apiFetch
      .mockResolvedValue(undefined)
      .mockResolvedValueOnce({ sessions_revoked: true })
      .mockResolvedValueOnce({ sessions_revoked: true })

    await changePassword("tok", "Secret123456!")
    expect(apiFetch.mock.calls[0]![1].headers).not.toHaveProperty("X-Step-Up")

    await changePassword("tok", "Secret123456!", "su-1")
    expect(apiFetch.mock.calls[1]![1].headers).toMatchObject({
      "Content-Type": "application/json",
      "X-Step-Up": "su-1",
    })

    await requestEmailChange("tok", "new@example.com")
    expect(apiFetch.mock.calls[2]![1].headers).not.toHaveProperty("X-Step-Up")

    await requestEmailChange("tok", "new@example.com", "su-2")
    expect(apiFetch.mock.calls[3]![1].headers).toMatchObject({
      "X-Step-Up": "su-2",
    })

    await unlinkGoogle("tok")
    expect(apiFetch.mock.calls[4]![1].headers).toBeUndefined()

    await unlinkGoogle("tok", "su-3")
    expect(apiFetch.mock.calls[5]![1].headers).toEqual({ "X-Step-Up": "su-3" })

    await disableTotp("tok")
    expect(apiFetch.mock.calls[6]![1].headers).toBeUndefined()

    await disableTotp("tok", "su-4")
    expect(apiFetch.mock.calls[7]![1].headers).toEqual({ "X-Step-Up": "su-4" })

    await expect(deleteAccount("tok")).resolves.toBeUndefined()
    expect(apiFetch.mock.calls[8]![1].headers).toBeUndefined()

    apiFetch.mockResolvedValueOnce({ saga_id: "saga-1" })
    await expect(deleteAccount("tok", "su-5")).resolves.toEqual({
      saga_id: "saga-1",
    })
    expect(apiFetch.mock.calls[9]![1].headers).toEqual({ "X-Step-Up": "su-5" })
  })

  it("returns the password change and session revocation results", async () => {
    apiFetch.mockResolvedValue({ sessions_revoked: false })
    await expect(changePassword("tok", "Secret123456!")).resolves.toEqual({
      sessions_revoked: false,
    })
  })

  it("rejects a password change response without a boolean revocation result", async () => {
    apiFetch.mockResolvedValue({ sessions_revoked: "false" })
    await expect(changePassword("tok", "Secret123456!")).rejects.toBeInstanceOf(
      ZodError
    )
  })

  it("confirms email change and parses the updated user and revocation result", async () => {
    const user = {
      id: "01950000-0000-7000-8000-000000000001",
      email: "new@example.com",
      full_name: "An",
      is_active: true,
    }
    const result = { ...user, sessions_revoked: false }
    apiFetch.mockResolvedValueOnce(result).mockResolvedValueOnce(user)
    await expect(confirmEmailChange("tok", "123456")).resolves.toEqual(result)
    expect(apiFetch).toHaveBeenCalledWith("/users/me/email/confirm", {
      token: "tok",
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: "123456" }),
    })
    await expect(confirmEmailChange("tok", "123456")).rejects.toBeInstanceOf(
      ZodError
    )
  })

  it("password reset sends the visitor from headers and the secret", async () => {
    incoming = new Headers({ "x-real-ip": "203.0.113.7" })
    apiFetch.mockResolvedValue(undefined)
    await requestPasswordReset("an@example.com")
    expect(apiFetch).toHaveBeenCalledWith("/users/password-reset", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Demo-Secret": "web-secret",
        "X-Demo-Visitor": "203.0.113.7",
      },
      body: JSON.stringify({ email: "an@example.com" }),
    })
    expect(apiFetch.mock.calls[0]![1]).not.toHaveProperty("token")
  })
})
