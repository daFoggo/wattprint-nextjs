// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { useDebouncedValue } from "./use-debounced-value"

describe("useDebouncedValue", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it("keeps the old value until the input has been still for the delay", () => {
    const { result, rerender } = renderHook(
      ({ v }) => useDebouncedValue(v, 200),
      { initialProps: { v: "a" } }
    )
    expect(result.current).toBe("a")
    rerender({ v: "ab" })
    act(() => void vi.advanceTimersByTime(150))
    rerender({ v: "abc" }) // typing again restarts the wait
    act(() => void vi.advanceTimersByTime(150))
    expect(result.current).toBe("a")
    act(() => void vi.advanceTimersByTime(60))
    expect(result.current).toBe("abc")
  })

  it("keeps the type of any value", () => {
    const { result } = renderHook(() => useDebouncedValue({ n: 1 }))
    expect(result.current.n).toBe(1)
  })
})
