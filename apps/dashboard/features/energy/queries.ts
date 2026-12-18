import "server-only"

import { getTranslations } from "next-intl/server"
import { io } from "next/cache"
import { unstable_rethrow } from "next/navigation"
import { cache } from "react"
import { z } from "zod"

import { requirePermission } from "@/lib/dal"
import { ApiError, errorCode, isNoHome } from "@/lib/errors"
import { type CycleBill, cyclePrice } from "@/lib/price"

import type messages from "@/messages/vi/energy.json"

import { isMostlyAway } from "./away"
import { DAY, dateStart, localDate, localMidnight } from "./days"
import { todaySoFar, usualWatts } from "./expected"
import type { AwayPeriod } from "./schemas"
import {
  fetchActivity,
  fetchAway,
  fetchDetail,
  fetchDevice,
  fetchDevices,
  fetchExpected,
  fetchOverview,
  fetchSeries,
} from "./server"

/** What a finer route answers an account that sees days only (R4.3). */
const isByDay = (error: unknown) =>
  error instanceof ApiError &&
  error.status === 403 &&
  errorCode(error) === "detail_restricted"

/** Null instead of the refusal; any other failure still throws. */
const unlessByDay = <T>(read: Promise<T>) =>
  read.catch((error: unknown) => {
    if (isByDay(error)) return null
    throw error
  })

/**
 * The newest reading, today so far and whether this account sees days only (R4.3: the pages leave their finer blocks
 * out), fresh on every request (docs/data-fetching.md §3: no directive,
 * inside <Suspense>), deduped per request by React.cache. Not "use cache: private": its session
 * check joined the page's own session read from inside the cache scope and hung until the
 * use-cache timeout.
 * Null when the account is not a member of any home yet (the backend's `home_not_found`).
 */
const getOverview = cache(async () => {
  const { accessToken } = await requirePermission("account:view")
  await io() // the session read above is cached: read the clock at request time
  const read = await Promise.all([
    fetchOverview(accessToken),
    fetchDetail(accessToken),
  ]).catch((error: unknown) => {
    if (isNoHome(error)) return null
    throw error
  })
  if (!read) return null
  const [overview, detail] = read
  return {
    ...overview,
    byDay: detail === "daily",
    now: Date.now(),
    accessToken,
  }
})

/** The overview tiles only need the current reading's presence and access level. */
export const getMeterStatus = cache(async () => {
  const overview = await getOverview()
  if (!overview) return null
  const { byDay, live, now } = overview
  return { byDay, latest: live?.ts ?? null, now }
})

/** The newest reading's time, today against its usual, and per local day (90 days) the energy and the lowest draw. */
export const getDashboard = cache(async () => {
  const overview = await getOverview()
  if (!overview) return null
  const { now, accessToken } = overview
  const today = localMidnight(now)
  // 90 days is the backend's longest window; 1 point per day.
  const daily = await fetchSeries(
    accessToken,
    new Date(today - 89 * DAY),
    new Date(now),
    90
  )
  // The backend leaves out days without readings. Gaps after the first reading are days at
  // 0 kWh; days before it are not part of this home's history (a new home has only a few).
  const kwh = new Map(
    daily.map((p) => [localDate(Date.parse(p.ts)), p.energy_wh / 1000])
  )
  // The lowest draw each day: what the home uses with nothing switched on. A 0 is a gap in the readings. It is the
  // draw of a moment, so none by day only.
  const baseline = overview.byDay
    ? []
    : daily
        .filter((p) => p.min_w > 0)
        .map((p) => ({ date: localDate(Date.parse(p.ts)), watts: p.min_w }))
  // By day only the series stops at the days already over: today is the overview's (as of its last 6-hour block).
  if (overview.byDay) kwh.set(localDate(today), overview.today?.kwh ?? 0)
  const first = daily[0] ? localMidnight(Date.parse(daily[0].ts)) : today
  const days = Array.from(
    { length: Math.round((today - first) / DAY) + 1 },
    (_, i) => localDate(first + i * DAY)
  ).map((date) => ({ date, value: kwh.get(date) ?? 0 }))
  return {
    byDay: overview.byDay,
    latest: overview.live?.ts ?? null,
    live: overview.live?.watts ?? null,
    now,
    today: overview.today,
    days,
    baseline,
  }
})

const RANGES = { day: 1, week: 7, month: 30, quarter: 90 } as const
export type PowerRange = keyof typeof RANGES

/**
 * The main meter's average draw over the last day, week, 30 or 90 days: 15-minute, hourly,
 * 6-hourly and daily steps (as Sense's meter). All four at once, so switching is instant.
 */
export const getPower = cache(async () => {
  const overview = await getOverview()
  if (!overview || overview.byDay) return null // the draw over time is finer than a day
  const { now, accessToken } = overview
  const points = { day: 96, week: 168, month: 120, quarter: 90 }
  const entries = await Promise.all(
    (Object.keys(RANGES) as PowerRange[]).map(async (range) => {
      const series = await fetchSeries(
        accessToken,
        new Date(now - RANGES[range] * DAY),
        new Date(now),
        points[range]
      )
      return [
        range,
        series.map((p) => ({ ts: Date.parse(p.ts), watts: p.avg_w })),
        series.some((p) => p.coarsened),
      ] as const
    })
  )
  // shortcut: only the day range is asked in minutes; the longer ones start inside what hours keep (400 days
  // against a 90 day window). Flag them too, with their own words, if a window ever reaches past that.
  const coarsened = entries.some(([range, , lost]) => range === "day" && lost)
  const ranges = Object.fromEntries(entries) as Record<
    PowerRange,
    { ts: number; watts: number }[]
  >
  // The model's usual for the day range (hourly P50 under each 15-minute step); none without a model.
  const hours = await fetchExpected(
    accessToken,
    new Date(now - DAY - 3_600_000),
    new Date(now + 3_600_000)
  )
  const day = usualWatts(
    ranges.day.map((p) => p.ts),
    hours
  )
  return { now, ranges, usual: day ? { day } : {}, coarsened }
})

/**
 * Today's measured kWh against what the home's model expected for those hours, and whether the home was away for
 * most of the day so far (the comparison then says nothing); null without a model or a home.
 */
export const getTodayUsual = cache(async () => {
  const overview = await getOverview()
  if (!overview) return null
  const { now, accessToken } = overview
  const [hours, away] = await Promise.all([
    unlessByDay(
      fetchExpected(accessToken, new Date(localMidnight(now)), new Date(now))
    ),
    getAwayPeriods(),
  ])
  const today = hours && todaySoFar(hours, now)
  return (
    today && { ...today, away: isMostlyAway(away, localMidnight(now), now) }
  )
})

/** VND per kWh with VAT, for a home without a tariff (about the 2025 tariff's average). */
const PRICE = 2_700

type DeviceKey = keyof (typeof messages)["tips"]

/** cat_device_type code -> its tip in the messages (energy.tips.*). */
const TYPE_KEYS: Partial<Record<string, DeviceKey>> = {
  always_on: "alwaysOn",
  fridge_freezer: "fridge",
  fridge: "fridge",
  freezer: "fridge",
  kettle: "kettle",
  washing_machine: "washer",
  television: "tv",
  hifi: "hifi",
  dishwasher: "dishwasher",
  microwave: "microwave",
  toaster: "toaster",
  ac: "ac",
  water_heater: "waterHeater",
  rice_cooker: "riceCooker",
  other: "other",
}

/** A device's tip in the page's language; the backend's English text for types without one. */
const tips = cache(async () => {
  const t = await getTranslations("energy.tips")
  return (d: { type: string; tip: string | null }) => {
    const key = TYPE_KEYS[d.type]
    return key ? t(key) : d.tip
  }
})

/** The running cycle's price (`cyclePrice`); before the cycle has kWh, the average rate. */
const pricePerKwh = (bill: CycleBill | null | undefined) =>
  cyclePrice(bill) ?? PRICE

const getDeviceRows = cache(async () => {
  const { accessToken } = await requirePermission("account:view")
  return fetchDevices(accessToken).catch(missingHome)
})

function missingHome(error: unknown) {
  if (isNoHome(error)) return null
  throw error
}

/** Every device in the home, priced at the running cycle's rate or an average rate. Null without a home. */
export const getDevices = cache(
  async (bill?: CycleBill | null | Promise<CycleBill | null>) => {
    const [rows, current] = await Promise.all([getDeviceRows(), bill])
    if (!rows) return null
    const price = pricePerKwh(current)
    return rows.map((d) => ({
      ...d,
      watts: d.watts === null ? null : Math.round(d.watts), // NILM estimates carry decimals no one reads
      // The sparkline's screen-reader summary prints raw values, ignoring its `format`.
      week_kwh: d.week_kwh.map((v) => Math.round(v * 100) / 100),
      month_amount: d.month_kwh * price,
    }))
  }
)

const getDeviceReading = cache(async (id: string) => {
  const { accessToken } = await requirePermission("account:view")
  if (!z.uuid().safeParse(id).success) return null
  const [d, tip] = await Promise.all([
    fetchDevice(accessToken, id).catch(missingHome),
    tips(),
  ])
  if (!d) return null
  await io()
  const now = Date.now()
  const today = localDate(now)
  const elapsed = (now - dateStart(`${today.slice(0, 8)}01`)) / DAY
  return {
    ...d,
    tip: tip(d),
    watts: d.watts === null ? null : Math.round(d.watts),
    avg_on_w: Math.round(d.avg_on_w),
    peak_w: Math.round(d.peak_w),
    elapsed,
  }
})

/** One device's page, priced like `getDevices`; null when the home has no such device (or there is no home). */
export const getDevice = cache(
  async (id: string, bill?: CycleBill | null | Promise<CycleBill | null>) => {
    const [reading, current] = await Promise.all([getDeviceReading(id), bill])
    if (!reading) return null
    const { elapsed, ...d } = reading
    const price = pricePerKwh(current)
    return {
      ...d,
      month_amount: d.month_kwh * price,
      // This month's pace over a whole year.
      year_amount: elapsed > 0 ? (d.month_kwh / elapsed) * 365 * price : 0,
    }
  }
)

/** The last 24 hours' runs of the devices shown on the timeline, oldest first. Null without a home. */
export const getActivity = cache(async () => {
  const overview = await getOverview()
  if (!overview) return null
  return (await unlessByDay(fetchActivity(overview.accessToken))) ?? []
})

/**
 * Periods when the home ran on standby only, over the last 90 days (matching the longest history chart).
 * Deduped per request by React.cache; a failure becomes [] (logged) so an outage hides only the away band
 * and never breaks the chart.
 */
export const getAwayPeriods = cache(async (): Promise<AwayPeriod[]> => {
  const overview = await getOverview()
  if (!overview) return []
  const { now, accessToken } = overview
  try {
    return await fetchAway(accessToken, new Date(now - 90 * DAY), new Date(now))
  } catch (error) {
    unstable_rethrow(error)
    console.error("away periods unavailable", error)
    return []
  }
})
