import { useLocale, useTranslations } from "next-intl"

import { ComboChart } from "@workspace/ui/components/hairline/combo-chart"

import { clipDailyBands } from "../away"
import { dayLabel, type Day } from "../days"
import type { AwayPeriod } from "../schemas"

const SPAN = 30
const ROLL = 7

/** The last 30 whole days as bars with their 7-day average; the change chip is against the 30 before. */
export function DailyTrend({
  days,
  away = [],
  className,
}: {
  days: Day[]
  away?: AwayPeriod[]
  className?: string
}) {
  const t = useTranslations("energy")
  const locale = useLocale()
  const whole = days.slice(0, -1) // today is still running
  if (whole.length < SPAN + ROLL) return null
  const start = whole.length - SPAN
  const shown = whole.slice(start)
  const bands = clipDailyBands(
    away,
    shown.map((d) => d.date)
  )
  // The average reaches back before the first bar, so the line starts settled.
  const average = whole
    .slice(start)
    .map(
      (_, i) =>
        whole
          .slice(start + i - ROLL + 1, start + i + 1)
          .reduce((s, d) => s + d.value, 0) / ROLL
    )
  const before = whole.slice(Math.max(0, start - SPAN), start)
  return (
    <ComboChart
      className={className}
      title={t("dailyTrend.title")}
      unit="kWh"
      series={[t("dailyTrend.daily"), t("dailyTrend.average")]}
      days={shown.map((d) => ({
        key: d.date,
        // Numeric (16/10): "16 thg 10" is wider than the chart allows a label, so neighbours overlapped.
        label: dayLabel(d.date, locale, { month: "numeric", day: "numeric" }),
        title: dayLabel(d.date, locale, {
          weekday: "long",
          month: "long",
          day: "numeric",
        }),
        value: d.value,
      }))}
      average={average}
      bands={bands.map((b) => ({ ...b, label: t("away.label") }))}
      note={bands.length ? t("away.note") : undefined}
      previous={
        before.length === SPAN
          ? before.reduce((s, d) => s + d.value, 0)
          : undefined
      }
      format={{ maximumFractionDigits: 1 }}
      locales={locale}
    />
  )
}
