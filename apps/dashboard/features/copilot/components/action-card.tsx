"use client"

import { useEffect, useState } from "react"
import { IconArrowRight, IconPlayerStop } from "@tabler/icons-react"
import { useLocale, useTranslations } from "next-intl"

import { Badge, type BadgeTone } from "@workspace/ui/components/hairline/badge"
import { Button } from "@workspace/ui/components/hairline/button"
import { HoldToConfirm } from "@workspace/ui/components/hairline/hold-to-confirm"

import { CardLink } from "@/components/shared/nav-links"

import type { Action, ActionStatus } from "../schemas"
import { targetPath } from "../target"

export type ActionVerb = "confirm" | "cancel" | "undo"

const TONE: Record<ActionStatus, BadgeTone> = {
  proposed: "primary",
  executing: "primary",
  succeeded: "success",
  failed: "danger",
  cancelled: "neutral",
  expired: "neutral",
  undone: "neutral",
}

/** Error codes the card has words for (the backend's ErrorCode and the confirm/undo refusals); others read "other". */
const ERRORS = [
  "invalid_args",
  "forbidden",
  "needs_hourly",
  "already_crossed",
  "duplicate",
  "plan_exists",
  "too_many",
  "not_found",
  "expired",
  "conflict",
  "upstream",
  "action_conflict",
  "action_running",
  "action_forbidden",
  "action_not_found",
  "undo_expired",
  "undo_failed",
] as const
const errorKey = (code: string) =>
  ERRORS.find((e) => e === code) ?? ("other" as const)

const PAGES = [
  "alerts",
  "devices",
  "bill",
  "stats",
  "plan",
  "settings",
] as const
/** The page a target names, for the chip: `device` is the devices page, `notifications` a setting. */
const pageOf = (key: string) => {
  const first = key.split(".")[0] ?? ""
  if (first === "device") return "devices"
  return PAGES.find((p) => p === first) ?? "settings"
}

const text = (v: unknown) => (typeof v === "string" ? v : undefined)

/** The server's `last_day` (YYYY-MM-DD, the home's calendar day) as a date in the reader's language. */
const dayLabel = (day: string | undefined, locale: string) => {
  const [y, m, d] = (day ?? "").split("-").map(Number)
  if (!y || !m || !d) return undefined
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(Date.UTC(y, m - 1, d))
}

/** Re-reads the clock on an interval, so the time left and an expiry show without a user action. */
function useNow(every = 15_000) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), every)
    return () => window.clearInterval(timer)
  }, [every])
  return now
}

/**
 * What Wappi proposes to do (or did) in the app: the server's preview (before to after), then Confirm / Cancel,
 * or the result with a link to where it lives and Undo. Nothing runs from the model's words: the buttons call the
 * backend, which re-checks the proposal. `settled` is false while the answer still streams, so Confirm waits for it.
 */
export function ActionCard({
  action,
  settled,
  onRun,
  onAskAgain,
}: {
  action: Action
  settled: boolean
  /** Runs the call; resolves with the backend's refusal code, or null when it went through. */
  onRun: (verb: ActionVerb) => Promise<string | null>
  onAskAgain: () => void
}) {
  const t = useTranslations("copilot.actions")
  const locale = useLocale()
  const now = useNow()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string>()
  const { preview } = action
  const title = text(preview.title) ?? ""
  const before = text(preview.before)
  const after = text(preview.after)
  const valueNow = text(preview.value_now_text)
  // The server's closing words for what cannot be taken back (stop a plan, mark an alert as fine).
  const note = text(preview.note)
  // Stopping a plan ends its measuring for good: a hold, never a tap.
  const hold = action.kind === "stop_plan"
  const until = dayLabel(text(preview.last_day), locale)
  // Older proposals carry no `repeat`: say nothing then, never guess.
  const repeat = typeof preview.repeat === "boolean" ? preview.repeat : null

  const fromSystem = action.provenance?.source === "system"
  // The server flips a late proposal to `expired` on the next confirm; an upstream miss is retried, never expired.
  const lapsed =
    action.status === "proposed" &&
    action.error !== "upstream" &&
    now >= action.expires_at
  const status: ActionStatus = lapsed ? "expired" : action.status
  const working = busy || status === "executing"
  const path = targetPath(action.target)
  const page = action.target ? pageOf(action.target.key) : "settings"
  const minutes = Math.max(1, Math.ceil((action.expires_at - now) / 60_000))
  const hours = Math.ceil(minutes / 60)

  const run = async (verb: ActionVerb) => {
    setBusy(true)
    setProblem(undefined)
    try {
      setProblem((await onRun(verb)) ?? undefined)
    } catch {
      setProblem("other")
    } finally {
      setBusy(false)
    }
  }

  const link =
    (status === "succeeded" || status === "failed") && path ? (
      <CardLink href={path}>
        {t(status === "failed" ? "adjust" : "open", {
          page: t(`pages.${page}`),
        })}
      </CardLink>
    ) : null
  const undo =
    status === "succeeded" && action.undo ? (
      <Button
        variant="ghost"
        className="ml-auto"
        disabled={working}
        loading={working}
        onClick={() => void run("undo")}
      >
        {t("undo")}
      </Button>
    ) : null

  return (
    <div
      role="group"
      aria-label={title}
      aria-busy={working}
      className="flex flex-col gap-3 rounded-xl border bg-background p-4"
    >
      {fromSystem ? (
        <p className="text-xs font-medium text-muted-foreground">
          {t("suggestedByWappi")}
        </p>
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium">{title}</p>
        {status !== "proposed" ? (
          <Badge tone={TONE[status]} dot size="sm">
            {t(`status.${status}`)}
          </Badge>
        ) : null}
      </div>

      {after ? (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          {before ? (
            <>
              <span className="text-muted-foreground">{before}</span>
              <IconArrowRight
                aria-hidden
                className="size-3.5 text-muted-foreground"
              />
            </>
          ) : null}
          <span className="font-medium">{after}</span>
        </p>
      ) : null}

      {valueNow ? (
        <p className="text-xs text-muted-foreground">
          {t("now")} <span className="tabular-nums">{valueNow}</span>
        </p>
      ) : null}

      {until ? (
        <p className="text-xs text-muted-foreground">
          {t("until", { date: until })}
        </p>
      ) : null}

      {repeat === null ? null : (
        <p className="text-xs text-muted-foreground">
          {t(repeat ? "repeats" : "firesOnce")}
        </p>
      )}

      {note ? (
        <p className="text-xs font-medium text-muted-foreground">{note}</p>
      ) : null}

      {status === "proposed" ? (
        <>
          {action.error === "upstream" ? (
            <p className="text-xs text-muted-foreground">
              {t("errors.upstream")}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              {minutes >= 60
                ? t("timeLeftHours", { hours })
                : t("timeLeft", { minutes })}
            </p>
          )}
          <div className="flex justify-end gap-1">
            <Button
              variant="ghost"
              disabled={!settled || working}
              onClick={() => void run("cancel")}
            >
              {t("cancel")}
            </Button>
            {hold ? (
              <HoldToConfirm
                disabled={!settled || working}
                onConfirm={async () => {
                  let refused: string | null
                  try {
                    refused = await onRun("confirm")
                  } catch {
                    refused = "other"
                  }
                  if (refused) {
                    setProblem(refused)
                    throw new Error(refused)
                  }
                }}
                icon={<IconPlayerStop aria-hidden className="size-4" />}
                labels={{
                  idle: t("hold.idle"),
                  holding: t("hold.holding"),
                  pending: t("hold.pending"),
                  success: t("hold.success"),
                  error: t("hold.error"),
                }}
              />
            ) : (
              <Button
                disabled={!settled || working}
                loading={working}
                onClick={() => void run("confirm")}
              >
                {t("confirm")}
              </Button>
            )}
          </div>
        </>
      ) : null}

      {status === "failed" ? (
        <p className="text-sm text-muted-foreground">
          {t(`errors.${errorKey(action.error ?? "other")}`)}
        </p>
      ) : null}

      {status === "expired" ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">{t("expiredHint")}</p>
          <Button variant="outline" onClick={onAskAgain}>
            {t("askAgain")}
          </Button>
        </div>
      ) : null}

      {link || undo ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {link}
          {undo}
        </div>
      ) : null}

      {problem ? (
        <p role="alert" className="text-xs text-destructive">
          {t(`errors.${errorKey(problem)}`)}
        </p>
      ) : null}
    </div>
  )
}
