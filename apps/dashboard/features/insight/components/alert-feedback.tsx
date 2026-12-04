"use client"

import { useTranslations } from "next-intl"
import { useState, useTransition } from "react"

import { PendingButton } from "@workspace/ui-patterns/pending-button"

import type { Verdict } from "../schemas"

/** Under a model alert: was it right? A "not an anomaly" makes this kind of alert less eager for the home. */
export function AlertFeedback({
  id,
  given,
  onFeedback,
}: {
  id: string
  given: Verdict | null
  onFeedback: (id: string, verdict: Verdict) => Promise<void>
}) {
  const t = useTranslations("insight.alerts.feedback")
  const [done, setDone] = useState(given)
  const [pending, start] = useTransition()
  const [sent, setSent] = useState<Verdict>()
  if (done)
    return (
      <span className="block pt-2 text-sm text-muted-foreground">
        {t(done === "useful" ? "thanks" : "noted")}
      </span>
    )
  const send = (verdict: Verdict) => {
    setSent(verdict)
    start(async () => {
      await onFeedback(id, verdict)
      setDone(verdict)
    })
  }
  return (
    <span className="flex flex-wrap gap-2 pt-2">
      <PendingButton
        size="sm"
        variant="outline"
        loading={pending && sent === "useful"}
        disabled={pending && sent !== "useful"}
        onClick={() => send("useful")}
      >
        {t("useful")}
      </PendingButton>
      <PendingButton
        size="sm"
        variant="ghost"
        loading={pending && sent === "not_anomaly"}
        disabled={pending && sent !== "not_anomaly"}
        onClick={() => send("not_anomaly")}
      >
        {t("notAnomaly")}
      </PendingButton>
    </span>
  )
}
