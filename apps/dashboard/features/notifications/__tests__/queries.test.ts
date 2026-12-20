import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))
vi.mock("next/cache", () => ({ io: async () => {} }))
const requirePermission = vi.fn(async () => ({ accessToken: "token" }))
vi.mock("@/lib/dal", () => ({ requirePermission }))
const fetchInbox = vi.fn()
vi.mock("../server", () => ({ fetchInbox: () => fetchInbox() }))

const { getUnreadCount } = await import("../queries")

const row = (read_at: string | null) => ({ read_at })

beforeEach(() => vi.clearAllMocks())

describe("getUnreadCount", () => {
  it("counts the rows not read yet", async () => {
    fetchInbox.mockResolvedValueOnce([
      row(null),
      row("2026-12-20T01:00:00Z"),
      row(null),
    ])
    await expect(getUnreadCount()).resolves.toBe(2)
  })

  it("a failed read is no badge, so the sidebar still renders", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {})
    fetchInbox.mockRejectedValueOnce(new Error("notification down"))
    await expect(getUnreadCount()).resolves.toBe(0)
  })

  it("a missing session still redirects", async () => {
    const redirect = Object.assign(new Error("NEXT_REDIRECT"), {
      digest: "NEXT_REDIRECT;replace;/sign-in;307;",
    })
    requirePermission.mockRejectedValueOnce(redirect)
    await expect(getUnreadCount()).rejects.toBe(redirect)
  })
})
