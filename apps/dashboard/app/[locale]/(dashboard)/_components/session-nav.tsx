import { actionIcons } from "@workspace/ui-patterns/action-icons"
import { getTranslations } from "next-intl/server"
import { hasPermission } from "@workspace/auth/permissions"
import { linkButton } from "@workspace/ui-patterns/link-button"
import { SignOutButton } from "@/features/auth/components/sign-out-button"

import { ScopedNav } from "@/components/layout/sidebar/scoped-nav"
import { UserMenu } from "@/components/layout/sidebar/user-menu"
import { NAV_SCOPES, filterNav } from "@/config/navigation"
import { ACCOUNT_SETTINGS_PATH } from "@/config/routes"
import { Link } from "@/i18n/navigation"
import { signOutAction } from "@/features/auth/actions"
import { getSession } from "@/lib/dal"

/** Hides links (and whole sections) the role cannot open, in every scope; pages still enforce access. */
export async function SessionNav() {
  const session = await getSession()
  if (!session) return null
  const scopes = filterNav(NAV_SCOPES, (permission) =>
    hasPermission(session.role, permission)
  )
  return <ScopedNav scopes={scopes} />
}

export async function SessionAccount() {
  const session = await getSession()
  if (!session) return null
  const t = await getTranslations("layout")
  return (
    <UserMenu
      name={session.name ?? session.email ?? t("account")}
      email={session.email}
      role={session.role}
    >
      <Link
        href={ACCOUNT_SETTINGS_PATH}
        className={linkButton({
          variant: "outline",
          size: "md",
          className: "w-full",
        })}
      >
        <actionIcons.settings aria-hidden className="size-3.5" />
        {t("manageAccount")}
      </Link>
      <SignOutButton action={signOutAction} />
    </UserMenu>
  )
}
