import { describe, expect, it } from "vitest"

import {
  DAY,
  HOUR,
  VN_TIMEZONE,
  dateStart,
  localDate,
  localMidnight,
} from "../time"

describe("time (Vietnam only, no DST)", () => {
  it("names the zone", () => {
    expect(VN_TIMEZONE).toBe("Asia/Ho_Chi_Minh")
  })

  it("UTC to Vietnam date: 17:00 UTC is already the next day", () => {
    expect(localDate(Date.UTC(2026, 10, 12, 16, 59, 59))).toBe("2026-11-12")
    expect(localDate(Date.UTC(2026, 10, 12, 17, 0, 0))).toBe("2026-11-13")
  })

  it("midnight edges: the first and last ms of a day", () => {
    const start = Date.UTC(2026, 10, 12, 17) // 2026-11-13 00:00 ICT
    expect(localMidnight(start)).toBe(start)
    expect(localMidnight(start - 1)).toBe(start - DAY)
    expect(localMidnight(start + DAY - 1)).toBe(start)
  })

  it("dateStart inverts localDate and has no summer-time shift in July", () => {
    expect(dateStart("2026-11-13")).toBe(Date.UTC(2026, 10, 12, 17))
    expect(dateStart("2026-07-01")).toBe(Date.UTC(2026, 5, 30, 17))
    expect(localDate(dateStart("2026-07-01"))).toBe("2026-07-01")
  })

  it("a day is always 24 hours, also across a month and a year", () => {
    expect(dateStart("2027-01-01") - dateStart("2026-12-31")).toBe(24 * HOUR)
    expect(dateStart("2026-03-01") - dateStart("2026-02-28")).toBe(DAY)
  })
})
