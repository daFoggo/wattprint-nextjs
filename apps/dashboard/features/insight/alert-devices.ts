import type { AlertDevice } from "./components/add-alert"

type Named = {
  id: string
  name: string
  type: AlertDevice["type"]
  week_kwh: AlertDevice["week"]
}
type Detail = { days: { longest_min: number }[] } | null | undefined

/** The devices a device alert can be set on. Device alerts need moment-level access, so none by day. */
export function alertDevices(
  devices: Named[],
  byDay: boolean,
  getDetail: (id: string) => Promise<Detail>
): AlertDevice[] {
  if (byDay) return []
  return devices
    .filter((d) => d.type !== "other")
    .map((d) => {
      // shortcut: one read per named device, use a bulk endpoint for homes with ~20+ devices.
      const longest = getDetail(d.id).then(
        (detail) => detail?.days.map((day) => day.longest_min) ?? []
      )
      // The preview still receives a rejection. It may not be opened during this render.
      void longest.catch(() => {})
      return { id: d.id, name: d.name, type: d.type, longest, week: d.week_kwh }
    })
}
