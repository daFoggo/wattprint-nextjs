import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))
const refresh = vi.fn()
vi.mock("next/cache", () => ({ refresh }))
const requirePermission = vi.fn(async (_p: string) => ({
  accessToken: "token",
}))
vi.mock("@/lib/dal", () => ({
  requirePermission: (p: string) => requirePermission(p),
}))
const postAction = vi.fn()
vi.mock("../server", () => ({
  postAction: (...a: unknown[]) => postAction(...a),
}))

const { runWappiAction } = await import("../actions")
const { ApiError } = await import("@/lib/errors")

const ID = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"

beforeEach(() => {
  vi.clearAllMocks()
})

describe("runWappiAction", () => {
  it("checks the session, calls the backend with the token, then re-reads the page", async () => {
    postAction.mockResolvedValue({ id: ID, status: "succeeded" })
    const out = await runWappiAction(ID, "confirm")
    expect(requirePermission).toHaveBeenCalledWith("account:view")
    expect(postAction).toHaveBeenCalledWith("token", ID, "confirm")
    expect(refresh).toHaveBeenCalledOnce()
    expect(out).toEqual({ ok: true, result: { id: ID, status: "succeeded" } })
  })

  it("re-reads after an undo too, not after a cancel (nothing changed)", async () => {
    postAction.mockResolvedValue({ id: ID, status: "undone" })
    await runWappiAction(ID, "undo")
    expect(refresh).toHaveBeenCalledOnce()
    refresh.mockClear()
    await runWappiAction(ID, "cancel")
    expect(refresh).not.toHaveBeenCalled()
  })

  it("refuses a bad id or verb before any call", async () => {
    await expect(runWappiAction("../x", "confirm")).rejects.toThrow()
    await expect(
      runWappiAction(ID, "delete" as unknown as "confirm")
    ).rejects.toThrow()
    expect(postAction).not.toHaveBeenCalled()
  })

  it("returns the backend's refusal as a code, and rethrows anything else", async () => {
    postAction.mockRejectedValueOnce(
      new ApiError(409, "gone", { code: "undo_expired" })
    )
    expect(await runWappiAction(ID, "undo")).toEqual({
      ok: false,
      code: "undo_expired",
    })
    expect(refresh).not.toHaveBeenCalled()
    postAction.mockRejectedValueOnce(new ApiError(500, "boom"))
    await expect(runWappiAction(ID, "confirm")).rejects.toThrow("boom")
  })
})
