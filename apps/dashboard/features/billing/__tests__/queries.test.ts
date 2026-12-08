import { beforeEach, describe, expect, it, vi } from "vitest"

import { ApiError } from "@/lib/errors"

vi.mock("server-only", () => ({}))
vi.mock("next/cache", () => ({ cacheLife: () => {} }))
vi.mock("@/lib/dal", () => ({
  requirePermission: async () => ({ accessToken: "tok" }),
}))
const server = vi.hoisted(() => ({
  fetchCurrentBill: vi.fn(),
  fetchBillHistory: vi.fn(),
  fetchForecast: vi.fn(),
  fetchDeviceForecasts: vi.fn(),
}))
vi.mock("../server", () => server)

import {
  getBillHistory,
  getCurrentBill,
  getDeviceForecasts,
  getForecast,
} from "../queries"

const notFound = () => new ApiError(404, "none")
beforeEach(() => vi.resetAllMocks())

describe("billing queries", () => {
  it("passes the session token and returns the bill", async () => {
    server.fetchCurrentBill.mockResolvedValue({ amount: 5 })
    await expect(getCurrentBill()).resolves.toEqual({ amount: 5 })
    expect(server.fetchCurrentBill).toHaveBeenCalledWith("tok")
  })

  it("reads a 404 as no bill, forecast or device forecast", async () => {
    server.fetchCurrentBill.mockRejectedValue(notFound())
    server.fetchForecast.mockRejectedValue(notFound())
    server.fetchDeviceForecasts.mockRejectedValue(notFound())
    await expect(getCurrentBill()).resolves.toBeNull()
    await expect(getForecast()).resolves.toBeNull()
    await expect(getDeviceForecasts()).resolves.toBeNull()
  })

  it("lets any other failure through", async () => {
    server.fetchForecast.mockRejectedValue(new ApiError(500, "down"))
    await expect(getForecast()).rejects.toMatchObject({ status: 500 })
    server.fetchCurrentBill.mockRejectedValue(new TypeError("bad"))
    await expect(getCurrentBill()).rejects.toBeInstanceOf(TypeError)
  })

  it("turns no ended cycles, or no home, into null", async () => {
    server.fetchBillHistory.mockResolvedValueOnce([])
    await expect(getBillHistory()).resolves.toBeNull()
    server.fetchBillHistory.mockRejectedValueOnce(notFound())
    await expect(getBillHistory()).resolves.toBeNull()
    server.fetchBillHistory.mockResolvedValueOnce([{ amount: 1 }])
    await expect(getBillHistory()).resolves.toEqual([{ amount: 1 }])
  })
})
