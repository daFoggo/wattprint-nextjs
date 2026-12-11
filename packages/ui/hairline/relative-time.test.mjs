import { createElement } from "react"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { RelativeTime } from "../src/components/hairline/relative-time.tsx"

describe("RelativeTime", () => {
  it("renders without leaking its patch comment", () => {
    const html = renderToString(
      createElement(RelativeTime, { date: "2026-12-11T05:00:00Z" })
    )
    expect(html).not.toContain("patched")
  })
})
