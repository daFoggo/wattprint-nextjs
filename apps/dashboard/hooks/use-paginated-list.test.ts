// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { usePaginatedList } from "./use-paginated-list"

const items = Array.from({ length: 25 }, (_, i) => ({ id: i + 1 }))

describe("usePaginatedList", () => {
  it("starts on the first page with the first rows, typed as T", () => {
    const { result } = renderHook(() => usePaginatedList(items, 10))
    expect(result.current.page).toBe(1)
    expect(result.current.pageCount).toBe(3)
    expect(result.current.rows.map((r) => r.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ])
  })

  it("moves between pages and stops at the ends", () => {
    const { result } = renderHook(() => usePaginatedList(items, 10))
    act(() => result.current.prev())
    expect(result.current.page).toBe(1)
    act(() => result.current.next())
    act(() => result.current.next())
    expect(result.current.rows.map((r) => r.id)).toEqual([21, 22, 23, 24, 25])
    act(() => result.current.next())
    expect(result.current.page).toBe(3)
  })

  it("goes to a page and clamps what is out of range", () => {
    const { result } = renderHook(() => usePaginatedList(items, 10))
    act(() => result.current.setPage(2))
    expect(result.current.page).toBe(2)
    act(() => result.current.setPage(99))
    expect(result.current.page).toBe(3)
    act(() => result.current.setPage(-4))
    expect(result.current.page).toBe(1)
  })

  it("has one empty page for an empty list and follows a list that shrinks", () => {
    const { result, rerender } = renderHook(
      ({ list }) => usePaginatedList(list, 10),
      { initialProps: { list: items } }
    )
    act(() => result.current.setPage(3))
    rerender({ list: items.slice(0, 5) })
    expect(result.current.page).toBe(1)
    rerender({ list: [] })
    expect(result.current.pageCount).toBe(1)
    expect(result.current.rows).toEqual([])
  })
})
