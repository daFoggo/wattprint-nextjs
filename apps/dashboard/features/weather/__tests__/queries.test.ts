import { beforeEach, describe, expect, it, vi } from "vitest"

import { ApiError } from "@/lib/errors"

vi.mock("server-only", () => ({}))
vi.mock("next/cache", () => ({ cacheLife: () => {} }))
vi.mock("@/lib/dal", () => ({
  requirePermission: async () => ({ accessToken: "tok" }),
}))
const server = vi.hoisted(() => ({ fetchWeather: vi.fn() }))
vi.mock("../server", () => server)

import { getWeather } from "../queries"

const missing = (code: string) => new ApiError(404, "x", { code })
beforeEach(() => vi.resetAllMocks())

describe("getWeather", () => {
  it("asks for English only on en, Vietnamese otherwise", async () => {
    server.fetchWeather.mockResolvedValue({ province: "Hue" })
    await getWeather("en")
    await getWeather("fr")
    expect(server.fetchWeather.mock.calls).toEqual([
      ["tok", "en"],
      ["tok", "vi"],
    ])
  })

  it("tells a home without a province from an account without a home", async () => {
    server.fetchWeather.mockRejectedValueOnce(missing("home_location_unset"))
    await expect(getWeather("vi")).resolves.toBe("unset")
    server.fetchWeather.mockRejectedValueOnce(missing("home_not_found"))
    await expect(getWeather("vi")).resolves.toBeNull()
  })

  it("throws a weather outage and any other 404", async () => {
    server.fetchWeather.mockRejectedValueOnce(new ApiError(502, "outage"))
    await expect(getWeather("vi")).rejects.toMatchObject({ status: 502 })
    server.fetchWeather.mockRejectedValueOnce(missing("something_else"))
    await expect(getWeather("vi")).rejects.toMatchObject({ status: 404 })
  })
})
