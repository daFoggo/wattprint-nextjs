import { afterEach, describe, expect, it, vi } from "vitest"

import { ApiError } from "@/lib/errors"

vi.mock("server-only", () => ({}))
// A backend that never answers; like fetch, it rejects once the request's signal aborts.
const hung = vi.hoisted(() => vi.fn())
vi.mock("@/lib/http", () => ({ apiFetch: hung }))

const { AWAY_TIMEOUT_MS, fetchAway } = await import("../server")

afterEach(() => vi.useRealTimers())

describe("fetchAway", () => {
  it("gives up on a hung request, so optional bands never hold the charts", async () => {
    vi.useFakeTimers()
    hung.mockImplementation(
      (_path: string, { signal }: { signal: AbortSignal }) =>
        new Promise((_, reject) =>
          signal.addEventListener("abort", () =>
            reject(new ApiError(503, "unreachable"))
          )
        )
    )
    const result = fetchAway("token", new Date(0), new Date(1))
    const settled = expect(result).rejects.toBeInstanceOf(ApiError)
    await vi.advanceTimersByTimeAsync(AWAY_TIMEOUT_MS)
    await settled
  })
})
