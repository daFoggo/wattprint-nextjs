"use client"

import { useEffect } from "react"
import { useTranslations } from "next-intl"
import { actionIcons } from "@workspace/ui-patterns/action-icons"
import { IntentButton } from "@workspace/ui-patterns/intent-button"
import { linkButton } from "@workspace/ui-patterns/link-button"

import { StatusPage } from "@/components/shared/status-page"
import { useLandingHref } from "@/lib/use-landing-href"

export default function AuthError({
  error,
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  const t = useTranslations("common")
  const landing = useLandingHref()
  const tAuth = useTranslations("auth")
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <StatusPage
      as="div"
      title={t("error.title")}
      description={tAuth("error.description")}
      className="lg:col-span-12"
    >
      <IntentButton intent="retry" size="lg" onClick={() => retry()}>
        {t("tryAgain")}
      </IntentButton>
      <a href={landing()} className={linkButton({ variant: "outline" })}>
        <actionIcons.back aria-hidden className="size-4" />
        {t("backToHome")}
      </a>
    </StatusPage>
  )
}
