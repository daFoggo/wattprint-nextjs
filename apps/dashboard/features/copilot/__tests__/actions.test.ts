import { describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))
const refresh = vi.fn()
vi.mock("next/cache", () => ({ refresh }))
vi.mock("@/lib/dal", () => ({
  requirePermission: vi.fn(async () => ({ accessToken: "token" })),
}))
const putFeedback = vi.fn()
const putConsent = vi.fn()
vi.mock("../server", () => ({
  putFeedback: (...a: unknown[]) => putFeedback(...a),
  putConsent: (...a: unknown[]) => putConsent(...a),
}))

const { rateAnswerAction, setConsentAction } = await import("../actions")

const ID = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"

describe("what an action lets out", () => {
  it("shares an answer's content on a true boolean only", async () => {
    await rateAnswerAction(ID, "down", "false" as unknown as boolean)
    expect(putFeedback).toHaveBeenLastCalledWith("token", ID, "down", false)
    await rateAnswerAction(ID, "down", true)
    expect(putFeedback).toHaveBeenLastCalledWith("token", ID, "down", true)
  })

  it("refuses an unknown purpose or a non-boolean consent", async () => {
    await expect(setConsentAction("sms" as "voice", true)).rejects.toThrow()
    await expect(
      setConsentAction("voice", "yes" as unknown as boolean)
    ).rejects.toThrow()
    expect(putConsent).not.toHaveBeenCalled()
  })

  it("re-reads the page after a consent changes (the privacy page shows it)", async () => {
    await setConsentAction("voice", true)
    expect(putConsent).toHaveBeenCalledWith("token", "voice", true)
    expect(refresh).toHaveBeenCalledOnce()
  })
})
