/** Alerts per page of the alerts page (`?page=` in the URL, docs/data-fetching.md section 7.2). */
export const ALERT_PAGE_SIZE = 20

/** `?page=` as a page number: anything but a positive whole number is the first page. */
export function parsePage(raw: string | undefined): number {
  const n = Number(raw)
  return Number.isInteger(n) && n >= 1 ? n : 1
}

/** The backend's `X-Total-Count`; a missing or malformed one counts as no alerts. */
export function parseTotal(raw: string | null): number {
  const n = Number(raw)
  return raw && Number.isInteger(n) && n >= 0 ? n : 0
}

export function alertPageCount(total: number): number {
  return Math.max(1, Math.ceil(total / ALERT_PAGE_SIZE))
}

export function clampPage(page: number, pageCount: number): number {
  return Math.min(Math.max(1, page), pageCount)
}
