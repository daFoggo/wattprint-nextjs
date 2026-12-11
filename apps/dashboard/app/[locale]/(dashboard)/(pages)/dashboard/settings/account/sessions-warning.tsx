import { useTranslations } from "next-intl"

import { Alert } from "@workspace/ui/components/hairline/alert"
import { linkButton } from "@workspace/ui-patterns/link-button"

import { Link } from "@/i18n/navigation"

export function SessionsWarning({ title }: { title: string }) {
  const t = useTranslations("auth.account.sessions")
  return (
    <Alert
      tone="warning"
      title={title}
      action={
        <Link
          href="#sessions"
          className={linkButton({ variant: "outline", size: "md" })}
        >
          {t("view")}
        </Link>
      }
    >
      {t("revocationIncomplete")}
    </Alert>
  )
}
