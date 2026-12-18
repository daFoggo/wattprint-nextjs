import { createElement } from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { ComboChart } from "../src/components/hairline/combo-chart.tsx"

// A 14-day plan with 2 away days: one far above and one far below the rest.
const days = Array.from({ length: 14 }, (_, i) => ({
  label: `d${i + 1}`,
  value: 10 + i,
}))
days[2] = { label: "away-high", value: 99, muted: true }
days[8] = { label: "away-low", value: 0, muted: true }

const html = renderToString(createElement(ComboChart, { days, title: "Plan" }))
const tile = (name) =>
  html.match(new RegExp(`${name}</dt>[\\s\\S]*?</dd><dd[^>]*>([^<]*)</dd>`))?.[1]

describe("ComboChart away (muted) days", () => {
  it("counts only the other 12 days in the texts", () => {
    expect(html).toContain("over 12 days")
    expect(html).not.toContain("over 14 days")
  })

  it("picks best and quietest from the counted days", () => {
    expect(tile("Best day")).toBe("d14")
    expect(tile("Quietest day")).toBe("d1")
  })
})
