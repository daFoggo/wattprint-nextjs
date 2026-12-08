import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ApiError } from "../errors"

vi.mock("server-only", () => ({}))
vi.mock("next/cache", () => ({ io: async () => {} }))
const headerList = vi.hoisted(() => ({ has: vi.fn(() => false) }))
vi.mock("next/headers", () => ({ headers: async () => headerList }))
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`)
  },
}))
vi.mock("next-intl/server", () => ({ getLocale: async () => "vi" }))
vi.mock("@/i18n/navigation", () => ({
  getPathname: ({ href, locale }: { href: string; locale: string }) =>
    `/${locale}${href}`,
}))
const signOut = vi.hoisted(() => vi.fn(async () => {}))
vi.mock("../auth", () => ({ getAuthProvider: async () => ({ signOut }) }))
vi.mock("../dal", () => ({
  sessionExpiredPath: async () => "/auth/expired?locale=vi",
}))

import { apiFetch, apiResponse } from "../http"

const fetchMock = vi.fn()
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status })

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock)
})
afterEach(() => {
  fetchMock.mockReset()
  headerList.has.mockReturnValue(false)
  signOut.mockClear()
  vi.unstubAllGlobals()
})

describe("apiFetch", () => {
  it("sends the bearer token to the joined URL and parses the JSON", async () => {
    fetchMock.mockResolvedValue(json({ ok: 1 }))
    await expect(apiFetch("/homes/me", { token: "t0k" })).resolves.toEqual({
      ok: 1,
    })

    const [url, init] = fetchMock.mock.calls[0]!
    expect(String(url)).toBe("http://localhost:8099/api/v1/homes/me")
    expect(init.headers).toMatchObject({
      Accept: "application/json",
      Authorization: "Bearer t0k",
    })
  })

  it("resolves undefined for 204 and for an empty body", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }))
    await expect(apiFetch("/x")).resolves.toBeUndefined()
    fetchMock.mockResolvedValueOnce(new Response("", { status: 200 }))
    await expect(apiFetch("/x")).resolves.toBeUndefined()
  })

  it("throws ApiError carrying the problem details' detail and body", async () => {
    fetchMock.mockResolvedValue(
      json({ detail: "Code unknown", rule: "HM-1" }, 409)
    )
    const error = await apiFetch("/x").catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      status: 409,
      message: "Code unknown",
      body: { rule: "HM-1" },
    })
  })

  it("falls back to the status when the error body is not JSON", async () => {
    fetchMock.mockResolvedValue(new Response("<html>", { status: 502 }))
    await expect(apiFetch("/x")).rejects.toMatchObject({
      status: 502,
      message: "Request failed with status 502",
    })
  })

  it("reports an unreachable backend as 503, keeping the cause", async () => {
    const cause = new TypeError("fetch failed")
    fetchMock.mockRejectedValue(cause)
    await expect(apiFetch("/x")).rejects.toMatchObject({
      status: 503,
      body: cause,
    })
  })
})

describe("a rejected token (401)", () => {
  it("sends a render to the route that clears the session", async () => {
    fetchMock.mockResolvedValue(json({}, 401))
    await expect(apiResponse("/x", { token: "old" })).rejects.toThrow(
      "redirect:/auth/expired?locale=vi"
    )
    expect(signOut).not.toHaveBeenCalled()
  })

  it("signs out inside a Server Action and goes straight to sign-in", async () => {
    headerList.has.mockReturnValue(true)
    fetchMock.mockResolvedValue(json({}, 401))
    await expect(apiResponse("/x", { token: "old" })).rejects.toThrow(
      "redirect:/vi/sign-in"
    )
    expect(signOut).toHaveBeenCalledTimes(1)
  })

  it("is only an ApiError when the call carried no token", async () => {
    fetchMock.mockResolvedValue(json({ detail: "no" }, 401))
    await expect(apiResponse("/x")).rejects.toMatchObject({ status: 401 })
    expect(signOut).not.toHaveBeenCalled()
  })
})
