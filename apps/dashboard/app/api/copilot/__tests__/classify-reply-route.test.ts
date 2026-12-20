import { beforeEach, describe, expect, it, vi } from "vitest"

import { ApiError } from "@/lib/errors"

vi.mock("server-only", () => ({}))
vi.mock("next/server", () => ({ connection: async () => {} }))
const requireApiPermission = vi.hoisted(() => vi.fn())
vi.mock("@/lib/dal", () => ({ requireApiPermission }))
const classifyReply = vi.hoisted(() => vi.fn())
vi.mock("@/features/copilot/server", () => ({ classifyReply }))

const { POST } = await import("../voice/classify-reply/route")

const ID = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"
const post = (body: unknown) =>
  POST(
    new Request("http://x/api/copilot/voice/classify-reply", {
      method: "POST",
      body: JSON.stringify(body),
    })
  )

beforeEach(() => {
  vi.resetAllMocks()
  requireApiPermission.mockResolvedValue({ accessToken: "tok" })
})

describe("POST /api/copilot/voice/classify-reply", () => {
  it("sends the reply for the card and returns the verdict", async () => {
    classifyReply.mockResolvedValue({ label: "confirm", confidence: 0.9 })
    const res = await post({ transcript: "ừ", action_id: ID, locale: "vi" })
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ label: "confirm", confidence: 0.9 })
    expect(classifyReply).toHaveBeenCalledWith("tok", {
      transcript: "ừ",
      action_id: ID,
      locale: "vi",
    })
  })

  it("refuses a body that is not one reply to one card", async () => {
    for (const body of [
      { transcript: "ừ", action_id: "x", locale: "vi" },
      { transcript: "", action_id: ID, locale: "vi" },
      { transcript: "ừ", action_id: ID, locale: "vi", extra: 1 },
    ]) {
      expect((await post(body)).status).toBe(422)
    }
    expect(classifyReply).not.toHaveBeenCalled()
  })

  it("passes the backend's refusal through as its code", async () => {
    classifyReply.mockRejectedValue(
      new ApiError(409, "conflict", { code: "action_conflict" })
    )
    const res = await post({ transcript: "ừ", action_id: ID, locale: "vi" })
    expect(res.status).toBe(409)
    expect(await res.json()).toMatchObject({ code: "action_conflict" })
  })

  it("answers 401 without a session", async () => {
    requireApiPermission.mockResolvedValue(new Response(null, { status: 401 }))
    expect(
      (await post({ transcript: "ừ", action_id: ID, locale: "vi" })).status
    ).toBe(401)
  })
})
