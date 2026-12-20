import type { Metadata } from "next"
import { Suspense } from "react"
import { useTranslations } from "next-intl"
import { getLocale, getTranslations } from "next-intl/server"
import { Skeleton } from "@workspace/ui/components/hairline/skeleton"

import { PageHead } from "@/components/layout/page-head"
import { ByDayNote } from "@/components/shared/by-day-note"
import { HideOnError } from "@/components/shared/hide-on-error"
import { PillLink } from "@/components/shared/nav-links"
import { Stagger } from "@/components/shared/stagger"
import { TileSkeleton } from "@/components/shared/tile-skeleton"
import { BillSummary } from "@/features/billing/components/bill-summary"
import { getCurrentBill } from "@/features/billing/queries"
import { DeviceMix } from "@/features/energy/components/device-mix"
import { DeviceTimeline } from "@/features/energy/components/device-timeline"
import {
  getActivity,
  getDevices,
  getMeterStatus,
  getTodayUsual,
} from "@/features/energy/queries"
import {
  acknowledgeAlertAction,
  sendAlertFeedbackAction,
} from "@/features/insight/actions"
import { isDemoViewer, isHomeOwner } from "@/features/home/queries"
import { AlertList } from "@/features/insight/components/alert-list"
import { getAlertPage, getWatches } from "@/features/insight/queries"
import { isWatched } from "@/features/insight/schemas"
import { WeatherCard } from "@/features/weather/components/weather-card"
import { getWeather } from "@/features/weather/queries"
import { SETTINGS_PATH } from "@/config/routes"
import { requirePermission } from "@/lib/dal"
import { isExpectedDataError } from "@/lib/errors"

import { cn } from "@workspace/ui/lib/utils"

import { NoHome } from "../../_components/no-home"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("layout.overview")
  return { title: t("title") }
}

// What a visitor wants on opening the app, as a bento on lg (12 columns); each tile leads on:
//   by device 4 (→ statistics)        | bill and tiers 8 (→ the bill; folded until opened)
//   out of the ordinary 5 (→ devices) | device log 7
const TILE = {
  mix: "lg:col-span-4",
  bill: "lg:col-span-8",
  alerts: "lg:col-span-5",
  activity: "lg:col-span-7",
}

async function Guard() {
  await requirePermission("account:view")
  return null
}

async function Mix() {
  const devices = await getDevices()
  // Without a tariff, the mix is the only tile in its row.
  return devices ? (
    <DeviceMix
      devices={devices}
      className={cn(TILE.mix, "lg:only:col-span-12")}
    />
  ) : (
    <div className="lg:col-span-12">
      <NoHome />
    </div>
  )
}

async function Bill() {
  const [bill, usual] = await Promise.all([
    getCurrentBill(),
    getTodayUsual().catch((error: unknown) => {
      if (isExpectedDataError(error)) return null
      throw error
    }),
  ])
  return bill ? (
    <BillSummary bill={bill} usual={usual} className={TILE.bill} />
  ) : null
}

async function Alerts() {
  const [data, alerts, watches, viewer, bill] = await Promise.all([
    getMeterStatus(),
    getAlertPage(1, "open"),
    // Only decides a link: a refusal (4xx) hides it, a server failure reaches error.tsx.
    getWatches().catch((error: unknown) => {
      if (isExpectedDataError(error)) return null
      throw error
    }),
    isDemoViewer(),
    getCurrentBill(),
  ])
  if (!data || !alerts) return null
  return (
    <AlertList
      alerts={alerts.alerts}
      openCount={alerts.total}
      bill={bill}
      now={data.now}
      brief
      onSeen={viewer ? undefined : acknowledgeAlertAction}
      onFeedback={viewer ? undefined : sendAlertFeedbackAction}
      mine={new Set((watches ?? []).filter(isWatched).map((w) => w.id))}
      byDay={data.byDay}
      className={cn(data.latest ? TILE.alerts : "lg:col-span-12", "lg:order-2")}
    />
  )
}

async function Activity() {
  const [data, activity, t] = await Promise.all([
    getMeterStatus(),
    getActivity(),
    getTranslations("energy.timeline"),
  ])
  return data?.latest && activity ? (
    <DeviceTimeline
      activity={activity}
      title={t("title")}
      description={t("description")}
      className={cn(TILE.activity, "lg:order-3")}
    />
  ) : null
}

async function ByDay() {
  const data = await getMeterStatus()
  return data?.byDay ? (
    <ByDayNote className="lg:order-4 lg:col-span-12" />
  ) : null
}

/**
 * The weather at the home's province; with none set, the owner gets a link to set it (others cannot change the home, so
 * they see nothing, as in the app). With the weather down, HideOnError hides it.
 */
async function Weather() {
  const [weather, owner, t] = await Promise.all([
    getLocale().then(getWeather),
    isHomeOwner(),
    getTranslations("weather"),
  ])
  if (weather === "unset")
    return owner ? <PillLink href={SETTINGS_PATH}>{t("unset")}</PillLink> : null
  return weather ? <WeatherCard weather={weather} /> : null
}

export default function DashboardPage() {
  const t = useTranslations("layout.overview")
  return (
    <>
      <Suspense fallback={null}>
        <Guard />
      </Suspense>
      <PageHead
        title={t("title")}
        action={
          <HideOnError>
            <Suspense
              fallback={<Skeleton shape="block" width={256} height={72} />}
            >
              <Weather />
            </Suspense>
          </HideOnError>
        }
      >
        {t("description")}
      </PageHead>
      <Stagger className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Suspense
          fallback={
            <TileSkeleton
              className={cn(TILE.alerts, "lg:order-2")}
              height={310}
              mobile={244}
            />
          }
        >
          <Alerts />
        </Suspense>
        <Stagger className="grid grid-cols-1 gap-4 lg:order-1 lg:col-span-12 lg:grid-cols-12">
          <Suspense
            fallback={
              <TileSkeleton className={TILE.mix} height={507} mobile={525} />
            }
          >
            <Mix />
          </Suspense>
          <Suspense
            fallback={
              <TileSkeleton className={TILE.bill} height={507} mobile={429} />
            }
          >
            <Bill />
          </Suspense>
        </Stagger>
        <Suspense
          fallback={
            <TileSkeleton
              className={cn(TILE.activity, "lg:order-3")}
              height={310}
              mobile={357}
            />
          }
        >
          <Activity />
          {/* No skeleton of its own: only by-day homes have it. */}
          <ByDay />
        </Suspense>
      </Stagger>
    </>
  )
}
