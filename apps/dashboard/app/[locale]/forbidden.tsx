import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

import { actionIcons } from "@workspace/ui-patterns/action-icons"
import { linkButton } from "@workspace/ui-patterns/link-button"

import { StatusPage } from "@/components/shared/status-page"
import { DASHBOARD_PATH } from "@/config/routes"

/**
 * Rendered by `forbidden()` (403), e.g. from `requirePermission` in lib/dal.ts. It renders inside
 * the layouts of the route that threw, so it carries no page frame.
 */
export default function Forbidden() {
  const t = useTranslations("common.forbidden")
  return (
    <StatusPage
      as="div"
      eyebrow={t("eyebrow")}
      title={t("title")}
      description={t("description")}
      className="py-20"
    >
      <Link
        href={DASHBOARD_PATH}
        className={linkButton({ className: "group" })}
      >
        <actionIcons.back
          aria-hidden
          className="size-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover:-translate-x-1"
        />
        {t("back")}
      </Link>
    </StatusPage>
  )
}
