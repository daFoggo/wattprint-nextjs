import { describe, expect, it, vi } from "vitest"

import { ApiError } from "@/lib/errors"

vi.mock("server-only", () => ({}))
// React's `cache` memoizes only inside a server request; this stand-in keys by the arguments the same way.
vi.mock("react", async (orig) => ({
  ...(await orig<typeof import("react")>()),
  cache: <A extends unknown[], R>(fn: (...a: A) => R) => {
    const seen = new Map<string, R>()
    return (...a: A) => {
      const key = JSON.stringify(a)
      if (!seen.has(key)) seen.set(key, fn(...a))
      return seen.get(key)!
    }
  },
}))
vi.mock("next/cache", () => ({ io: async () => {} }))
const rethrow = vi.hoisted(() => vi.fn())
vi.mock("next/navigation", () => ({ unstable_rethrow: rethrow }))
vi.mock("next-intl/server", () => ({
  getTranslations: async () => (key: string) => key,
}))
vi.mock("@/lib/dal", () => ({
  requirePermission: async () => ({ accessToken: "token" }),
}))
const device = {
  id: "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b",
  type: "kettle",
  tip: null,
  watts: 0,
  avg_on_w: 0,
  peak_w: 0,
  month_kwh: 2,
  week_kwh: [],
}
const fetchDevices = vi.fn(async () => [device])
const fetchDevice = vi.fn(async () => device)
const fetchOverview = vi.fn(async () => ({
  live: null,
  today: { kwh: 3, typical_kwh: null },
}))
// A member who sees days only (R4.3).
const refuse = () => {
  throw new ApiError(403, "no", { code: "detail_restricted" })
}
const fetchSeries = vi.fn(async (): Promise<unknown[]> => refuse())
const fetchExpected = vi.fn(async (): Promise<unknown[]> => refuse())
const fetchAway = vi.fn(
  async (_since?: Date, _until?: Date): Promise<unknown[]> => []
)
let detail = "daily"
vi.mock("../server", () => ({
  fetchOverview: () => fetchOverview(),
  fetchDetail: async () => detail,
  fetchSeries: () => fetchSeries(),
  fetchExpected: () => fetchExpected(),
  fetchAway: (_token: string, since: Date, until: Date) =>
    fetchAway(since, until),
  fetchActivity: async () => refuse(),
  fetchDevices: () => fetchDevices(),
  fetchDevice: () => fetchDevice(),
}))

const {
  getActivity,
  getAwayPeriods,
  getDashboard,
  getDevice,
  getDevices,
  getPower,
} = await import("../queries")

describe("getDevice", () => {
  // 1.000.000 đ over the cycle's 400 kWh: 2.500 đ/kWh, whatever the devices' calendar-month kWh add up to.
  const bill = { amount_total: 1_000_000, kwh: 400 }

  it("shares the list and detail reads across billing variants", async () => {
    await getDevices()
    const plain = await getDevice(device.id)
    const [list, priced] = await Promise.all([
      getDevices(bill),
      getDevice(device.id, bill),
    ])
    expect(fetchDevices).toHaveBeenCalledTimes(1)
    expect(fetchDevice).toHaveBeenCalledTimes(1)
    expect(plain?.month_amount).toBe(5400)
    expect(list?.[0]?.month_amount).toBe(5000)
    expect(priced?.month_amount).toBe(5000)
  })

  it("prices a detail from the bill alone, and falls back before the cycle has kWh", async () => {
    vi.resetModules()
    fetchDevices.mockClear()
    const { getDevice } = await import("../queries")
    expect((await getDevice(device.id, bill))?.month_amount).toBe(5000)
    expect(fetchDevices).not.toHaveBeenCalled()
    const empty = await getDevice(device.id, { amount_total: 0, kwh: 0 })
    expect(empty?.month_amount).toBe(5400)
  })

  it("can read an unpriced detail without loading the device list or meter", async () => {
    vi.resetModules()
    fetchDevices.mockClear()
    fetchOverview.mockClear()
    const { getDevice } = await import("../queries")
    expect((await getDevice(device.id))?.id).toBe(device.id)
    expect(fetchDevices).not.toHaveBeenCalled()
    expect(fetchOverview).not.toHaveBeenCalled()
  })

  it("reads device rows while billing is pending without loading the meter", async () => {
    vi.resetModules()
    fetchDevices.mockClear()
    fetchOverview.mockClear()
    const { getDevices } = await import("../queries")
    let resolveBill!: (current: { amount_total: number; kwh: number }) => void
    const pending = new Promise<{ amount_total: number; kwh: number }>(
      (resolve) => {
        resolveBill = resolve
      }
    )
    const rows = getDevices(pending)
    try {
      await vi.waitFor(() => expect(fetchDevices).toHaveBeenCalledTimes(1))
      expect(fetchOverview).not.toHaveBeenCalled()
    } finally {
      resolveBill({ amount_total: 500_000, kwh: 250 })
    }
    expect((await rows)?.[0]?.month_amount).toBe(4000)
  })

  it("returns null for the backend's missing home response", async () => {
    vi.resetModules()
    const { ApiError } = await import("@/lib/errors")
    const noHome = new ApiError(404, "no home", { code: "home_not_found" })
    fetchDevices.mockRejectedValueOnce(noHome)
    fetchDevice.mockRejectedValueOnce(noHome)
    const { getDevice, getDevices } = await import("../queries")
    await expect(getDevices()).resolves.toBeNull()
    await expect(getDevice(device.id)).resolves.toBeNull()
  })
})

describe("a member who sees days only", () => {
  it("gets the days of the series, today from the overview, and no by-the-moment figures", async () => {
    // The backend answers a daily member's series with the day buckets already over.
    const yesterday = new Date(Date.now() - 86_400_000).toISOString()
    fetchSeries.mockResolvedValueOnce([
      { ts: yesterday, avg_w: 1, min_w: 90, energy_wh: 5000 },
    ])
    const data = await getDashboard()
    expect(data?.byDay).toBe(true)
    expect(data?.days.map((d) => d.value)).toEqual([5, 3])
    expect(data?.baseline).toEqual([])
    expect(await getPower()).toBeNull()
    expect(await getActivity()).toEqual([])
  })
})

describe("minute detail no longer kept", () => {
  const point = { ts: "2026-01-01T00:00:00Z", avg_w: 1, min_w: 1, energy_wh: 1 }

  it.each([true, false])("flags the day range: %s", async (coarsened) => {
    vi.resetModules() // a new request: React.cache starts empty
    detail = "full"
    fetchExpected.mockResolvedValue([])
    fetchSeries.mockResolvedValue([{ ...point, coarsened }])
    const next = await import("../queries")
    expect((await next.getPower())?.coarsened).toBe(coarsened)
  })
})

describe("getAwayPeriods", () => {
  it("returns away periods on success and falls back to [] on backend failure", async () => {
    const period = {
      start: Date.parse("2026-12-16T00:00:00+07:00"),
      end: Date.parse("2026-12-18T00:00:00+07:00"),
      kind: "away",
      confidence: 0.9,
    }
    fetchAway.mockResolvedValueOnce([period])
    expect(await getAwayPeriods()).toEqual([period])

    vi.resetModules()
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {})
    fetchAway.mockRejectedValueOnce(new ApiError(500, "boom"))
    try {
      const next = await import("../queries")
      expect(await next.getAwayPeriods()).toEqual([])
      expect(errorSpy).toHaveBeenCalled()
    } finally {
      errorSpy.mockRestore()
    }
  })

  it("asks for the last 90 days, ending now", async () => {
    vi.resetModules()
    await (await import("../queries")).getAwayPeriods()
    const [since, until] = fetchAway.mock.calls.at(-1)!
    expect(until!.getTime() - since!.getTime()).toBe(90 * 86_400_000)
    expect(Math.abs(until!.getTime() - Date.now())).toBeLessThan(60_000)
  })

  it("lets a Next redirect through instead of hiding it as an outage", async () => {
    vi.resetModules()
    const redirect = new Error("NEXT_REDIRECT")
    fetchAway.mockRejectedValueOnce(redirect)
    rethrow.mockImplementationOnce((e: unknown) => {
      throw e
    })
    const next = await import("../queries")
    await expect(next.getAwayPeriods()).rejects.toBe(redirect)
  })
})

describe("getTodayUsual", () => {
  const at = (time: string) => Date.parse(`2026-12-16T${time}+07:00`)

  it.each([
    ["00:00", true],
    ["11:00", false],
  ])("marks today away when the home left at %s", async (left, away) => {
    vi.resetModules()
    vi.useFakeTimers({ toFake: ["Date"], now: at("12:00") })
    try {
      fetchExpected.mockResolvedValueOnce([{ ts: at("00:00"), kwh: 1, p50: 2 }])
      fetchAway.mockResolvedValueOnce([{ start: at(left), end: at("12:00") }])
      const { getTodayUsual } = await import("../queries")
      expect(await getTodayUsual()).toEqual({ actual: 1, expected: 2, away })
    } finally {
      vi.useRealTimers()
    }
  })
})
