import { describe, expect, it, vi } from "vitest"
import { ApiError } from "@/lib/errors"
import {
  getAiHome,
  getConsents,
  getMembers,
  getOutbound,
  getPrivacy,
} from "../queries"

vi.mock("server-only", () => ({}))
vi.mock("@/lib/dal", () => ({
  requirePermission: async () => ({ accessToken: "token" }),
}))

const server = vi.hoisted(() => ({
  fetchAiHome: vi.fn(),
  fetchPrivacy: vi.fn(),
  fetchOutbound: vi.fn(),
  fetchConsents: vi.fn(),
  fetchMembers: vi.fn(),
}))
vi.mock("../server", () => server)

describe("privacy reads", () => {
  it("reads account notices independently of the home", async () => {
    server.fetchConsents.mockResolvedValue([])
    server.fetchOutbound.mockResolvedValue([])
    await expect(Promise.all([getConsents(), getOutbound()])).resolves.toEqual([
      [],
      [],
    ])
    expect(server.fetchAiHome).not.toHaveBeenCalled()
    expect(server.fetchPrivacy).not.toHaveBeenCalled()
  })

  it("handles a missing home and propagates other errors", async () => {
    const noHome = new ApiError(404, "no home", { code: "home_not_found" })
    const unavailable = new ApiError(503, "offline")
    server.fetchAiHome.mockRejectedValue(noHome)
    server.fetchPrivacy
      .mockRejectedValueOnce(noHome)
      .mockRejectedValueOnce(unavailable)
    await expect(getAiHome()).resolves.toBeNull()
    await expect(getPrivacy()).resolves.toBeNull()
    await expect(getPrivacy()).rejects.toBe(unavailable)
  })

  it("loads household members without re-reading the caller's home role", async () => {
    server.fetchAiHome.mockClear()
    server.fetchMembers.mockResolvedValue([])
    await expect(getMembers()).resolves.toEqual([])
    expect(server.fetchAiHome).not.toHaveBeenCalled()
  })
})
