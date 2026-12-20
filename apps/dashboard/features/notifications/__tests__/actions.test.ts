import { beforeEach, describe, expect, it, vi } from "vitest"

import { ApiError } from "@/lib/errors"

vi.mock("server-only", () => ({}))
const refresh = vi.fn()
vi.mock("next/cache", () => ({ refresh }))
vi.mock("@/lib/dal", () => ({
  requirePermission: vi.fn(async () => ({ accessToken: "token" })),
}))
const markRead = vi.fn()
const markAllRead = vi.fn()
vi.mock("../server", () => ({
  markRead: (...a: unknown[]) => markRead(...a),
  markAllRead: (...a: unknown[]) => markAllRead(...a),
}))

const { markNotificationReadAction, markAllNotificationsReadAction } =
  await import("../actions")

const ID = "01a1eadb-8578-707d-9d47-51f1374e3153"

beforeEach(() => vi.clearAllMocks())

describe("markNotificationReadAction", () => {
  it("marks the row read and re-reads the page and the badge", async () => {
    await markNotificationReadAction(ID)
    expect(markRead).toHaveBeenCalledWith("token", ID)
    expect(refresh).toHaveBeenCalledOnce()
  })

  it("a bad id never reaches the backend", async () => {
    await markNotificationReadAction("../read-all")
    expect(markRead).not.toHaveBeenCalled()
  })

  it("a row already gone is nothing to do; a server failure still throws", async () => {
    markRead.mockRejectedValueOnce(new ApiError(404, "gone"))
    await expect(markNotificationReadAction(ID)).resolves.toBeUndefined()
    markRead.mockRejectedValueOnce(new ApiError(503, "down"))
    await expect(markNotificationReadAction(ID)).rejects.toThrow("down")
  })
})

describe("markAllNotificationsReadAction", () => {
  it("marks everything read and re-reads", async () => {
    await markAllNotificationsReadAction()
    expect(markAllRead).toHaveBeenCalledWith("token")
    expect(refresh).toHaveBeenCalledOnce()
  })
})
