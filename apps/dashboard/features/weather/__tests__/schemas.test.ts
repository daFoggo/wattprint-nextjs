import { describe, expect, it } from "vitest"

import { WeatherSchema } from "../schemas"

const sky = { description: "clear", icon: "01d" }
const valid = {
  province: "Ha Noi",
  source: "openweather",
  now: { dt: 1, temp: 25, feels_like: 26, humidity: 60, wind_speed: 2, sky },
  next: [{ dt: 2, temp: 24, pop: 0.1, sky }],
}

describe("WeatherSchema", () => {
  it("accepts a live reading and a demo home's recorded one", () => {
    expect(WeatherSchema.safeParse(valid).success).toBe(true)
    expect(WeatherSchema.safeParse({ ...valid, source: "era5" }).success).toBe(
      true
    )
  })

  it("refuses an unknown source and an empty forecast", () => {
    expect(WeatherSchema.safeParse({ ...valid, source: "other" }).success).toBe(
      false
    )
    expect(WeatherSchema.safeParse({ ...valid, next: [] }).success).toBe(false)
  })
})
