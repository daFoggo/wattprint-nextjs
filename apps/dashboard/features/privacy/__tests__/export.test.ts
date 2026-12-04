import { beforeEach, describe, expect, it, vi } from "vitest"

import { ApiError } from "@/lib/errors"

vi.mock("server-only", () => ({}))
const apiFetch = vi.fn()
const apiResponse = vi.fn()
vi.mock("@/lib/http", () => ({
  apiFetch: (path: string) => apiFetch(path),
  apiResponse: (path: string) => apiResponse(path),
}))

const { fetchMyData } = await import("../server")

const USER = "0b0e5c6a-3f0e-4a52-9a55-0d8a6a1a2b3c"
const profile = {
  id: USER,
  email: "a@wattprint.example",
  full_name: "A",
  is_active: true,
  roles: [],
}
const preferences = {
  notify_anomaly: false,
  notify_tier: true,
  weekly_summary: false,
}
const consents = [
  {
    purpose: "wappi",
    granted: true,
    version: "1",
    at: "2026-12-01T10:00:00Z",
    current_version: "1",
  },
]
const sent = [
  {
    created_at: "2026-12-01T10:00:00Z",
    party: "openai",
    purpose: "chat",
    data: ["question"],
    detail: null,
  },
]
const home = {
  id: USER,
  name: "Home",
  home_type: "house",
  floor_area_m2: "72.50",
  occupants: 3,
  billing_cycle_day: 1,
  province_code: null,
  role: "owner",
  detail: "full",
  ai_detail: null,
  ai_detail_effective: "daily",
}
const kept = {
  levels: [{ level: "1d", keep_days: null, oldest: "2026-01-01" }],
  erased_before: null,
  can_erase: true,
}
const household = [
  { user_id: USER, name: "A", email: null, role: "owner", detail: "full" },
]

const answers =
  (theHome: object | Error, extra: Record<string, unknown> = {}) =>
  async (path: string) => {
    if (path === "/homes/current" && theHome instanceof Error) throw theHome
    return {
      "/users/me": profile,
      "/users/me/preferences": preferences,
      "/users/me/consents": consents,
      "/homes/current": theHome,
      "/homes/current/privacy": kept,
      "/homes/current/members": household,
      ...extra,
    }[path]
  }

beforeEach(() => {
  apiFetch.mockReset()
  apiResponse.mockReset()
  apiResponse.mockImplementation(async () => Response.json(sent))
})

describe("fetchMyData", () => {
  it("gathers the account's data, the home's and the household", async () => {
    apiFetch.mockImplementation(answers(home))
    expect(await fetchMyData("t")).toEqual({
      profile,
      preferences,
      consents,
      sent_outside: sent,
      home,
      kept,
      household,
    })
  })

  it("keeps only the fields it knows", async () => {
    apiFetch.mockImplementation(
      answers(home, { "/users/me": { ...profile, password_hash: "x" } })
    )
    expect((await fetchMyData("t")).profile).toEqual(profile)
  })

  it("refuses an answer of another shape", async () => {
    apiFetch.mockImplementation(answers(home, { "/users/me": {} }))
    await expect(fetchMyData("t")).rejects.toThrow()
  })

  it("asks no household for a demo visitor", async () => {
    apiFetch.mockImplementation(answers({ ...home, role: "viewer" }))
    expect((await fetchMyData("t")).household).toBeNull()
  })

  it("still exports an account without a home", async () => {
    apiFetch.mockImplementation(
      answers(new ApiError(404, "Not Found", { code: "home_not_found" }))
    )
    const data = await fetchMyData("t")
    expect(data.profile).toEqual(profile)
    expect([data.home, data.kept, data.household]).toEqual([null, null, null])
  })

  it.each([new ApiError(404, "Not Found"), new ApiError(503, "Down")])(
    "fails whole on %s",
    async (error) => {
      apiFetch.mockImplementation(answers(error))
      await expect(fetchMyData("t")).rejects.toThrow()
    }
  )

  it("fails when a service could not say what it sent", async () => {
    apiFetch.mockImplementation(answers(home))
    apiResponse.mockImplementation(async () =>
      Response.json(sent, { headers: { "X-Missing-Services": "energy" } })
    )
    await expect(fetchMyData("t")).rejects.toThrow("energy")
  })
})
