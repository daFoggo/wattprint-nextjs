"use client"

import { unstable_rethrow } from "next/navigation"
import { useState } from "react"
import { IconBrandGoogle } from "@tabler/icons-react"
import { useTranslations } from "next-intl"

import { Button } from "@workspace/ui/components/hairline/button"
import { toast } from "@workspace/ui/components/hairline/toast-stack"
import { Tooltip } from "@workspace/ui/components/hairline/tooltip"

import { IntentButton } from "@/components/shared/intent-button"
import { SettingRow } from "@/components/shared/setting-row"
import { unlinkGoogleAction } from "@/features/auth/account-actions"
import { accountAction } from "@/features/auth/actions"
import { StepUpDialog } from "@/features/auth/components/step-up-dialog"

export function GoogleRow({
  linked,
  hasPassword,
  totp,
}: {
  linked: boolean
  hasPassword: boolean
  totp: boolean
}) {
  const t = useTranslations("auth.account.google")
  const tErrors = useTranslations("auth.account.errors")
  const [pending, setPending] = useState(false)
  const [stepUpOpen, setStepUpOpen] = useState(false)

  const handleUnlink = async (stepUpToken: string | null) => {
    setPending(true)
    try {
      const result = await unlinkGoogleAction(stepUpToken)
      if (!result.ok) {
        if ("stepUp" in result && result.stepUp) {
          setStepUpOpen(true)
          return
        }
        toast.error(result.error)
        return
      }
      toast.success(t("unlinked"))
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
        icon={IconBrandGoogle}
        title={t("title")}
        hint={t(linked ? "linkedHint" : "hint")}
      >
        {!linked ? (
          <form action={accountAction.bind(null, "linkGoogle")}>
            <IntentButton intent="external" type="submit" variant="outline">
              {t("link")}
            </IntentButton>
          </form>
        ) : !hasPassword ? (
          <Tooltip content={t("needPassword")}>
            <span tabIndex={0} className="inline-flex">
              <Button variant="outline" disabled>
                {t("unlink")}
              </Button>
            </span>
          </Tooltip>
        ) : (
          <Button
            variant="outline"
            loading={pending}
            onClick={() => void handleUnlink(null)}
          >
            {t("unlink")}
          </Button>
        )}
      </SettingRow>

      <StepUpDialog
        purpose="unlink_google"
        totp={totp}
        open={stepUpOpen}
        onClose={() => setStepUpOpen(false)}
        onVerified={(token) => {
          setStepUpOpen(false)
          void handleUnlink(token)
        }}
      />
    </>
  )
}
