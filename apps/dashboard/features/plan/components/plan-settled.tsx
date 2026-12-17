"use client"

import { useTranslations } from "next-intl"

import { Badge } from "@workspace/ui/components/hairline/badge"

import { useEffect } from "react"

import { dismissSettled, useSettled } from "@/lib/settled-actions"

/**
 * What Wappi just did to the plan, shown at once while the page re-reads it: a started plan the page does not
 * hold yet, or a stopped one it still lists as running. It gives way as soon as the page agrees (`planId` is the
 * running plan's id, or null).
 */
export function PlanSettled({ planId }: { planId: string | null }) {
  const t = useTranslations("plan.settled")
  const all = useSettled()
  // The page agrees with an entry: it has done its work and must not return when the plan changes again.
  useEffect(() => {
    for (const s of all) {
      if (
        (s.kind === "start_plan" && s.ref === planId) ||
        (s.kind === "stop_plan" && s.ref !== planId)
      )
        dismissSettled(s.id)
    }
  }, [all, planId])
  const entry = all
    .filter(
      (s) =>
        !s.undone &&
        ((s.kind === "start_plan" && s.ref !== planId) ||
          (s.kind === "stop_plan" && s.ref === planId))
    )
    .at(-1)
  if (!entry) return null
  return (
    <section
      aria-busy
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-background p-4"
    >
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-sm font-medium">{entry.title}</p>
        {entry.detail ? (
          <p className="text-sm text-muted-foreground">{entry.detail}</p>
        ) : null}
      </div>
      <Badge tone="primary" dot>
        {t(entry.kind === "start_plan" ? "starting" : "stopping")}
      </Badge>
    </section>
  )
}
