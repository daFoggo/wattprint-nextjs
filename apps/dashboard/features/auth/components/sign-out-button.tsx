"use client"

import { useTransition } from "react"
import { useTranslations } from "next-intl"

import { IntentButton } from "@workspace/ui-patterns/intent-button"

/** Sign out row of the account menu; the action redirects to sign-in when done. */
export function SignOutButton({ action }: { action: () => Promise<void> }) {
  const [pending, startTransition] = useTransition()
  const t = useTranslations("auth")
  return (
    <IntentButton
      intent="signOut"
      variant="ghost"
      className="w-full"
      loading={pending}
      statusLabels={{ idle: t("signOut"), pending: t("signingOut") }}
      onClick={() => startTransition(() => action())}
    >
      {t("signOut")}
    </IntentButton>
  )
}
