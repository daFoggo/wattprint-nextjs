import type { Metadata } from "next"
import { Suspense } from "react"
import { useTranslations } from "next-intl"
import { getLocale, getTranslations } from "next-intl/server"

import { linkButton } from "@workspace/ui-patterns/link-button"

import { PageHead } from "@/components/layout/page-head"
import { actionIcons } from "@/components/shared/action-icons"
import { TileSkeleton } from "@/components/shared/tile-skeleton"
import { NOTIFICATIONS_PATH } from "@/config/routes"
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/features/notifications/actions"
import { InboxPanel } from "@/features/notifications/components/inbox-panel"
import { inboxGroups, sameYear } from "@/features/notifications/inbox"
import { getInbox } from "@/features/notifications/queries"
import { Link } from "@/i18n/navigation"
import { VN_TIMEZONE } from "@/lib/time"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("notifications")
  return { title: t("title") }
}

/** The rows by Vietnam day, as the app's inbox: today and yesterday by the time, older ones with their date. */
async function Inbox() {
  const [{ rows, now }, locale] = await Promise.all([getInbox(), getLocale()])
  const clock = (extra: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, {
      timeZone: VN_TIMEZONE,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      ...extra,
    })
  const recent = clock({})
  const older = clock({ day: "numeric", month: "numeric" })
  const lastYear = clock({ day: "numeric", month: "numeric", year: "numeric" })
  const entries = inboxGroups(rows, now).flatMap(({ group, items }) =>
    items.map((row) => {
      const format =
        group !== "older"
          ? recent
          : sameYear(row.created_at, now)
            ? older
            : lastYear
      return { row, group, time: format.format(new Date(row.created_at)) }
    })
  )
  return (
    <InboxPanel
      entries={entries}
      markRead={markNotificationReadAction}
      markAllRead={markAllNotificationsReadAction}
    />
  )
}

export default function NotificationsPage() {
  const t = useTranslations("notifications")
  return (
    <>
      <PageHead
        title={t("title")}
        action={
          <Link
            href={NOTIFICATIONS_PATH}
            className={linkButton({ variant: "outline", size: "md" })}
          >
            <actionIcons.settings aria-hidden className="size-3.5" />
            {t("settings")}
          </Link>
        }
      >
        {t("description")}
      </PageHead>
      <Suspense fallback={<TileSkeleton height={400} />}>
        <Inbox />
      </Suspense>
    </>
  )
}
