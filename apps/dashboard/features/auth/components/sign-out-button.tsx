"use client"

import { useTransition } from "react"
import { useTranslations } from "next-intl"

import { IntentButton } from "@/components/shared/intent-button"

/** Sign out: a quiet row in the account menu, filled on the account page; the action redirects to sign-in when done. */
export function SignOutButton({
  action,
  variant = "ghost",
}: {
  action: () => Promise<void>
  variant?: "ghost" | "secondary"
}) {
  const [pending, startTransition] = useTransition()
  const t = useTranslations("auth")
  return (
    <IntentButton
      intent="signOut"
      variant={variant}
      className="w-full"
      loading={pending}
      statusLabels={{ idle: t("signOut"), pending: t("signingOut") }}
      onClick={() => startTransition(() => action())}
    >
      {t("signOut")}
    </IntentButton>
  )
}
