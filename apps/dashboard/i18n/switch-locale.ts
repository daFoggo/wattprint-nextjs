import { getPathname } from "@/i18n/navigation"
import type { routing } from "@/i18n/routing"

/**
 * The same page in another language: a full page load, not a client navigation (`[locale]` is the root layout,
 * whose client re-render trips on next-themes' inline script, and the reload drops client caches holding the old
 * language). It ends any stream running in the page, so callers switch only when nothing is being written.
 */
export function switchLocale(
  pathname: string,
  next: (typeof routing.locales)[number]
) {
  window.location.assign(
    getPathname({ href: pathname, locale: next }) + window.location.search
  )
}
