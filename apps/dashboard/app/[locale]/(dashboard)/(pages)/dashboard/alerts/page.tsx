import type { Metadata } from "next"
import { Suspense } from "react"
import { useTranslations } from "next-intl"
import { z } from "zod"
import { getLocale, getTranslations } from "next-intl/server"

import { Skeleton } from "@workspace/ui/components/hairline/skeleton"
import { actionIcons } from "@/components/shared/action-icons"
import { linkButton } from "@workspace/ui-patterns/link-button"

import { PageHead } from "@/components/layout/page-head"
import { Tile } from "@/components/shared/tile"
import { TileSkeleton } from "@/components/shared/tile-skeleton"
import { NOTIFICATIONS_PATH } from "@/config/routes"
import { getBillHistory, getCurrentBill } from "@/features/billing/queries"
import {
  getDashboard,
  getDevice,
  getDevices,
  getMeterStatus,
  getPower,
} from "@/features/energy/queries"
import { saveHomeSettingsAction } from "@/features/home/actions"
import { getHomeSettings, isDemoViewer } from "@/features/home/queries"
import {
  acknowledgeAlertAction,
  cancelWatchAction,
  saveWatchAction,
  sendAlertFeedbackAction,
  setDeviceEventAction,
} from "@/features/insight/actions"
import {
  AddAlert,
  type AlertDevice,
} from "@/features/insight/components/add-alert"
import { AlertList } from "@/features/insight/components/alert-list"
import { AutoAlerts } from "@/features/insight/components/auto-alerts"
import { WatchList } from "@/features/insight/components/watch-list"
import { alertDevices } from "@/features/insight/alert-devices"
import {
  alertPageCount,
  clampPage,
  parsePage,
} from "@/features/insight/alert-page"
import { AlertPager } from "@/features/insight/components/alert-pager"
import { getAlertPage, getWatches } from "@/features/insight/queries"
import { isWatched } from "@/features/insight/schemas"
import { alertSources } from "@/features/insight/sources"
import { cyclePrice } from "@/lib/price"
import { Link } from "@/i18n/navigation"

import { NoHome } from "../../../_components/no-home"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("layout.alerts")
  return { title: t("title") }
}

async function readAlertDevices(): Promise<AlertDevice[] | null> {
  const [devices, meter] = await Promise.all([getDevices(), getMeterStatus()])
  if (!devices || !meter) return null
  return alertDevices(devices, meter.byDay)
}

/** One device's longest run of each day this month, read when the add sheet shows its preview. */
async function readLongest(deviceId: string): Promise<number[]> {
  "use server"
  const id = z.uuid().parse(deviceId)
  const detail = await getDevice(id)
  return detail?.days.map((day) => day.longest_min) ?? []
}

/** The template sources and cycle price, read when the add sheet opens (six reads the page never waits on). */
async function loadSources() {
  "use server"
  const [data, power, bill, bills, locale] = await Promise.all([
    getDashboard(),
    getPower(),
    getCurrentBill(),
    getBillHistory(),
    getLocale(),
  ])
  if (!data) throw new Error("no home")
  const price = cyclePrice(bill)
  return {
    price,
    sources: alertSources({
      days: data.days,
      bills: bills ?? [],
      power: power?.ranges.week ?? [],
      price,
      locale,
      billNow: bill?.amount_total ?? null,
      powerNow: data.live,
    }).filter((s) => !(data.byDay && s.key === "power")),
  }
}

/** The add button: only the devices are read with the page. */
async function Add() {
  if (await isDemoViewer()) return null // a demo home is read-only
  const devices = await readAlertDevices()
  if (!devices) return null
  return (
    <AddAlert
      loadSources={loadSources}
      devices={devices}
      save={saveWatchAction}
      setEvent={setDeviceEventAction}
      readLongest={readLongest}
    />
  )
}

/** What fired, newest first: the page `?page=` names, read here below the Suspense boundary. */
async function Fired({
  searchParams,
  className,
}: {
  searchParams: Promise<{ page?: string | string[] }>
  className?: string
}) {
  const { page: raw } = await searchParams
  const requested = parsePage(typeof raw === "string" ? raw : undefined)
  const [first, watches, data, t, viewer, bill] = await Promise.all([
    getAlertPage(requested),
    getWatches(),
    getMeterStatus(),
    getTranslations("insight.page"),
    isDemoViewer(),
    getCurrentBill(),
  ])
  if (!first || !data) return <NoHome />
  const pageCount = alertPageCount(first.total)
  const page = clampPage(requested, pageCount)
  // A page past the end shows the last one, not an empty list.
  const shown = page === requested ? first : await getAlertPage(page)
  if (!shown) return <NoHome />
  return (
    <AlertList
      title={t("fired")}
      alerts={shown.alerts}
      bill={bill}
      footer={<AlertPager page={page} pageCount={pageCount} />}
      now={data.now}
      onSeen={viewer ? undefined : acknowledgeAlertAction}
      onFeedback={viewer ? undefined : sendAlertFeedbackAction}
      // Only watches still listed below have a row to link to.
      mine={new Set((watches ?? []).filter(isWatched).map((w) => w.id))}
      byDay={data.byDay}
      className={className}
    />
  )
}

/** What is watched: the automatic alerts, then the ones set by the user or Wappi. */
async function Watched({ className }: { className?: string }) {
  const [watches, devices, bill, settings, t, tAuto] = await Promise.all([
    getWatches(),
    getDevices(),
    getCurrentBill(),
    getHomeSettings(),
    getTranslations("insight.page"),
    getTranslations("insight.auto"),
  ])
  if (!watches || !devices) return null
  return (
    <Tile
      title={t("watched")}
      description={t("watchedHint")}
      className={className}
    >
      <div className="flex flex-col gap-4">
        {settings ? (
          <>
            <AutoAlerts
              key={JSON.stringify(settings.preferences)}
              preferences={settings.preferences}
              save={saveHomeSettingsAction}
            />
            <Link
              href={NOTIFICATIONS_PATH}
              className={linkButton({
                variant: "outline",
                size: "md",
                className: "self-start",
              })}
            >
              <actionIcons.settings aria-hidden className="size-3.5" />
              {tAuto("manage")}
            </Link>
          </>
        ) : null}
        <WatchList
          watches={watches}
          devices={devices.map((d) => ({
            id: d.id,
            name: d.name,
            type: d.type,
          }))}
          price={cyclePrice(bill)}
          cancel={cancelWatchAction}
        />
      </div>
    </Tile>
  )
}

// What happened 7 | what is watched 5 on lg; stacked in that order below. Adding is the head's button.
export default function AlertsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>
}) {
  const t = useTranslations("layout.alerts")
  return (
    <>
      <PageHead
        title={t("title")}
        action={
          <Suspense
            fallback={<Skeleton shape="block" width={136} height={36} />}
          >
            <Add />
          </Suspense>
        }
      >
        {t("description")}
      </PageHead>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <Suspense
          fallback={
            <TileSkeleton height={63} mobile={76} className="lg:col-span-7" />
          }
        >
          <Fired searchParams={searchParams} className="lg:col-span-7" />
        </Suspense>
        <Suspense
          fallback={
            <TileSkeleton height={512} mobile={535} className="lg:col-span-5" />
          }
        >
          <Watched className="lg:col-span-5" />
        </Suspense>
      </div>
    </>
  )
}
