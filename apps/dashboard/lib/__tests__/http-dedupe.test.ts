import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))
vi.mock("next/cache", () => ({ io: async () => {} }))
vi.mock("next/headers", () => ({ headers: async () => ({ has: () => false }) }))
vi.mock("next/navigation", () => ({ redirect: () => {} }))
vi.mock("next-intl/server", () => ({ getLocale: async () => "vi" }))
vi.mock("@/i18n/navigation", () => ({ getPathname: () => "/" }))
vi.mock("../auth", () => ({ getAuthProvider: async () => ({}) }))
vi.mock("../dal", () => ({ sessionExpiredPath: async () => "/x" }))
const cacheArgs = vi.hoisted(() => [] as string[])
// React.cache only memoizes inside a server render: stand in for one request with a Map.
vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  cache: <A extends unknown[], R>(fn: (...args: A) => R) => {
    const seen = new Map<string, R>()
    return (...args: A) => {
      const key = JSON.stringify(args)
      cacheArgs.push(key)
      if (!seen.has(key)) seen.set(key, fn(...args))
      return seen.get(key) as R
    }
  },
}))

import { apiFetch } from "../http"

const fetchMock = vi.fn()
const json = (body: unknown) => new Response(JSON.stringify(body))

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock)
  fetchMock.mockImplementation(async () =>
    json({ n: fetchMock.mock.calls.length })
  )
})
afterEach(() => {
  fetchMock.mockReset()
  vi.unstubAllGlobals()
})

describe("apiFetch within one request", () => {
  it("reads the same path for the same token once, even when asked together", async () => {
    const [a, b] = await Promise.all([
      apiFetch("/homes/current", { token: "t1" }),
      apiFetch("/homes/current", { token: "t1" }),
    ])
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(a).toEqual(b)
  })

  it("does not share a read between tokens or paths", async () => {
    await apiFetch("/a/other", { token: "t1" })
    await apiFetch("/a/other", { token: "t2" })
    await apiFetch("/a/another", { token: "t1" })
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it("reads again after a write in the same request, so a refresh sees it", async () => {
    await apiFetch("/insights/watches", { token: "t3" })
    await apiFetch("/insights/watches", {
      token: "t3",
      method: "POST",
      body: "{}",
    })
    fetchMock.mockClear()
    await apiFetch("/insights/watches", { token: "t3" })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it("never puts a token in a cache key, yet does not hand one token's read to another", async () => {
    cacheArgs.length = 0
    const a = await apiFetch("/secret/a", { token: "tok-secret-1" })
    const b = await apiFetch("/secret/a", { token: "tok-secret-2" })
    expect(a).not.toEqual(b)
    expect(cacheArgs.join("|")).not.toContain("tok-secret")
  })

  it("never shares a failed read as data", async () => {
    fetchMock.mockResolvedValueOnce(new Response("{}", { status: 503 }))
    await expect(apiFetch("/fail", { token: "t4" })).rejects.toMatchObject({
      status: 503,
    })
    await expect(apiFetch("/fail", { token: "t4" })).rejects.toMatchObject({
      status: 503,
    })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
