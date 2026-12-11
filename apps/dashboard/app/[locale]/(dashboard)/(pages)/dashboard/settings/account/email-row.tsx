"use client"

import { unstable_rethrow } from "next/navigation"
import { useState } from "react"
import { IconMail } from "@tabler/icons-react"
import { useTranslations } from "next-intl"

import { Alert } from "@workspace/ui/components/hairline/alert"
import { Button } from "@workspace/ui/components/hairline/button"
import { CodeInput } from "@workspace/ui/components/hairline/code-input"
import { Dialog } from "@workspace/ui/components/hairline/dialog"
import { Input } from "@workspace/ui/components/hairline/input"
import {
  StatusButton,
  type ActionStatus,
} from "@workspace/ui/components/hairline/status-button"
import { toast } from "@workspace/ui/components/hairline/toast-stack"

import { SettingRow } from "@/components/shared/setting-row"
import {
  confirmEmailChangeAction,
  requestEmailChangeAction,
} from "@/features/auth/account-actions"
import { StepUpDialog } from "@/features/auth/components/step-up-dialog"

import { SessionsWarning } from "./sessions-warning"

const CODE_GROUPS = [3, 3]

export function EmailRow({ email, totp }: { email: string; totp: boolean }) {
  const t = useTranslations("auth.account.email")
  const tErrors = useTranslations("auth.account.errors")
  const [open, setOpen] = useState(false)
  const [stepUpOpen, setStepUpOpen] = useState(false)
  const [step, setStep] = useState<"address" | "code">("address")
  const [newEmail, setNewEmail] = useState("")
  const [savedStepUp, setSavedStepUp] = useState<string | null>(null)
  const [status, setStatus] = useState<ActionStatus>("idle")
  const [error, setError] = useState<string | null>(null)
  const [sessionsWarning, setSessionsWarning] = useState<string | null>(null)

  const reset = () => {
    setStep("address")
    setNewEmail("")
    setSavedStepUp(null)
    setStatus("idle")
    setError(null)
  }

  const closeAll = () => {
    setOpen(false)
    setStepUpOpen(false)
    reset()
  }

  const requestCode = async (stepUpToken: string | null) => {
    setError(null)
    try {
      const result = await requestEmailChangeAction(newEmail.trim(), stepUpToken)
      if (result.ok) {
        setSavedStepUp(null)
        return "sent"
      }
      if ("stepUp" in result && result.stepUp) {
        setSavedStepUp(null)
        setStepUpOpen(true)
        return "stepUp"
      }
      setError(result.error)
    } catch (failure) {
      unstable_rethrow(failure)
      setError(tErrors("unavailable"))
    }
    return "failed"
  }

  const submitAddress = async (stepUpToken: string | null) => {
    if (!newEmail.trim()) {
      setError(t("invalid"))
      return
    }
    setStatus("pending")
    const result = await requestCode(stepUpToken)
    if (result === "sent") {
      setStatus("success")
      setStep("code")
    } else {
      setStatus(result === "failed" ? "error" : "idle")
    }
  }

  const handleResend = async () => {
    if ((await requestCode(savedStepUp)) !== "sent")
      throw new Error("Email code was not sent")
  }

  const handleConfirm = async (code: string) => {
    setError(null)
    try {
      const result = await confirmEmailChangeAction(code)
      if (!result.ok) {
        setError(result.error)
        return false
      }
      const success = t("saved")
      setSessionsWarning(result.sessionsRevoked ? null : success)
      if (result.sessionsRevoked) toast.success(success)
      closeAll()
      return true
    } catch (failure) {
      unstable_rethrow(failure)
      setError(tErrors("unavailable"))
      return false
    }
  }

  return (
    <>
      <SettingRow icon={IconMail} title={t("title")} hint={email}>
        <Button
          variant="outline"
          onClick={() => {
            reset()
            setOpen(true)
          }}
        >
          {t("open")}
        </Button>
        {sessionsWarning ? <SessionsWarning title={sessionsWarning} /> : null}
      </SettingRow>

      <Dialog
        open={open && !stepUpOpen}
        onOpenChange={(next) => {
          if (!next) closeAll()
        }}
        size="sm"
        title={t("dialogTitle")}
        description={
          step === "address"
            ? t("dialogHint")
            : t("codeHint", { email: newEmail.trim() })
        }
      >
        {step === "address" ? (
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              void submitAddress(savedStepUp)
            }}
          >
            <Input
              type="email"
              autoComplete="email"
              autoFocus
              label={t("newLabel")}
              placeholder={t("placeholder")}
              value={newEmail}
              onValueChange={(value) => {
                setNewEmail(value)
                if (error) setError(null)
                if (status === "error") setStatus("idle")
              }}
              error={error ?? undefined}
            />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="ghost" onClick={closeAll}>
                {t("cancel")}
              </Button>
              <StatusButton
                type="submit"
                status={status}
                labels={{
                  idle: t("sendCode"),
                  pending: t("sending"),
                  success: t("sent"),
                  error: t("retry"),
                }}
              />
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-4">
            <CodeInput
              length={6}
              groups={CODE_GROUPS}
              autoFocus
              label={t("codeLabel")}
              onComplete={handleConfirm}
              onResend={handleResend}
            />
            {error ? <Alert tone="danger" title={error} /> : null}
            <div className="flex justify-end">
              <Button type="button" variant="ghost" onClick={closeAll}>
                {t("cancel")}
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <StepUpDialog
        purpose="email"
        totp={totp}
        open={stepUpOpen}
        onClose={() => setStepUpOpen(false)}
        onVerified={(token) => {
          setStepUpOpen(false)
          setSavedStepUp(token)
          void submitAddress(token)
        }}
      />
    </>
  )
}
