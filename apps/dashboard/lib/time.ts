export const HOUR = 3_600_000
export const DAY = 24 * HOUR

/** Homes are in Vietnam: one zone for the whole app keeps server and browser dates identical (no hydration mismatch). */
export const VN_TIMEZONE = "Asia/Ho_Chi_Minh"
// Vietnam has no DST, so a fixed offset is exact; the backend cuts its days at the same instant (17:00 UTC).
const VN_OFFSET = 7 * HOUR

/** The instant (ms) the Vietnam day holding `ms` began. */
export const localMidnight = (ms: number) =>
  Math.floor((ms + VN_OFFSET) / DAY) * DAY - VN_OFFSET
/** The Vietnam date ("YYYY-MM-DD") holding `ms`. */
export const localDate = (ms: number) =>
  new Date(ms + VN_OFFSET).toISOString().slice(0, 10)
/** The instant (ms) a Vietnam date ("YYYY-MM-DD") began. */
export const dateStart = (date: string) =>
  Date.parse(`${date}T00:00:00Z`) - VN_OFFSET
