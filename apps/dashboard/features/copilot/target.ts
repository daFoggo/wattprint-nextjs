import {
  ACCOUNT_SETTINGS_PATH,
  ALERTS_PATH,
  BILL_PATH,
  COPILOT_PATH,
  DEVICES_PATH,
  NOTIFICATIONS_PATH,
  PLAN_PATH,
  PRIVACY_PATH,
  SETTINGS_PATH,
  STATISTICS_PATH,
  planPath,
} from "@/config/routes"

// The backend names where an action's result lives as a semantic target ({ key, params }); each client maps
// it to its own routes. This is the web's allowlist (research.md 3.5): a key not listed is ignored, never linked.

export type Target = { key: string; params: Record<string, unknown> }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const isId = (v: unknown): v is string => typeof v === "string" && UUID.test(v)

/** Fixed pages. The web has no inbox or statistics subpages, so those fall back to the parent. */
const PAGES: Record<string, string> = {
  devices: DEVICES_PATH,
  bill: BILL_PATH,
  "bill.forecast": BILL_PATH,
  stats: STATISTICS_PATH,
  "stats.standby": STATISTICS_PATH,
  "stats.peers": STATISTICS_PATH,
  plan: PLAN_PATH,
  notifications: NOTIFICATIONS_PATH,
  "settings.notifications": NOTIFICATIONS_PATH,
  "settings.privacy": PRIVACY_PATH,
  "settings.home": SETTINGS_PATH,
  "settings.account": ACCOUNT_SETTINGS_PATH,
}

/** The dashboard path (without locale) of a target, or null when it is unknown or its params are not ids. */
export function targetPath(target: Target | null | undefined): string | null {
  if (!target) return null
  const { key, params } = target
  const names = Object.keys(params)
  const only = (...allowed: string[]) => names.every((n) => allowed.includes(n))
  switch (key) {
    case "alerts": {
      if (!only("watch")) return null
      if (params.watch === undefined) return ALERTS_PATH
      return isId(params.watch) ? `${ALERTS_PATH}#watch-${params.watch}` : null
    }
    case "device":
      return only("id") && isId(params.id)
        ? `${DEVICES_PATH}/${params.id}`
        : null
    case "plan.record":
      return only("id") && isId(params.id) ? planPath(params.id) : null
    case "plan.new": {
      if (!only("add")) return null
      if (params.add === undefined) return PLAN_PATH
      const add = params.add
      if (!Array.isArray(add) || !add.every(isId)) return null
      return add.length
        ? `${PLAN_PATH}?${add.map((a) => `add=${a}`).join("&")}`
        : PLAN_PATH
    }
    case "wappi": {
      if (!only("conversation_id")) return null
      if (params.conversation_id === undefined) return COPILOT_PATH
      return isId(params.conversation_id)
        ? `${COPILOT_PATH}?conversation=${params.conversation_id}`
        : null
    }
    default:
      return names.length === 0 ? (PAGES[key] ?? null) : null
  }
}
