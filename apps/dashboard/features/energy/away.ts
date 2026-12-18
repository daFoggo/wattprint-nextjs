import { DAY, dateStart } from "./days"

export type TimeBand = { start: number; end: number }
export type SlotBand = { from: number; to: number }

/**
 * Clips away periods to `[rangeStart, rangeEnd]`, sorts them, and merges overlapping or adjacent bands.
 * Returns `[]` when the range is empty or no period overlaps.
 */
export function clipAwayBands(
  periods: readonly TimeBand[],
  rangeStart: number,
  rangeEnd: number
): TimeBand[] {
  if (rangeEnd <= rangeStart || !periods.length) return []
  const clipped: TimeBand[] = []
  for (const p of periods) {
    if (p.end <= p.start) continue
    const start = Math.max(p.start, rangeStart)
    const end = Math.min(p.end, rangeEnd)
    if (end > start) clipped.push({ start, end })
  }
  if (!clipped.length) return []
  clipped.sort((a, b) => a.start - b.start || a.end - b.end)
  const merged: TimeBand[] = [clipped[0]!]
  for (let i = 1; i < clipped.length; i++) {
    const next = clipped[i]!
    const prev = merged[merged.length - 1]!
    if (next.start <= prev.end) {
      prev.end = Math.max(prev.end, next.end)
    } else {
      merged.push(next)
    }
  }
  return merged
}

/**
 * Clips away periods onto a consecutive list of local dates (`YYYY-MM-DD`), returning fractional slot
 * positions in `[0, dates.length]` for `ComboChart`.
 */
export function clipDailyBands(
  periods: readonly TimeBand[],
  dates: readonly string[]
): SlotBand[] {
  if (!dates.length || !periods.length) return []
  const firstStart = dateStart(dates[0]!)
  const lastEnd = dateStart(dates[dates.length - 1]!) + DAY
  return clipAwayBands(periods, firstStart, lastEnd).map((b) => ({
    from: (b.start - firstStart) / DAY,
    to: (b.end - firstStart) / DAY,
  }))
}

/** True when away periods cover at least half of `[rangeStart, rangeEnd]`. */
export function isMostlyAway(
  periods: readonly TimeBand[],
  rangeStart: number,
  rangeEnd: number
) {
  const covered = clipAwayBands(periods, rangeStart, rangeEnd).reduce(
    (sum, b) => sum + (b.end - b.start),
    0
  )
  return covered > 0 && covered >= (rangeEnd - rangeStart) / 2
}

/** True when `t` (epoch ms) falls inside any `[start, end)` away band. */
export function isInAwayBand(t: number, bands: readonly TimeBand[]) {
  return bands.some((b) => t >= b.start && t < b.end)
}
