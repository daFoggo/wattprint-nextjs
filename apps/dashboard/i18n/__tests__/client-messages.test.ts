import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import en from "@/messages/en"
import vi from "@/messages/vi"

import {
  DASHBOARD_CLIENT_NAMESPACES,
  isNamespaceProvided,
  pickMessages,
  ROOT_CLIENT_NAMESPACES,
} from "../client-messages"

const DASHBOARD_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../.."
)

function walkSourceFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  const files: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (
      entry.name === "node_modules" ||
      entry.name === ".next" ||
      entry.name === "__tests__" ||
      entry.name === "e2e"
    ) {
      continue
    }
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...walkSourceFiles(full))
    } else if (
      /\.(ts|tsx)$/.test(entry.name) &&
      !entry.name.includes(".test.")
    ) {
      files.push(full)
    }
  }
  return files
}

function resolveImport(fromFile: string, specifier: string): string | null {
  let base: string
  if (specifier.startsWith("@/")) {
    base = path.join(DASHBOARD_ROOT, specifier.slice(2))
  } else if (specifier.startsWith(".")) {
    base = path.resolve(path.dirname(fromFile), specifier)
  } else {
    return null
  }
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    path.join(base, "index.ts"),
    path.join(base, "index.tsx"),
  ]
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return path.normalize(candidate)
    }
  }
  return null
}

function collectReachable(entryFiles: string[]): Set<string> {
  const visited = new Set<string>()
  const queue = entryFiles.map((f) => path.normalize(f))
  const importRe =
    /(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g

  while (queue.length > 0) {
    const file = queue.pop()!
    if (visited.has(file)) continue
    visited.add(file)
    const source = fs.readFileSync(file, "utf8")
    for (const match of source.matchAll(importRe)) {
      const spec = match[1] ?? match[2]
      if (!spec) continue
      const target = resolveImport(file, spec)
      if (target && !visited.has(target)) queue.push(target)
    }
  }
  return visited
}

describe("pickMessages", () => {
  it("picks top-level and nested dot-path namespaces without leaking siblings", () => {
    const picked = pickMessages(vi, ["common", "insight.alerts.feedback"])
    expect(Object.keys(picked)).toEqual(["common", "insight"])
    expect(picked.common).toEqual(vi.common)
    expect(picked.insight).toEqual({
      alerts: { feedback: vi.insight.alerts.feedback },
    })
  })

  it("merges sibling dot-paths under the same parent namespace", () => {
    const picked = pickMessages(en, ["insight.add", "insight.watches"])
    expect(picked).toEqual({
      insight: {
        add: en.insight.add,
        watches: en.insight.watches,
      },
    })
  })

  it("throws when a configured namespace does not exist", () => {
    expect(() => pickMessages(vi, ["doesNotExist"])).toThrow(
      /Missing i18n namespace/
    )
    expect(() => pickMessages(vi, ["insight.doesNotExist"])).toThrow(
      /Missing i18n namespace/
    )
  })

  it("resolves every configured root and dashboard namespace in both vi and en", () => {
    for (const catalog of [vi, en]) {
      expect(() =>
        pickMessages(catalog, ROOT_CLIENT_NAMESPACES)
      ).not.toThrow()
      expect(() =>
        pickMessages(catalog, DASHBOARD_CLIENT_NAMESPACES)
      ).not.toThrow()
    }
  })

  it("keeps dashboard-only namespaces out of the root client provider", () => {
    for (const ns of [
      "copilot",
      "billing",
      "energy",
      "insight",
      "plan",
      "privacy",
      "weather",
      "home",
      "layout",
    ]) {
      expect(isNamespaceProvided(ns, ROOT_CLIENT_NAMESPACES)).toBe(false)
    }
  })
})

describe("client useTranslations coverage", () => {
  it("provides every client component's useTranslations namespace in the tree(s) where it renders", () => {
    const allFiles = [
      ...walkSourceFiles(path.join(DASHBOARD_ROOT, "app")),
      ...walkSourceFiles(path.join(DASHBOARD_ROOT, "components")),
      ...walkSourceFiles(path.join(DASHBOARD_ROOT, "features")),
      ...walkSourceFiles(path.join(DASHBOARD_ROOT, "hooks")),
    ]

    const rel = (f: string) =>
      path.relative(DASHBOARD_ROOT, f).replace(/\\/g, "/")

    const rootEntries = allFiles.filter((f) => {
      const r = rel(f)
      return (
        r.startsWith("app/[locale]/") &&
        !r.startsWith("app/[locale]/(dashboard)/")
      )
    })
    const dashboardEntries = allFiles.filter((f) =>
      rel(f).startsWith("app/[locale]/(dashboard)/")
    )

    const rootReachable = collectReachable(rootEntries)
    const dashboardReachable = collectReachable(dashboardEntries)

    const missing: string[] = []
    let checkedCalls = 0

    for (const file of allFiles) {
      const source = fs.readFileSync(file, "utf8")
      if (!/^\s*["']use client["']/.test(source)) continue

      for (const match of source.matchAll(/useTranslations\(([^)]*)\)/g)) {
        const arg = match[1]?.trim() ?? ""
        const literal = /^["']([^"']+)["']$/.exec(arg)
        if (!literal) {
          missing.push(
            `${rel(file)}: non-literal useTranslations(${arg}) cannot be verified`
          )
          continue
        }
        const ns = literal[1]!
        checkedCalls += 1

        // Verify the namespace exists in both locales
        try {
          pickMessages(vi, [ns])
          pickMessages(en, [ns])
        } catch {
          missing.push(`${rel(file)}: namespace "${ns}" missing from messages`)
          continue
        }

        const norm = path.normalize(file)
        const inRoot = rootReachable.has(norm)
        const inDashboard = dashboardReachable.has(norm)

        if (inRoot && !isNamespaceProvided(ns, ROOT_CLIENT_NAMESPACES)) {
          missing.push(
            `${rel(file)}: "${ns}" rendered in root tree but missing from ROOT_CLIENT_NAMESPACES`
          )
        }
        if (
          inDashboard &&
          !isNamespaceProvided(ns, DASHBOARD_CLIENT_NAMESPACES)
        ) {
          missing.push(
            `${rel(file)}: "${ns}" rendered in dashboard tree but missing from DASHBOARD_CLIENT_NAMESPACES`
          )
        }
        if (!inRoot && !inDashboard) {
          // Even an unreferenced client component must be covered by the dashboard provider
          if (!isNamespaceProvided(ns, DASHBOARD_CLIENT_NAMESPACES)) {
            missing.push(
              `${rel(file)}: "${ns}" missing from DASHBOARD_CLIENT_NAMESPACES`
            )
          }
        }
      }
    }

    expect(checkedCalls).toBeGreaterThan(20)
    expect(missing).toEqual([])
  })
})
