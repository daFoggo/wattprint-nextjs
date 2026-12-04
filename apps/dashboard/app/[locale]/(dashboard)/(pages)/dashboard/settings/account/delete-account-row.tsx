"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"

import { SETTINGS_PATH } from "@/config/routes"
import { DeleteRow } from "@/features/privacy/components/delete-row"
import { Link } from "@/i18n/navigation"

/**
 * Deleting the account: what is lost first, then the confirmation. The only place it is done.
 * Success redirects to sign-in from the action.
 */
export function DeleteAccountRow({
  action,
}: {
  action: () => Promise<{ error: string; household?: true } | void>
}) {
  const t = useTranslations("privacy.account")
  const tAuth = useTranslations("auth.deleteAccount")
  const [household, setHousehold] = useState(false)
  return (
    <DeleteRow
      hint={t("hint")}
      open={t("open")}
      question={t("question")}
      loses={[t("loses"), t("home"), t("sent")]}
      onConfirm={async () => {
        setHousehold(false)
        const result = await action()
        if (result?.error) {
          setHousehold(!!result.household)
          return result.error
        }
      }}
    >
      {household ? (
        <Link href={SETTINGS_PATH} className="text-xs underline">
          {tAuth("manageHousehold")}
        </Link>
      ) : null}
    </DeleteRow>
  )
}
