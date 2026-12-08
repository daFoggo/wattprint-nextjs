import { useTranslations } from "next-intl"

import { linkButton } from "@workspace/ui-patterns/link-button"

import { ALERTS_PATH } from "@/config/routes"
import { Link } from "@/i18n/navigation"

const href = (page: number) =>
  page === 1 ? ALERTS_PATH : `${ALERTS_PATH}?page=${page}`

/** Previous / next page of the alerts as plain links: the page is `?page=` in the URL, no client state. */
export function AlertPager({
  page,
  pageCount,
}: {
  page: number
  pageCount: number
}) {
  const t = useTranslations("insight.pager")
  if (pageCount <= 1) return null
  const step = (to: number, label: string, rel: "prev" | "next") =>
    to < 1 || to > pageCount ? (
      <span
        aria-disabled
        className={linkButton({
          variant: "outline",
          size: "md",
          className: "pointer-events-none opacity-50",
        })}
      >
        {label}
      </span>
    ) : (
      <Link
        href={href(to)}
        rel={rel}
        className={linkButton({ variant: "outline", size: "md" })}
      >
        {label}
      </Link>
    )
  return (
    <nav
      aria-label={t("label")}
      className="flex items-center justify-between gap-3"
    >
      {step(page - 1, t("prev"), "prev")}
      <span className="text-sm text-muted-foreground">
        {t("of", { page, count: pageCount })}
      </span>
      {step(page + 1, t("next"), "next")}
    </nav>
  )
}
