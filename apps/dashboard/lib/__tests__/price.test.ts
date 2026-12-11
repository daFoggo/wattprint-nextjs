import { describe, expect, it } from "vitest"

import { cyclePrice } from "../price"

describe("cyclePrice", () => {
  it("prices a kWh by the running cycle, or not at all", () => {
    expect(cyclePrice({ kwh: 200, amount_total: 600000 })).toBe(3000)
    expect(cyclePrice({ kwh: 0, amount_total: 0 })).toBeNull()
    expect(cyclePrice(null)).toBeNull()
    expect(cyclePrice(undefined)).toBeNull()
  })
})
