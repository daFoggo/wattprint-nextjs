"use client"

import { useEffect, useState } from "react"

/** `value`, but only after it has stopped changing for `delay` ms: a search field's text, before it asks the server. */
export function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}
