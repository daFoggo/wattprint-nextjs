import { describe, expect, it } from "vitest"

import {
  ALERT_PAGE_SIZE,
  alertPageCount,
  clampPage,
  MAX_PAGE,
  parsePage,
  parseTotal,
} from "../alert-page"

describe("parsePage", () => {
  it("reads a positive whole page and falls back to 1", () => {
    expect(parsePage("3")).toBe(3)
    // Past 2^53 a number is no longer a whole page: it must still be a valid one.
    expect(parsePage("100000000000000000000")).toBe(MAX_PAGE)
    expect(parsePage("9007199254740993")).toBe(MAX_PAGE)
    for (const raw of [undefined, "", "0", "-2", "1.5", "abc"])
      expect(parsePage(raw)).toBe(1)
  })
})

describe("parseTotal", () => {
  it("reads the X-Total-Count header; a missing or bad one is 0", () => {
    expect(parseTotal("205")).toBe(205)
    for (const raw of [null, "", "x", "-1"]) expect(parseTotal(raw)).toBe(0)
  })
})

describe("alertPageCount", () => {
  it("rounds up and is never below 1", () => {
    expect(alertPageCount(0)).toBe(1)
    expect(alertPageCount(ALERT_PAGE_SIZE)).toBe(1)
    expect(alertPageCount(ALERT_PAGE_SIZE + 1)).toBe(2)
    expect(alertPageCount(ALERT_PAGE_SIZE * 10 + 5)).toBe(11)
  })
})

describe("clampPage", () => {
  it("pulls a page past the end back to the last one", () => {
    expect(clampPage(99, 11)).toBe(11)
    expect(clampPage(2, 11)).toBe(2)
    expect(clampPage(1, 1)).toBe(1)
  })
})
