import { useSyncExternalStore } from "react"

/**
 * What Wappi just did in the app (an alert saved or undone, a plan started or stopped), told to the page behind
 * the chat so it shows the result at once while the refresh that follows lands. Two features share it, so it
 * lives here (ESLint forbids one feature importing the other). Written only in the browser, from Wappi's card;
 * the server snapshot is empty, so no request ever shares it.
 */
export type Settled = {
  id: string
  kind: string
  undone: boolean
  /** The watch or plan the action touched; a page drops the entry from view once it lists it. */
  ref: string | null
  title: string
  detail: string | null
}

const KEEP = 10
const EMPTY: Settled[] = []
let items = EMPTY
const readers = new Set<() => void>()

export function settle(entry: Settled) {
  items = [
    ...items.filter(
      (i) =>
        i.id !== entry.id &&
        // A stopped plan is no longer "starting".
        !(
          entry.kind === "stop_plan" &&
          i.kind === "start_plan" &&
          i.ref === entry.ref
        )
    ),
    entry,
  ].slice(-KEEP)
  readers.forEach((notify) => notify())
}

/** A page that now lists what an entry told drops it, so it never comes back when that changes later. */
export function dismissSettled(id: string) {
  if (!items.some((i) => i.id === id)) return
  items = items.filter((i) => i.id !== id)
  readers.forEach((notify) => notify())
}

export function clearSettled() {
  items = EMPTY
  readers.forEach((notify) => notify())
}

const subscribe = (notify: () => void) => {
  readers.add(notify)
  return () => void readers.delete(notify)
}

export const useSettled = () =>
  useSyncExternalStore(
    subscribe,
    () => items,
    () => EMPTY
  )
