"use client"

import { useMemo, useState } from "react"

/**
 * Pages a list held in memory (a conversation history, a picker). Lists the server can page stay on `?page=` in the
 * URL instead (docs/data-fetching.md section 7.2); this is for the ones the client already has whole.
 */
export function usePaginatedList<T>(items: readonly T[], pageSize: number) {
  const [requested, setRequested] = useState(1)
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize))
  // Derived, not stored: a list that shrinks pulls the page back instead of showing an empty one.
  const page = Math.min(Math.max(1, requested), pageCount)
  // Memoized: `rows` is a prop of long lists below, so it keeps its identity while the page and the list are unchanged.
  const rows = useMemo(
    () => items.slice((page - 1) * pageSize, page * pageSize),
    [items, page, pageSize]
  )
  return {
    page,
    pageCount,
    rows,
    setPage: setRequested,
    next: () => setRequested(Math.min(page + 1, pageCount)),
    prev: () => setRequested(Math.max(page - 1, 1)),
  }
}
