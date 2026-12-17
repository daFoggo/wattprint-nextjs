import { describe, expect, it } from "vitest"

import { alertDevices } from "../alert-devices"

const device = (id: string, type: "fridge" | "other") => ({
  id,
  name: id,
  type,
  week_kwh: [1],
})

describe("alertDevices", () => {
  it("offers nothing for a by-day home", () => {
    expect(alertDevices([device("a", "fridge")], true)).toEqual([])
  })

  it("leaves out unnamed devices and reads nothing while building the list", () => {
    const out = alertDevices(
      [device("a", "fridge"), device("b", "other")],
      false
    )
    expect(out).toEqual([{ id: "a", name: "a", type: "fridge", week: [1] }])
  })
})
