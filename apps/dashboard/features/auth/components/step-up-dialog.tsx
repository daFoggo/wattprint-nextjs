"use client"

import { unstable_rethrow } from "next/navigation"
import { useState } from "react"
import { useTranslations } from "next-intl"

import { Alert } from "@workspace/ui/components/hairline/alert"
import { Button } from "@workspace/ui/components/hairline/button"
import { CodeInput } from "@workspace/ui/components/hairline/code-input"
import { Dialog } from "@workspace/ui/components/hairline/dialog"
import {
  StatusButton,
  type ActionStatus,
} from "@workspace/ui/components/hairline/status-button"

import { PendingButton } from "@/components/shared/pending-button"

import {
  reauthAction,
  sendStepUpAction,
  verifyStepUpAction,
} from "../account-actions"
import type { StepUpPurpose } from "../schemas"

const CODE_GROUPS = [3, 3]

function StepUpBody({
  purpose,
  totp,
  onClose,
  onVerified,
}: {
  purpose: StepUpPurpose
  totp: boolean
  onClose: () => void
  onVerified: (token: string | null) => void
}) {
  const t = useTranslations("auth.account.stepUp")
  const tErrors = useTranslations("auth.account.errors")
  const [sent, setSent] = useState(false)
  const [sendStatus, setSendStatus] = useState<ActionStatus>("idle")
  const [error, setError] = useState<string | null>(null)

  const handleReauth = async () => {
    setError(null)
    try {
      await reauthAction()
    } catch (failure) {
      unstable_rethrow(failure)
      setError(tErrors("unavailable"))
    }
  }

  const handleSend = async () => {
    setError(null)
    setSendStatus("pending")
    try {
      const result = await sendStepUpAction(purpose)
      if (!result.ok) {
        setError(result.error)
        setSendStatus("error")
        return
      }
      setSendStatus("success")
      setSent(true)
    } catch (failure) {
      unstable_rethrow(failure)
      setError(tErrors("unavailable"))
      setSendStatus("error")
    }
  }

  const handleResend = async () => {
    setError(null)
    let result: Awaited<ReturnType<typeof sendStepUpAction>>
    try {
      result = await sendStepUpAction(purpose)
    } catch (failure) {
      unstable_rethrow(failure)
      setError(tErrors("unavailable"))
      throw failure
    }
    if (!result.ok) {
      setError(result.error)
      throw new Error(result.error)
    }
  }

  const handleComplete = async (code: string) => {
    setError(null)
    try {
      const result = await verifyStepUpAction(purpose, code)
      if (!result.ok) {
        setError(result.error)
        return false
      }
      onVerified(result.token)
      return true
    } catch (failure) {
      unstable_rethrow(failure)
      setError(tErrors("unavailable"))
      return false
    }
  }

  if (totp) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">{t("reauthHint")}</p>
        {error ? <Alert tone="danger" title={error} /> : null}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onClose}>
            {t("cancel")}
          </Button>
          <form action={handleReauth}>
            <PendingButton type="submit" className="w-full sm:w-auto">
              {t("reauth")}
            </PendingButton>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {!sent ? (
        <>
          <p className="text-sm text-muted-foreground">{t("codeHint")}</p>
          {error ? <Alert tone="danger" title={error} /> : null}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={onClose}>
              {t("cancel")}
            </Button>
            <StatusButton
              type="button"
              status={sendStatus}
              labels={{
                idle: t("send"),
                pending: t("sending"),
                success: t("sent"),
                error: t("retry"),
              }}
              onClick={handleSend}
            />
          </div>
        </>
      ) : (
        <>
          <CodeInput
            length={6}
            groups={CODE_GROUPS}
            autoFocus
            label={t("codeLabel")}
            onComplete={handleComplete}
            onResend={handleResend}
          />
          {error ? <Alert tone="danger" title={error} /> : null}
          <div className="flex justify-end">
            <Button variant="ghost" onClick={onClose}>
              {t("cancel")}
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

export function StepUpDialog({
  purpose,
  totp,
  open,
  onClose,
  onVerified,
}: {
  purpose: StepUpPurpose
  totp: boolean
  open: boolean
  onClose: () => void
  onVerified: (token: string | null) => void
}) {
  const t = useTranslations("auth.account.stepUp")
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
      size="sm"
      title={t("title")}
      description={t("description")}
    >
      {open ? (
        <StepUpBody
          purpose={purpose}
          totp={totp}
          onClose={onClose}
          onVerified={onVerified}
        />
      ) : null}
    </Dialog>
  )
}
