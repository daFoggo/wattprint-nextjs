"use client"

import { useState } from "react"
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconCalendarWeek,
  IconCircleCheck,
  IconInbox,
  IconMessageCircle,
} from "@tabler/icons-react"
import { useTranslations } from "next-intl"

import { EmptyState } from "@workspace/ui/components/hairline/empty-state"
import { INTERACTION_FOCUS } from "@workspace/ui/components/hairline/motion"
import { SegmentedControl } from "@workspace/ui/components/hairline/segmented-control"
import { toast } from "@workspace/ui/components/hairline/toast-stack"
import { cn } from "@workspace/ui/lib/utils"

import { PendingButton } from "@/components/shared/pending-button"
import { Link } from "@/i18n/navigation"

import { notificationHref, type Group } from "../inbox"
import type { Notification } from "../schemas"

/** A row as the page prepared it: its day group and time are read on the server, where the clock is. */
export type InboxEntry = { row: Notification; group: Group; time: string }

type Tab = "unread" | "all"

/** The app's tiles (`notification-row.tsx`): Wappi and plan check-ins wear the brand, a tier warning its own glyph. */
function KindIcon({ row }: { row: Notification }) {
  const branded = row.kind === "wappi" || row.kind === "plan_checkin"
  const Icon =
    row.kind === "tier_near" || row.target === "bill"
      ? IconAlertTriangle
      : row.kind === "wappi"
        ? IconMessageCircle
        : row.kind === "plan_checkin"
          ? IconCircleCheck
          : row.kind === "weekly"
            ? IconCalendarWeek
            : row.kind === "alert"
              ? IconAlertCircle
              : IconInbox
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-xl",
        branded
          ? "bg-primary/10 text-primary"
          : "bg-muted text-muted-foreground"
      )}
    >
      <Icon className="size-4" />
    </span>
  )
}

/**
 * The inbox after Hairline's `notification-inbox` (its strings are English only and its links are plain `<a>`, so it
 * is rebuilt here): Unread / All with the count, mark all read beside them, day headings in one list, and the unread
 * dot doubling as a mark-read button. Opening a row reads it and goes where it leads; a row that leads nowhere opens
 * its full text in place. Reads show at once; the server's answer (`refresh()`) then settles the list and the badge.
 */
export function InboxPanel({
  entries,
  markRead,
  markAllRead,
}: {
  entries: InboxEntry[]
  markRead: (id: string) => Promise<void>
  markAllRead: () => Promise<void>
}) {
  const t = useTranslations("notifications")
  const [read, setRead] = useState<ReadonlySet<string>>(new Set())
  const [openId, setOpenId] = useState<string | null>(null)
  const isUnread = (row: Notification) =>
    row.read_at === null && !read.has(row.id)
  const unread = entries.filter((e) => isUnread(e.row)).length
  const [tab, setTab] = useState<Tab>(unread ? "unread" : "all")

  // Unread keeps the rows the server still has unread, and the one open in place, so a read row stays until the
  // refreshed list drops it and an opened one never vanishes under the reader.
  const shown =
    tab === "all"
      ? entries
      : entries.filter((e) => e.row.read_at === null || e.row.id === openId)

  // A failed write puts the rows back to unread and says so, instead of showing a read the server never saved.
  const undo = (undone: string[]) => {
    setRead((prev) => new Set([...prev].filter((id) => !undone.includes(id))))
    toast.error(t("readFailed"))
  }
  const readOne = (row: Notification) => {
    if (!isUnread(row)) return
    setRead((prev) => new Set(prev).add(row.id))
    markRead(row.id).catch(() => undo([row.id]))
  }
  const open = (row: Notification) => {
    readOne(row)
    if (!notificationHref(row)) setOpenId(openId === row.id ? null : row.id)
  }
  const readAll = async () => {
    const ids = entries.filter((e) => isUnread(e.row)).map((e) => e.row.id)
    setRead((prev) => new Set([...prev, ...ids]))
    await markAllRead().catch(() => undo(ids))
  }

  // Nothing ever arrived: tabs and mark all read have nothing to act on.
  if (!entries.length) {
    return (
      <section className="rounded-3xl border bg-background p-4 md:p-5">
        <EmptyState
          title={t("emptyTitle")}
          description={t("emptyDescription")}
        />
      </section>
    )
  }

  return (
    <section className="flex flex-col gap-3 rounded-3xl border bg-background p-2 md:p-3">
      <div className="flex flex-wrap items-center gap-2 p-2">
        <SegmentedControl
          label={t("title")}
          size="sm"
          value={tab}
          onValueChange={(value) => setTab(value as Tab)}
          options={[
            {
              value: "unread",
              label: (
                <span className="flex items-center gap-1.5">
                  {t("tabs.unread")}
                  <span className="text-muted-foreground tabular-nums">
                    {unread}
                  </span>
                </span>
              ),
            },
            { value: "all", label: t("tabs.all") },
          ]}
        />
        {unread ? (
          <PendingButton
            size="sm"
            variant="ghost"
            className="ml-auto"
            onClick={readAll}
          >
            {t("readAll")}
          </PendingButton>
        ) : null}
      </div>
      {shown.length ? (
        <ul className="flex flex-col">
          {shown.map((entry, index) => (
            <InboxItem
              key={entry.row.id}
              entry={entry}
              heading={
                index === 0 || shown[index - 1]!.group !== entry.group
                  ? t(`groups.${entry.group}`)
                  : null
              }
              unread={isUnread(entry.row)}
              open={openId === entry.row.id}
              onOpen={open}
              onRead={readOne}
            />
          ))}
        </ul>
      ) : tab === "unread" ? (
        <EmptyState
          scene="done"
          title={t("caughtUpTitle")}
          description={t("caughtUpDescription")}
        />
      ) : (
        <EmptyState
          title={t("emptyTitle")}
          description={t("emptyDescription")}
        />
      )}
    </section>
  )
}

function InboxItem({
  entry: { row, time },
  heading,
  unread,
  open,
  onOpen,
  onRead,
}: {
  entry: InboxEntry
  heading: string | null
  unread: boolean
  open: boolean
  onOpen: (row: Notification) => void
  onRead: (row: Notification) => void
}) {
  const t = useTranslations("notifications")
  const href = notificationHref(row)
  const kind =
    row.kind === "wappi" || row.kind === "plan_checkin"
      ? t(`kinds.${row.kind}`)
      : null
  const className = cn(
    "flex w-full items-start gap-3 rounded-xl p-2 pr-12 text-left hover:bg-accent motion-safe:transition-colors motion-safe:duration-150",
    INTERACTION_FOCUS
  )
  const content = (
    <>
      <KindIcon row={row} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={cn(
            "text-sm motion-safe:transition-colors motion-safe:duration-150",
            unread ? "font-medium text-foreground" : "text-muted-foreground"
          )}
        >
          {row.title}
          {unread ? <span className="sr-only">, {t("unread")}</span> : null}
        </span>
        <span
          className={cn(
            "text-sm whitespace-pre-line text-muted-foreground",
            !open && "line-clamp-2"
          )}
        >
          {row.body}
        </span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {kind ? `${kind} · ` : null}
          {time}
        </span>
      </span>
    </>
  )
  return (
    <li className="relative flex flex-col">
      {heading ? (
        <h3 className="px-2 pt-3 pb-1 text-xs font-medium text-muted-foreground">
          {heading}
        </h3>
      ) : null}
      <div className="relative">
        {href ? (
          <Link href={href} onClick={() => onOpen(row)} className={className}>
            {content}
          </Link>
        ) : (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => onOpen(row)}
            className={className}
          >
            {content}
          </button>
        )}
        {/* Hairline's unread dot is also the toggle; the backend can only mark read, so it shows while unread. */}
        {unread ? (
          <button
            type="button"
            aria-label={t("markRead", { title: row.title })}
            onClick={() => onRead(row)}
            className={cn(
              "absolute top-2 right-2 flex size-7 items-center justify-center rounded-full hover:bg-accent",
              INTERACTION_FOCUS
            )}
          >
            <span aria-hidden className="size-2 rounded-full bg-primary" />
          </button>
        ) : null}
      </div>
    </li>
  )
}
