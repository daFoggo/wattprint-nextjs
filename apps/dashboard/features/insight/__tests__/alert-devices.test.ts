import { describe, expect, it, vi } from "vitest"

import { alertDevices } from "../alert-devices"

const device = (id: string, type: "fridge" | "other") => ({
  id,
  name: id,
  type,
  week_kwh: [1],
})

describe("alertDevices", () => {
  it("offers nothing and reads nothing for a by-day home", () => {
    const get = vi.fn()
    expect(alertDevices([device("a", "fridge")], true, get)).toEqual([])
    expect(get).not.toHaveBeenCalled()
  })

  it("leaves out unnamed devices and resolves each longest run", async () => {
    const get = vi.fn(async () => ({ days: [{ longest_min: 7 }] }))
    const out = alertDevices(
      [device("a", "fridge"), device("b", "other")],
      false,
      get
    )
    expect(out.map((d) => d.id)).toEqual(["a"])
    await expect(out[0]!.longest).resolves.toEqual([7])
    expect(get).toHaveBeenCalledTimes(1)
  })
})
