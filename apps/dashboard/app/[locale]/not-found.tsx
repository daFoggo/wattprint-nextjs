import { useTranslations } from "next-intl"

import { actionIcons } from "@workspace/ui-patterns/action-icons"
import { linkButton } from "@workspace/ui-patterns/link-button"

import { StatusPage } from "@/components/shared/status-page"
import { useLandingHref } from "@/lib/use-landing-href"

export default function NotFound() {
  const t = useTranslations("common")
  const landing = useLandingHref()
  return (
    <StatusPage
      title={t("notFound.title")}
      description={t("notFound.description")}
    >
      <a href={landing()} className={linkButton()}>
        <actionIcons.back aria-hidden className="size-4" />
        {t("backToHome")}
      </a>
    </StatusPage>
  )
}
