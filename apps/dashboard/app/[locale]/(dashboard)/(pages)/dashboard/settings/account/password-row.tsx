"use client"

import { unstable_rethrow } from "next/navigation"
import { useState } from "react"
import { IconKey } from "@tabler/icons-react"
import { useTranslations } from "next-intl"

import { Button } from "@workspace/ui/components/hairline/button"
import { Dialog } from "@workspace/ui/components/hairline/dialog"
import { PasswordInput } from "@workspace/ui/components/hairline/password-input"
import {
  StatusButton,
  type ActionStatus,
} from "@workspace/ui/components/hairline/status-button"
import { toast } from "@workspace/ui/components/hairline/toast-stack"

import { SettingRow } from "@/components/shared/setting-row"
import { changePasswordAction } from "@/features/auth/account-actions"
import { StepUpDialog } from "@/features/auth/components/step-up-dialog"

import { SessionsWarning } from "./sessions-warning"

export function PasswordRow({
  hasPassword,
  totp,
}: {
  hasPassword: boolean
  totp: boolean
}) {
  const t = useTranslations("auth.account.password")
  const tErrors = useTranslations("auth.account.errors")
  const [open, setOpen] = useState(false)
  const [stepUpOpen, setStepUpOpen] = useState(false)
  const [password, setPassword] = useState("")
  const [savedStepUp, setSavedStepUp] = useState<string | null>(null)
  const [status, setStatus] = useState<ActionStatus>("idle")
  const [error, setError] = useState<string | null>(null)
  const [sessionsWarning, setSessionsWarning] = useState<string | null>(null)

  const reset = () => {
    setPassword("")
    setSavedStepUp(null)
    setStatus("idle")
    setError(null)
  }

  const closeAll = () => {
    setOpen(false)
    setStepUpOpen(false)
    reset()
  }

  const submitPassword = async (stepUpToken: string | null) => {
    if (!password) {
      setError(t("invalid"))
      return
    }
    setError(null)
    setStatus("pending")
    try {
      const result = await changePasswordAction(password, stepUpToken)
      if (!result.ok) {
        setStatus("idle")
        if ("stepUp" in result && result.stepUp) {
          setSavedStepUp(null)
          setStepUpOpen(true)
          return
        }
        setError(result.error)
        setStatus("error")
        return
      }
      const success = t(hasPassword ? "saved" : "created")
      setSessionsWarning(result.sessionsRevoked ? null : success)
      if (result.sessionsRevoked) toast.success(success)
      closeAll()
    } catch (failure) {
      unstable_rethrow(failure)
      setError(tErrors("unavailable"))
      setStatus("error")
    }
  }

  const actionLabel = t(hasPassword ? "change" : "set")

  return (
    <>
      <SettingRow
        icon={IconKey}
        title={t("title")}
        hint={t(hasPassword ? "hint" : "setHint")}
      >
        <Button
          variant="outline"
          onClick={() => {
            reset()
            setOpen(true)
          }}
        >
          {actionLabel}
        </Button>
        {sessionsWarning ? <SessionsWarning title={sessionsWarning} /> : null}
      </SettingRow>

      <Dialog
        open={open && !stepUpOpen}
        onOpenChange={(next) => {
          if (!next) closeAll()
        }}
        // md: room for the strength label as it morphs (at sm a scrollbar flashed on "Trung bình").
        size="md"
        title={actionLabel}
        description={t("dialogHint")}
      >
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            void submitPassword(savedStepUp)
          }}
        >
          <PasswordInput
            strength
            autoComplete="new-password"
            autoFocus
            label={t("newLabel")}
            value={password}
            onValueChange={(value) => {
              setPassword(value)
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
                idle: t("save"),
                pending: t("saving"),
                success: t("save"),
                error: t("retry"),
              }}
            />
          </div>
        </form>
      </Dialog>

      <StepUpDialog
        purpose="password"
        totp={totp}
        open={stepUpOpen}
        onClose={() => setStepUpOpen(false)}
        onVerified={(token) => {
          setStepUpOpen(false)
          setSavedStepUp(token)
          void submitPassword(token)
        }}
      />
    </>
  )
}
