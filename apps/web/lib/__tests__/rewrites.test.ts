import { readdirSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"

import nextConfig from "../../next.config"

// Every Route Handler of apps/dashboard is called by the browser on this domain: one missing here 404s only in production.
const dashboardApp = fileURLToPath(
  new URL("../../../dashboard/app", import.meta.url)
)
const handlers = readdirSync(dashboardApp, {
  recursive: true,
  encoding: "utf8",
})
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) => /(^|\/)route\.tsx?$/.test(file))
  .map(
    (file) =>
      `/${file.replace(/\/route\.tsx?$/, "").replace(/\[[^\]]+\]/g, "x")}`
  )

describe("multi-zone paths", () => {
  it("rewrites every dashboard Route Handler and leaves its CSP to the dashboard", async () => {
    const rewrites = await nextConfig.rewrites!()
    const sources = (
      Array.isArray(rewrites) ? rewrites : rewrites.beforeFiles!
    ).map(
      (r) =>
        new RegExp(
          `^${r.source.replaceAll(".", "[.]").replace(/\/:\w+[*+]/, "(/.*)?")}$`
        )
    )
    const [landing] = await nextConfig.headers!()
    const ownCsp = new RegExp(`^${landing!.source}$`)

    expect(handlers).toContain("/api/copilot/chat")
    expect(
      handlers.filter((path) => !sources.some((s) => s.test(path)))
    ).toEqual([])
    expect(handlers.filter((path) => ownCsp.test(path))).toEqual([])
    // The landing keeps its own CSP everywhere else.
    expect(ownCsp.test("/privacy")).toBe(true)
  })
})
