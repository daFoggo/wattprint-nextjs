"use client"

import { useEffect } from "react"
import { useTranslations } from "next-intl"
import { actionIcons } from "@workspace/ui-patterns/action-icons"
import { IntentButton } from "@workspace/ui-patterns/intent-button"
import { linkButton } from "@workspace/ui-patterns/link-button"

import { StatusPage } from "@/components/shared/status-page"
import { useLandingHref } from "@/lib/use-landing-href"

/** Unexpected errors only; expected failures are returned by Server Actions as values. */
export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  const t = useTranslations("common")
  const landing = useLandingHref()
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <StatusPage
      title={t("error.title")}
      description={t("error.description")}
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
