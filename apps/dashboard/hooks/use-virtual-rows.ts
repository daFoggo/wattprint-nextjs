"use client"

import { useVirtualizer } from "@tanstack/react-virtual"

type Key = string | number

export type VirtualRow<T> = { row: T; index: number; key: Key; start: number }

/**
 * Windows a long list inside a scroller: only the rows in view (plus `overscan`) are rendered, each placed at its
 * `start`, inside a box `totalSize` tall. A list under `threshold` rows is returned whole (`virtual` false), where
 * measuring and positioning cost more than they save. Sizes start as `estimateSize` and are corrected by
 * `measureElement` (put it as `ref` and `data-index` on each rendered row). Not for lists a user compares by
 * scrolling the page (the devices list stays plain, docs/decisions D17).
 */
export function useVirtualRows<T>(
  rows: readonly T[],
  {
    getScrollElement,
    estimateSize,
    gap = 0,
    overscan = 6,
    threshold = 30,
    getKey,
  }: {
    getScrollElement: () => HTMLElement | null
    estimateSize: number
    gap?: number
    overscan?: number
    threshold?: number
    getKey: (row: T, index: number) => Key
  }
) {
  const virtual = rows.length >= threshold
  // eslint-disable-next-line react-hooks/incompatible-library -- only this hook uses the virtualizer; the compiler skipping it is fine
  const virtualizer = useVirtualizer({
    count: virtual ? rows.length : 0,
    getScrollElement,
    estimateSize: () => estimateSize,
    gap,
    overscan,
    getItemKey: (index) => getKey(rows[index] as T, index),
  })
  const items: VirtualRow<T>[] = virtual
    ? virtualizer.getVirtualItems().map((v) => ({
        row: rows[v.index] as T,
        index: v.index,
        key: v.key as Key,
        start: v.start,
      }))
    : rows.map((row, index) => ({
        row,
        index,
        key: getKey(row, index),
        start: 0,
      }))
  return {
    virtual,
    items,
    totalSize: virtualizer.getTotalSize(),
    measureElement: virtualizer.measureElement,
  }
}
