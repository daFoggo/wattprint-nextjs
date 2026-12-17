import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))
vi.mock("next/server", () => ({ connection: async () => {} }))
vi.mock("@/lib/dal", () => ({
  requireApiPermission: vi.fn(async () => ({ accessToken: "token" })),
}))
const streamActionEvents = vi.fn()
vi.mock("@/features/copilot/server", () => ({
  streamActionEvents: (...a: unknown[]) => streamActionEvents(...a),
}))

import { ApiError } from "@/lib/errors"

const { GET } = await import("../actions/[id]/events/route")

const ID = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"
const call = (id: string) =>
  GET(new Request("http://x"), { params: Promise.resolve({ id }) })

describe("GET /api/copilot/actions/[id]/events", () => {
  beforeEach(() => {
    streamActionEvents.mockReset()
    streamActionEvents.mockResolvedValue({ body: "" })
  })

  it("streams action_result SSE headers for a valid action id", async () => {
    const res = await call(ID)
    expect(res.status).toBe(200)
    expect(res.headers.get("content-type")).toBe("text/event-stream")
    expect(res.headers.get("cache-control")).toBe("no-cache, no-transform")
    expect(res.headers.get("x-accel-buffering")).toBe("no")
    expect(streamActionEvents).toHaveBeenCalledWith(
      "token",
      ID,
      expect.any(AbortSignal)
    )
  })

  it("rejects a malformed action id before calling the backend", async () => {
    const res = await call("not-a-uuid")
    expect(res.status).toBe(422)
    expect(streamActionEvents).not.toHaveBeenCalled()
  })

  it("forwards backend ApiError status and code", async () => {
    streamActionEvents.mockRejectedValue(
      new ApiError(404, "missing", { code: "action_not_found" })
    )
    const res = await call(ID)
    expect(res.status).toBe(404)
    expect(await res.json()).toMatchObject({ code: "action_not_found" })
  })
})
