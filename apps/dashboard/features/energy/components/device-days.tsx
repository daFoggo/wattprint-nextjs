import { useLocale, useTranslations } from "next-intl"

import { ComboChart } from "@workspace/ui/components/hairline/combo-chart"

import { clipDailyBands } from "../away"
import { dayLabel } from "../days"
import type { AwayPeriod, DeviceDetail } from "../schemas"

/** A device's energy each day this month, with its 3-day average (the prototype's device chart). */
export function DeviceDays({
  device,
  away = [],
  className,
}: {
  device: DeviceDetail
  away?: AwayPeriod[]
  className?: string
}) {
  const t = useTranslations("energy.deviceDays")
  const awayT = useTranslations("energy.away")
  const locale = useLocale()
  // The API sends at least 30 days (for alert thresholds); this chart is the month's.
  const month = device.days.at(-1)?.date.slice(0, 7) ?? ""
  const days = device.days.filter((d) => d.date.startsWith(month))
  const bands = clipDailyBands(
    away,
    days.map((d) => d.date)
  )
  return (
    <ComboChart
      className={className}
      title={t("title")}
      unit="kWh"
      series={[t("daily"), t("average")]}
      rolling={3}
      days={days.map((d) => ({
        key: d.date,
        label: dayLabel(d.date, locale, { month: "numeric", day: "numeric" }),
        title: dayLabel(d.date, locale, {
          weekday: "long",
          month: "long",
          day: "numeric",
        }),
        value: d.kwh,
      }))}
      bands={bands.map((b) => ({ ...b, label: awayT("label") }))}
      note={bands.length ? awayT("note") : undefined}
      format={{ maximumFractionDigits: 2 }}
      locales={locale}
    />
  )
}
