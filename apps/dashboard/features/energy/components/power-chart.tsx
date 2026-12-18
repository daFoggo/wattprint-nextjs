"use client"

import { useLocale, useTranslations } from "next-intl"
import { useState } from "react"

import { EmptyState } from "@workspace/ui/components/hairline/empty-state"
import { SegmentedControl } from "@workspace/ui/components/hairline/segmented-control"
import { TrendChart } from "@workspace/ui/components/hairline/trend-chart"

import { ChartKey } from "@/components/shared/chart-key"
import { Tile } from "@/components/shared/tile"

import { clipAwayBands, isInAwayBand } from "../away"
import { DAY, HOUR } from "../days"
import { startRange, type Point, type Range } from "../power"
import type { AwayPeriod } from "../schemas"

const NO_AWAY: AwayPeriod[] = []

// What one step of each range is, for the dates in the readout.
const INTERVAL = {
  day: "hour",
  week: "hour",
  month: "day",
  quarter: "day",
} as const

/** Average draw over time, one range or a switch between several (Sense's meter); a range with no readings says so. */
export function PowerChart({
  title,
  description,
  ranges,
  usual,
  away = NO_AWAY,
  now,
  coarsened = false,
  className,
}: {
  title: string
  description?: string
  ranges: Partial<Record<Range, Point[]>>
  /** The home's usual draw under each step of a range (the usage model's P50), drawn as the comparison line. */
  usual?: Partial<Record<Range, number[]>>
  /** Periods when the home ran on standby only, clipped to the visible range. */
  away?: AwayPeriod[]
  /** When the data was read: the step it falls in is still running and drawn dashed. */
  now: number
  /** The day range came back coarser than minutes: they are no longer kept. */
  coarsened?: boolean
  className?: string
}) {
  const t = useTranslations("energy.power")
  const awayT = useTranslations("energy.away")
  const k = useTranslations("energy.chartKey")
  const locale = useLocale()
  const keys = Object.keys(ranges) as Range[]
  const [range, setRange] = useState(() => startRange(ranges))
  const points = ranges[range] ?? []
  const interval = INTERVAL[range]
  const bands = points.length
    ? clipAwayBands(
        away,
        points[0]!.ts,
        points[points.length - 1]!.ts + (interval === "hour" ? HOUR : DAY)
      )
    : []
  return (
    <Tile
      title={title}
      description={description}
      className={className}
      action={
        keys.length > 1 ? (
          <SegmentedControl
            label={t("range")}
            size="sm"
            value={range}
            onValueChange={(v) => setRange(v as Range)}
            options={keys.map((k) => ({ value: k, label: t(k) }))}
          />
        ) : null
      }
    >
      {points.length ? (
        <>
          <TrendChart
            label={title}
            buckets={points.map((p) => p.ts)}
            values={points.map((p) => p.watts)}
            previous={usual?.[range] ?? null}
            previousLabel={t("usual")}
            interval={interval}
            unit="W"
            format={{ maximumFractionDigits: 0 }}
            now={now}
            locale={locale}
            bands={bands.map((b) => ({ ...b, label: awayT("label") }))}
            note={
              bands.length
                ? (i) =>
                    isInAwayBand(points[i]!.ts, bands) ? awayT("label") : null
                : undefined
            }
          />
          {bands.length ? (
            <p className="text-xs text-muted-foreground">{awayT("note")}</p>
          ) : null}
          {coarsened && range === "day" ? (
            <p className="text-xs text-muted-foreground">{t("coarsened")}</p>
          ) : null}
          <ChartKey
            items={[
              { label: k("now") },
              ...(usual?.[range]
                ? [{ label: t("usual"), dashed: true, muted: true }]
                : []),
              { label: k("unfinished"), dashed: true },
            ]}
          />
        </>
      ) : (
        <EmptyState
          scene="chart"
          title={t("emptyTitle")}
          description={t(keys.length > 1 ? "emptyDescription" : "emptyDay")}
        />
      )}
    </Tile>
  )
}
