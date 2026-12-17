// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"

import { clearSettled, settle, useSettled } from "../settled-actions"

const entry = (id: string, over = {}) => ({
  id,
  kind: "create_watch",
  undone: false,
  ref: `ref-${id}`,
  title: "Bill alert",
  detail: null,
  ...over,
})

afterEach(clearSettled)

describe("settled actions", () => {
  it("tells every reader at once, and replaces an action's entry when it is undone", () => {
    const a = renderHook(() => useSettled())
    const b = renderHook(() => useSettled())
    act(() => settle(entry("1")))
    expect(a.result.current).toHaveLength(1)
    expect(b.result.current).toHaveLength(1)
    act(() => settle(entry("1", { undone: true })))
    expect(a.result.current).toHaveLength(1)
    expect(a.result.current[0]?.undone).toBe(true)
  })

  it("keeps only the latest few", () => {
    for (let i = 0; i < 30; i++) settle(entry(String(i)))
    const { result } = renderHook(() => useSettled())
    expect(result.current.length).toBeLessThanOrEqual(10)
    expect(result.current.at(-1)?.id).toBe("29")
  })
})
