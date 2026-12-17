import type { AlertDevice } from "./components/add-alert"

type Named = {
  id: string
  name: string
  type: AlertDevice["type"]
  week_kwh: AlertDevice["week"]
}

/**
 * The devices a device alert can be set on. Device alerts need moment-level access, so none by day.
 * The longest runs are read only when the run-length preview is on screen, never while the page renders:
 * a read here would hold back every refresh of the page (a Wappi action, a saved alert) until it finished.
 */
export function alertDevices(devices: Named[], byDay: boolean): AlertDevice[] {
  if (byDay) return []
  return devices
    .filter((d) => d.type !== "other")
    .map((d) => ({ id: d.id, name: d.name, type: d.type, week: d.week_kwh }))
}
