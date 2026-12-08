// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { useDebouncedValue } from "./use-debounced-value"

describe("useDebouncedValue", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it("holds the old value until the delay has passed without a change", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value, 300),
      { initialProps: { value: "a" } }
    )
    expect(result.current).toBe("a")
    rerender({ value: "ab" })
    act(() => vi.advanceTimersByTime(200))
    rerender({ value: "abc" })
    act(() => vi.advanceTimersByTime(200))
    expect(result.current).toBe("a")
    act(() => vi.advanceTimersByTime(100))
    expect(result.current).toBe("abc")
  })

  it("keeps the type of what it is given", () => {
    const { result } = renderHook(() => useDebouncedValue({ page: 2 }, 10))
    const page: number = result.current.page
    expect(page).toBe(2)
  })
})
