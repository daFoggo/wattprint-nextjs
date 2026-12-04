import { describe, expect, it, vi } from "vitest"

import { trackPending } from "../pending"

describe("trackPending", () => {
  it("leaves a sync handler alone", () => {
    const set = vi.fn()
    expect(trackPending(undefined, set)).toBeUndefined()
    expect(set).not.toHaveBeenCalled()
  })

  it("is pending until the promise resolves", async () => {
    const set = vi.fn()
    const done = trackPending(Promise.resolve(), set)
    expect(set.mock.calls).toEqual([[true]])
    await done
    expect(set.mock.calls).toEqual([[true], [false]])
  })

  // A Server Action's redirect arrives as a rejection: it must reach Next, not be swallowed.
  it("ends pending and rethrows a rejection", async () => {
    const set = vi.fn()
    const redirect = new Error("NEXT_REDIRECT")
    await expect(trackPending(Promise.reject(redirect), set)).rejects.toBe(
      redirect
    )
    expect(set.mock.calls).toEqual([[true], [false]])
  })
})
