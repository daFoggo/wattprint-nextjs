import { getTranslations } from "next-intl/server"

import { linkButton } from "@workspace/ui-patterns/link-button"

import { Tile } from "@/components/shared/tile"
import { MEMBERS_PATH } from "@/config/routes"
import { Link } from "@/i18n/navigation"

/** The owner's way to the members page: the household is managed there, not in the settings tab. */
export async function ManageMembers() {
  const t = await getTranslations("privacy.members")
  return (
    <Tile side title={t("title")} description={t("description")}>
      <div>
        <Link href={MEMBERS_PATH} className={linkButton({ size: "md" })}>
          {t("manage")}
        </Link>
      </div>
    </Tile>
  )
}
