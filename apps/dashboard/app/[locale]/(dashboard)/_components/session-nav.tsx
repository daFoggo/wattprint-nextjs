import { actionIcons } from "@/components/shared/action-icons"
import { Suspense } from "react"
import { IconInbox } from "@tabler/icons-react"
import { getTranslations } from "next-intl/server"
import { can } from "@workspace/auth/permissions"
import { linkButton } from "@workspace/ui-patterns/link-button"
import { SignOutButton } from "@/features/auth/components/sign-out-button"

import { ScopedNav } from "@/components/layout/sidebar/scoped-nav"
import { UserMenu } from "@/components/layout/sidebar/user-menu"
import {
  NAV_SCOPES,
  filterNav,
  withBadges,
  type NavScope,
} from "@/config/navigation"
import { ACCOUNT_SETTINGS_PATH, INBOX_PATH } from "@/config/routes"
import { Link } from "@/i18n/navigation"
import { signOutAction } from "@/features/auth/actions"
import { getUnreadCount } from "@/features/notifications/queries"
import { getSession } from "@/lib/dal"

/**
 * Hides links (and whole sections) the account cannot open, in every scope; pages still enforce access.
 * The menu shows at once; the inbox link's unread count streams in after it, so a slow notification service never
 * holds the menu back. Reads re-render the count (their actions call `refresh()`).
 */
export async function SessionNav() {
  const session = await getSession()
  if (!session) return null
  const scopes = filterNav(NAV_SCOPES, (permission) => can(null, permission))
  return (
    <Suspense fallback={<ScopedNav scopes={scopes} />}>
      <BadgedNav scopes={scopes} />
    </Suspense>
  )
}

async function BadgedNav({ scopes }: { scopes: NavScope[] }) {
  const unread = await getUnreadCount()
  return (
    <ScopedNav
      scopes={withBadges(
        scopes,
        unread ? { [INBOX_PATH]: String(unread) } : {}
      )}
    />
  )
}

async function InboxCount() {
  const unread = await getUnreadCount()
  return unread ? (
    <span className="ml-auto text-xs text-muted-foreground tabular-nums">
      {unread}
    </span>
  ) : null
}

const MENU_ROW = linkButton({
  variant: "ghost",
  size: "md",
  className: "w-full justify-start",
})

export async function SessionAccount() {
  const session = await getSession()
  if (!session) return null
  const [t, tInbox] = await Promise.all([
    getTranslations("layout"),
    getTranslations("notifications"),
  ])
  return (
    <UserMenu
      name={session.name ?? session.email ?? t("account")}
      email={session.email}
      picture={session.picture}
    >
      {/* One quiet menu: places to go, then sign out under a rule. */}
      <nav
        aria-label={t("account")}
        className="-mx-2 flex flex-col gap-1 border-t pt-2"
      >
        <Link href={INBOX_PATH} className={MENU_ROW}>
          <IconInbox aria-hidden className="size-3.5" />
          {tInbox("inboxLink")}
          {/* The count streams in after the panel, as in the menu: a decoration, so no placeholder. */}
          <Suspense fallback={null}>
            <InboxCount />
          </Suspense>
        </Link>
        <Link href={ACCOUNT_SETTINGS_PATH} className={MENU_ROW}>
          <actionIcons.settings aria-hidden className="size-3.5" />
          {t("manageAccount")}
        </Link>
        <SignOutButton action={signOutAction} />
      </nav>
    </UserMenu>
  )
}
