// @vitest-environment jsdom
import { renderHook, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { useVirtualRows } from "./use-virtual-rows"

// jsdom has no layout: give every element a 600px-tall box so the virtualizer sees a window.
beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(600)
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(400)
})
afterEach(() => vi.restoreAllMocks())

const rows = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ id: `r${i}` }))
const options = (scroller: HTMLElement) => ({
  getScrollElement: () => scroller,
  estimateSize: 100,
  gap: 10,
  overscan: 2,
  threshold: 30,
  getKey: (row: { id: string }) => row.id,
})

describe("useVirtualRows", () => {
  it("renders a short list whole, so nothing is measured or positioned", () => {
    const scroller = document.createElement("div")
    const { result } = renderHook(() =>
      useVirtualRows(rows(5), options(scroller))
    )
    expect(result.current.virtual).toBe(false)
    expect(result.current.items.map((i) => i.key)).toEqual([
      "r0",
      "r1",
      "r2",
      "r3",
      "r4",
    ])
  })

  it("renders only the rows in view (plus overscan) of a long list, over its full height", async () => {
    const scroller = document.createElement("div")
    const { result } = renderHook(() =>
      useVirtualRows(rows(200), options(scroller))
    )
    expect(result.current.virtual).toBe(true)
    // The scroller is measured after mount.
    await waitFor(() => expect(result.current.items.length).toBeGreaterThan(0))
    const { items, totalSize } = result.current
    // 600px / (100 + 10) rows in view, plus overscan: a handful, never the 200.
    expect(items.length).toBeLessThan(20)
    expect(items[0]).toMatchObject({ index: 0, key: "r0", start: 0 })
    expect(items[1]?.start).toBe(110)
    expect(totalSize).toBe(200 * 100 + 199 * 10)
  })

  it("virtualizes exactly at the threshold, not below it", () => {
    const scroller = document.createElement("div")
    const at = renderHook(() => useVirtualRows(rows(30), options(scroller)))
    const under = renderHook(() => useVirtualRows(rows(29), options(scroller)))
    expect(at.result.current.virtual).toBe(true)
    expect(under.result.current.virtual).toBe(false)
  })
})
