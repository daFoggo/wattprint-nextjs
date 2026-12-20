import type { AbstractIntlMessages } from "next-intl"

/**
 * Client-side message namespaces provided at the root `[locale]/layout.tsx`.
 * Keep this minimal so sign-in and error routes never serialize dashboard feature catalogs.
 */
export const ROOT_CLIENT_NAMESPACES = ["common", "auth"] as const

/**
 * Client-side message namespaces provided at `[locale]/(dashboard)/layout.tsx`.
 * A nested NextIntlClientProvider replaces (does not merge) its parent's messages,
 * so root namespaces used by dashboard Client Components are included here too.
 * Dot-paths keep large server-only subtrees (e.g. `insight.alerts.*` outside `feedback`) out of the client payload.
 */
export const DASHBOARD_CLIENT_NAMESPACES = [
  "common",
  "auth",
  "layout",
  "copilot",
  "billing",
  "energy",
  "home",
  "insight.add",
  "insight.alerts.feedback",
  "insight.auto",
  "insight.devices",
  "insight.watches",
  "notifications",
  "plan",
  "privacy",
  "weather",
] as const

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

/** True when `namespace` (e.g. `"auth.demo"`) is covered by one of `provided` (e.g. `"auth"` or `"auth.demo"`). */
export function isNamespaceProvided(
  namespace: string,
  provided: readonly string[]
): boolean {
  return provided.some(
    (entry) => namespace === entry || namespace.startsWith(`${entry}.`)
  )
}

/**
 * Picks only the requested top-level or dot-path namespaces from a message catalog.
 * Throws on any missing path so a misconfigured namespace fails loudly instead of rendering raw keys.
 */
export function pickMessages(
  messages: AbstractIntlMessages,
  namespaces: readonly string[]
): AbstractIntlMessages {
  const result: Record<string, unknown> = {}

  for (const ns of namespaces) {
    const segments = ns.split(".")
    let source: unknown = messages
    for (const seg of segments) {
      if (!isRecord(source) || !(seg in source)) {
        throw new Error(`Missing i18n namespace: "${ns}"`)
      }
      source = source[seg]
    }

    let target = result
    for (let i = 0; i < segments.length - 1; i++) {
      const seg = segments[i]!
      const existing = target[seg]
      if (!isRecord(existing)) {
        target[seg] = {}
      }
      target = target[seg] as Record<string, unknown>
    }
    target[segments[segments.length - 1]!] = source
  }

  return result as AbstractIntlMessages
}
