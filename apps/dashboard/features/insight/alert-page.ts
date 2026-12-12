/** Alerts per page of the alerts page (`?page=` in the URL, docs/data-fetching.md section 7.2). */
export const ALERT_PAGE_SIZE = 5

/** `?page=` as a page number: anything but a positive whole number is the first page. */
/** No real list has this many pages; a larger `?page=` is capped, not trusted. */
export const MAX_PAGE = 1_000_000

export function parsePage(raw: string | undefined): number {
  const n = Number(raw)
  return Number.isInteger(n) && n >= 1 ? Math.min(n, MAX_PAGE) : 1
}

/** The backend's required `X-Total-Count`. */
export function parseTotal(raw: string | null): number {
  const n = Number(raw)
  if (raw === null || !/^\d+$/.test(raw) || !Number.isSafeInteger(n))
    throw new Error("Invalid X-Total-Count on /insights/alerts")
  return n
}

export function alertPageCount(total: number): number {
  return Math.max(1, Math.ceil(total / ALERT_PAGE_SIZE))
}

export function clampPage(page: number, pageCount: number): number {
  return Math.min(Math.max(1, page), pageCount)
}
