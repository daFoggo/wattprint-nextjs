import { getLocale, getTranslations } from "next-intl/server"

import { DashboardBreadcrumb } from "@/components/layout/header/dashboard-breadcrumb"
import { NAV_SCOPES } from "@/config/navigation"
import { getDevice } from "@/features/energy/queries"
import { at, formats } from "@/features/plan/components/plan-data"
import { getPlanById } from "@/features/plan/queries"

async function recordName([section, id, ...rest]: string[]) {
  if (!id || rest.length) return {}
  if (section === "devices") {
    const device = await getDevice(id)
    return device ? { [id]: device.name } : {}
  }
  if (section === "plan" && id !== "history") {
    const [plan, locale] = await Promise.all([getPlanById(id), getLocale()])
    if (!plan) return {}
    const f = formats(locale)
    return {
      [id]: `${f.date.format(at(plan.start_on))} – ${f.dateYear.format(at(plan.end_on))}`,
    }
  }
  return {}
}

/** Static page labels and, on a detail route, the current record from the page's own query. */
export async function DashboardCrumbs(segments: string[] = []) {
  const [tabs, name] = await Promise.all([
    getTranslations("layout.settings.tabs"),
    recordName(segments), // a missing record is `null` from its query (404); any other failure reaches error.tsx
  ])
  return (
    <DashboardBreadcrumb
      scopes={NAV_SCOPES}
      names={{
        account: tabs("account"),
        notifications: tabs("notifications"),
        privacy: tabs("privacy"),
        ...name,
      }}
    />
  )
}

export async function DetailCrumbs({
  params,
  section,
}: {
  params: Promise<{ id: string }>
  section: "devices" | "plan"
}) {
  const { id } = await params
  return DashboardCrumbs([section, id])
}
