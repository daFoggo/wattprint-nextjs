import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))
vi.mock("next/server", () => ({ connection: async () => {} }))
vi.mock("@/lib/dal", () => ({
  requireApiPermission: vi.fn(async () => ({ accessToken: "token" })),
}))
const streamChat = vi.fn()
vi.mock("@/features/copilot/server", () => ({
  streamChat: (...a: unknown[]) => streamChat(...a),
}))

const { POST } = await import("../chat/route")

const call = (body: unknown) =>
  POST(new Request("http://x", { method: "POST", body: JSON.stringify(body) }))

describe("POST /api/copilot/chat", () => {
  beforeEach(() => {
    streamChat.mockReset()
    streamChat.mockResolvedValue({ body: "" })
  })

  it("forwards the capabilities the client declares", async () => {
    const res = await call({
      question: "hi",
      lang: "vi",
      capabilities: ["actions_v1"],
    })
    expect(res.status).toBe(200)
    expect(streamChat).toHaveBeenCalledWith("token", {
      question: "hi",
      lang: "vi",
      capabilities: ["actions_v1"],
    })
  })

  it("still refuses a field it does not know, and a capability it does not offer", async () => {
    expect(
      (await call({ question: "hi", lang: "vi", admin: true })).status
    ).toBe(422)
    expect(
      (await call({ question: "hi", lang: "vi", capabilities: ["root"] }))
        .status
    ).toBe(422)
    expect(streamChat).not.toHaveBeenCalled()
  })
})
