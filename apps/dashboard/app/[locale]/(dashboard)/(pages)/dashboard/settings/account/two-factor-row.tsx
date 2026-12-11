"use client"

import { unstable_rethrow } from "next/navigation"
import { useState } from "react"
import { IconShieldLock } from "@tabler/icons-react"
import { useTranslations } from "next-intl"

import { Button } from "@workspace/ui/components/hairline/button"
import { toast } from "@workspace/ui/components/hairline/toast-stack"

import { IntentButton } from "@/components/shared/intent-button"
import { SettingRow } from "@/components/shared/setting-row"
import { disableTotpAction } from "@/features/auth/account-actions"
import { accountAction } from "@/features/auth/actions"
import { StepUpDialog } from "@/features/auth/components/step-up-dialog"

export function TwoFactorRow({ enabled }: { enabled: boolean }) {
  const t = useTranslations("auth.account.twoFactor")
  const tErrors = useTranslations("auth.account.errors")
  const [pending, setPending] = useState(false)
  const [stepUpOpen, setStepUpOpen] = useState(false)

  const handleDisable = async (stepUpToken: string | null) => {
    setPending(true)
    try {
      const result = await disableTotpAction(stepUpToken)
      if (!result.ok) {
        if ("stepUp" in result && result.stepUp) {
          setStepUpOpen(true)
          return
        }
        toast.error(result.error)
        return
      }
      toast.success(t("disabled"))
    } catch (failure) {
      unstable_rethrow(failure)
      toast.error(tErrors("unavailable"))
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <SettingRow
        icon={IconShieldLock}
        title={t("title")}
        hint={t(enabled ? "enabledHint" : "hint")}
      >
        {enabled ? (
          <Button
            variant="outline"
            loading={pending}
            onClick={() => void handleDisable(null)}
          >
            {t("disable")}
          </Button>
        ) : (
          <form action={accountAction.bind(null, "twoFactor")}>
            <IntentButton intent="external" type="submit" variant="outline">
              {t("open")}
            </IntentButton>
          </form>
        )}
      </SettingRow>

      <StepUpDialog
        purpose="totp_off"
        totp
        open={stepUpOpen}
        onClose={() => setStepUpOpen(false)}
        onVerified={(token) => {
          setStepUpOpen(false)
          void handleDisable(token)
        }}
      />
    </>
  )
}
