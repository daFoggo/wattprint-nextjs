import { readdirSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

import enLayout from "@/messages/en/layout.json"
import viLayout from "@/messages/vi/layout.json"

// Every static segment of a dashboard page shows in the breadcrumb: it needs a label (layout.nav, or the settings tab
// names `DashboardCrumbs` passes), or the crumb shows the raw segment ("members").
const ROOT = join(__dirname, "../../app/[locale]/(dashboard)")

function pageSegments(dir: string, trail: string[] = []): string[][] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (!entry.isDirectory()) {
      return entry.name === "page.tsx" ? [trail] : []
    }
    const name = entry.name
    if (name.startsWith("@") || name.startsWith("_")) return []
    const group = name.startsWith("(") && name.endsWith(")")
    return pageSegments(join(dir, name), group ? trail : [...trail, name])
  })
}

const CRUMB_TABS = ["account", "notifications", "privacy"]

const segments = [
  ...new Set(
    pageSegments(ROOT)
      .flat()
      .filter((segment) => !segment.startsWith("["))
  ),
]

describe("breadcrumb labels", () => {
  it.each([
    ["vi", viLayout],
    ["en", enLayout],
  ])("names every dashboard segment in %s", (_, layout) => {
    const labelled = new Set([
      ...Object.keys(layout.nav),
      // the settings tab names DashboardCrumbs passes (app/[locale]/(dashboard)/_components/crumbs.tsx)
      ...CRUMB_TABS.filter((tab) => tab in layout.settings.tabs),
    ])
    expect(segments.length).toBeGreaterThan(5)
    expect(segments.filter((segment) => !labelled.has(segment))).toEqual([])
  })
})
