import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))
const http = vi.hoisted(() => ({ apiFetch: vi.fn(), apiResponse: vi.fn() }))
vi.mock("@/lib/http", () => http)

import { fetchAlerts } from "../server"

const reply = (body: unknown, total?: string) =>
  new Response(JSON.stringify(body), {
    headers: total ? { "X-Total-Count": total } : {},
  })

beforeEach(() => vi.resetAllMocks())

describe("fetchAlerts", () => {
  it("asks for the page's window and reads the total from the header", async () => {
    http.apiResponse.mockResolvedValue(reply([], "205"))
    await expect(fetchAlerts("tok", 3)).resolves.toEqual({
      alerts: [],
      total: 205,
    })
    expect(http.apiResponse.mock.calls[0]![0]).toBe(
      "/insights/alerts?limit=5&offset=10"
    )
  })

  it("requests only open alerts when showing the overview", async () => {
    http.apiResponse.mockResolvedValue(reply([], "19"))
    await expect(fetchAlerts("tok", 1, "open")).resolves.toMatchObject({
      total: 19,
    })
    expect(http.apiResponse.mock.calls[0]![0]).toBe(
      "/insights/alerts?limit=5&offset=0&status=open"
    )
  })

  it("rejects a missing count and a body that is not alerts", async () => {
    http.apiResponse.mockResolvedValueOnce(reply([]))
    await expect(fetchAlerts("tok", 1)).rejects.toThrow("Invalid X-Total-Count")
    http.apiResponse.mockResolvedValueOnce(reply({ not: "a list" }, "0"))
    await expect(fetchAlerts("tok", 1)).rejects.toThrow()
  })
})
