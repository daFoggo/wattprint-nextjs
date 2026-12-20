import { beforeEach, describe, expect, it, vi } from "vitest"

import { ApiError } from "@/lib/errors"

vi.mock("server-only", () => ({}))
vi.mock("next/cache", () => ({ cacheLife: () => {} }))
vi.mock("@/lib/dal", () => ({
  requirePermission: async () => ({ accessToken: "tok" }),
}))
const server = vi.hoisted(() => ({
  fetchHome: vi.fn(),
  fetchPreferences: vi.fn(),
  fetchProvinces: vi.fn(),
}))
vi.mock("../server", () => server)

import {
  getHome,
  getHomeSettings,
  getPreferences,
  getProvinces,
  isDemoViewer,
  isHomeOwner,
} from "../queries"

const noHome = () => new ApiError(404, "none", { code: "home_not_found" })
beforeEach(() => vi.resetAllMocks())

describe("home queries", () => {
  it("returns null only for the backend's no-home 404", async () => {
    server.fetchHome.mockRejectedValueOnce(noHome())
    await expect(getHome()).resolves.toBeNull()
    server.fetchHome.mockRejectedValueOnce(new ApiError(404, "other"))
    await expect(getHome()).rejects.toMatchObject({ status: 404 })
  })

  it("knows a demo viewer by its role in the home", async () => {
    server.fetchHome.mockResolvedValueOnce({ role: "viewer" })
    await expect(isDemoViewer()).resolves.toBe(true)
    server.fetchHome.mockResolvedValueOnce({ role: "owner" })
    await expect(isDemoViewer()).resolves.toBe(false)
    server.fetchHome.mockRejectedValueOnce(noHome())
    await expect(isDemoViewer()).resolves.toBe(false)
  })

  it("knows the owner, the only role that may change the home (members and viewers may not)", async () => {
    server.fetchHome.mockResolvedValueOnce({ role: "owner" })
    await expect(isHomeOwner()).resolves.toBe(true)
    server.fetchHome.mockResolvedValueOnce({ role: "member" })
    await expect(isHomeOwner()).resolves.toBe(false)
    server.fetchHome.mockRejectedValueOnce(noHome())
    await expect(isHomeOwner()).resolves.toBe(false)
  })

  it("pairs the home with the preferences, and gives none without a home", async () => {
    server.fetchPreferences.mockResolvedValue({ lang: "vi" })
    server.fetchHome.mockResolvedValueOnce({ role: "owner" })
    await expect(getHomeSettings()).resolves.toEqual({
      home: { role: "owner" },
      preferences: { lang: "vi" },
    })
    server.fetchHome.mockRejectedValueOnce(noHome())
    await expect(getHomeSettings()).resolves.toBeNull()
  })

  it("reads preferences and provinces through the server calls", async () => {
    server.fetchPreferences.mockResolvedValue({ lang: "en" })
    server.fetchProvinces.mockResolvedValue(["Ha Noi"])
    await expect(getPreferences()).resolves.toEqual({ lang: "en" })
    expect(server.fetchPreferences).toHaveBeenCalledWith("tok")
    await expect(getProvinces()).resolves.toEqual(["Ha Noi"])
  })
})
