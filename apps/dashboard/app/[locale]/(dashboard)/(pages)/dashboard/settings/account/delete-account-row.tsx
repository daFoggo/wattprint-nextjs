"use client"

import { unstable_rethrow } from "next/navigation"
import { useState } from "react"
import { useTranslations } from "next-intl"

import { Alert } from "@workspace/ui/components/hairline/alert"

import { MEMBERS_PATH } from "@/config/routes"
import { StepUpDialog } from "@/features/auth/components/step-up-dialog"
import { DeleteRow } from "@/features/privacy/components/delete-row"
import { Link } from "@/i18n/navigation"

/**
 * Deleting the account: what is lost first, then the confirmation. Requires a fresh identity check
 * (step-up dialog on 403 `step_up_required`). Success redirects to sign-in from the action.
 */
export function DeleteAccountRow({
  action,
  totp,
}: {
  action: (
    stepUp: string | null
  ) => Promise<{ error: string; household?: true; stepUp?: true } | void>
  totp: boolean
}) {
  const t = useTranslations("privacy.account")
  const tAuth = useTranslations("auth.deleteAccount")
  const [household, setHousehold] = useState(false)
  const [stepUpOpen, setStepUpOpen] = useState(false)
  const [stepUpToken, setStepUpToken] = useState<string | null>(null)
  const [retryError, setRetryError] = useState<string | null>(null)
  const [resetKey, setResetKey] = useState(0)
  const householdLink = household && (
    <Link href={MEMBERS_PATH} className="text-xs underline">
      {tAuth("manageHousehold")}
    </Link>
  )

  const runDelete = async (token: string | null) => {
    setHousehold(false)
    setRetryError(null)
    const result = await action(token)
    if (result?.stepUp) {
      setStepUpToken(null)
      setResetKey((k) => k + 1)
      setStepUpOpen(true)
      return undefined
    }
    if (result?.error) {
      setHousehold(!!result.household)
      return result.error
    }
  }

  return (
    <>
      <div className="flex flex-col gap-3">
        <DeleteRow
          key={resetKey}
          hint={t("hint")}
          open={t("open")}
          question={t("question")}
          loses={[t("loses"), t("home"), t("sent")]}
          onConfirm={() => runDelete(stepUpToken)}
        >
          {!retryError && householdLink}
        </DeleteRow>
        {retryError ? (
          <div className="flex flex-col gap-2">
            <Alert tone="warning" title={retryError} />
            {householdLink}
          </div>
        ) : null}
      </div>

      <StepUpDialog
        purpose="delete"
        totp={totp}
        open={stepUpOpen}
        onClose={() => setStepUpOpen(false)}
        onVerified={(token) => {
          setStepUpOpen(false)
          setStepUpToken(token)
          void (async () => {
            try {
              const err = await runDelete(token)
              if (err) setRetryError(err)
            } catch (failure) {
              unstable_rethrow(failure)
              setRetryError(tAuth("unavailable"))
            }
          })()
        }}
      />
    </>
  )
}
