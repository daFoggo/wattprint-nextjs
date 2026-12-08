import { beforeEach, describe, expect, it, vi } from "vitest"

import { ApiError } from "@/lib/errors"

vi.mock("server-only", () => ({}))
vi.mock("next/cache", () => ({ cacheLife: () => {} }))
vi.mock("@/lib/dal", () => ({
  requirePermission: async () => ({ accessToken: "tok" }),
}))
const server = vi.hoisted(() => ({
  fetchCohort: vi.fn(),
  fetchAlerts: vi.fn(),
  fetchWatches: vi.fn(),
}))
vi.mock("../server", () => server)

import { getAlerts, getCohort, getWatches } from "../queries"

beforeEach(() => vi.resetAllMocks())

describe("insight queries", () => {
  it("gives no cohort while the comparison has no figure for this home", async () => {
    server.fetchCohort.mockResolvedValueOnce({ kwh: null, homes: 12 })
    await expect(getCohort()).resolves.toBeNull()
    server.fetchCohort.mockRejectedValueOnce(new ApiError(404, "few homes"))
    await expect(getCohort()).resolves.toBeNull()
    server.fetchCohort.mockResolvedValueOnce({ kwh: 3, homes: 12 })
    await expect(getCohort()).resolves.toEqual({ kwh: 3, homes: 12 })
  })

  it("reads a home-less account as no alerts and no watches", async () => {
    server.fetchAlerts.mockRejectedValue(new ApiError(404, "none"))
    server.fetchWatches.mockRejectedValue(new ApiError(404, "none"))
    await expect(getAlerts()).resolves.toBeNull()
    await expect(getWatches()).resolves.toBeNull()
  })

  it("does not swallow a server error", async () => {
    server.fetchAlerts.mockRejectedValue(new ApiError(503, "down"))
    await expect(getAlerts()).rejects.toMatchObject({ status: 503 })
    server.fetchWatches.mockResolvedValue([{ id: "w" }])
    await expect(getWatches()).resolves.toEqual([{ id: "w" }])
    expect(server.fetchWatches).toHaveBeenCalledWith("tok")
  })
})
