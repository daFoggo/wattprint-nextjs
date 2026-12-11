"use client"

import { unstable_rethrow } from "next/navigation"
import { useState } from "react"
import { useTranslations } from "next-intl"

import { Alert } from "@workspace/ui/components/hairline/alert"
import { Input } from "@workspace/ui/components/hairline/input"
import {
  StatusButton,
  type ActionStatus,
} from "@workspace/ui/components/hairline/status-button"

import { SIGN_IN_PATH } from "@/config/routes"
import { Link } from "@/i18n/navigation"
import type { ActionFailure } from "@/lib/action-result"

export function ForgotPasswordForm({
  action,
}: {
  action: (email: string) => Promise<{ ok: true } | ActionFailure>
}) {
  const t = useTranslations("auth.forgotPassword")
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<ActionStatus>("idle")
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!email.trim()) {
      setError(t("invalid"))
      return
    }
    setError(null)
    setStatus("pending")
    try {
      const result = await action(email)
      if (!result.ok) {
        setError(result.error)
        setStatus("error")
        return
      }
      setStatus("success")
      setSent(true)
    } catch (failure) {
      unstable_rethrow(failure)
      setError(t("failed"))
      setStatus("error")
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {sent ? (
        <Alert tone="success" title={t("sentTitle")}>
          {t("sentBody")}
        </Alert>
      ) : (
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <Input
            type="email"
            autoComplete="email"
            autoFocus
            label={t("emailLabel")}
            placeholder={t("placeholder")}
            value={email}
            onValueChange={(value) => {
              setEmail(value)
              if (error) setError(null)
              if (status === "error") setStatus("idle")
            }}
            error={error ?? undefined}
          />
          <StatusButton
            type="submit"
            status={status}
            className="w-full"
            labels={{
              idle: t("submit"),
              pending: t("submitting"),
              success: t("sentButton"),
              error: t("retry"),
            }}
          />
        </form>
      )}
      <div className="text-center">
        <Link
          href={SIGN_IN_PATH}
          className="text-sm text-muted-foreground underline underline-offset-4 transition-colors duration-150 hover:text-foreground"
        >
          {t("backToSignIn")}
        </Link>
      </div>
    </div>
  )
}
