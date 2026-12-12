import type { Metadata } from "next"
import { Suspense } from "react"
import { IconLanguage, IconSunMoon } from "@tabler/icons-react"
import { getTranslations } from "next-intl/server"

import { Alert } from "@workspace/ui/components/hairline/alert"
import { Avatar } from "@workspace/ui/components/hairline/avatar"
import { ThemeToggle } from "@workspace/ui-patterns/theme-toggle"

import { LocaleSwitch } from "@/components/shared/locale-switch"
import { SettingRow } from "@/components/shared/setting-row"
import { Tile } from "@/components/shared/tile"
import { TileSkeleton } from "@/components/shared/tile-skeleton"
import { isActionStatus, isGuest } from "@/features/auth/account"
import { deleteAccountAction, signOutAction } from "@/features/auth/actions"
import { SignOutButton } from "@/features/auth/components/sign-out-button"
import { getAccount, getSessions } from "@/features/auth/queries"
import { requirePermission } from "@/lib/dal"

import { DeleteAccountRow } from "./delete-account-row"
import { EmailRow } from "./email-row"
import { GoogleRow } from "./google-row"
import { NameRow } from "./name-row"
import { PasswordRow } from "./password-row"
import { SessionsRow } from "./sessions-row"
import { TwoFactorRow } from "./two-factor-row"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("layout.settings")
  return { title: t("tabs.account") }
}

/** Who I am, how I sign in, active sessions, how the app looks, leaving. */
async function Account({
  searchParams,
}: {
  searchParams: Promise<{ action?: string | string[] }>
}) {
  const [session, { action }, t, tCommon, tLayout] = await Promise.all([
    requirePermission("account:view"),
    searchParams,
    getTranslations("auth.account"),
    getTranslations("common"),
    getTranslations("layout"),
  ])
  const guest = isGuest(session.email ?? undefined)
  const [account, sessions] = guest
    ? [null, []]
    : await Promise.all([getAccount(), getSessions()])
  const name =
    account?.full_name ?? session.name ?? session.email ?? tLayout("account")
  const email = account?.email ?? session.email

  return (
    <div className="flex flex-col gap-4">
      {isActionStatus(action) ? (
        <Alert
          tone={
            action === "success" || action === "reauth"
              ? "success"
              : action === "error"
                ? "warning"
                : "info"
          }
          title={t(`status.${action}`)}
        />
      ) : null}

      {/* Who this account is: the tab's one large thing. */}
      <section
        aria-label={t("profile.title")}
        className="flex flex-wrap items-center gap-4 rounded-3xl border bg-background p-4 md:p-5"
      >
        <Avatar name={name} src={session.picture} size="lg" />
        <div className="flex min-w-48 flex-1 flex-col">
          {guest ? (
            <h2 className="truncate text-lg font-medium">{name}</h2>
          ) : (
            <NameRow name={name} />
          )}
          <p className="truncate text-sm text-muted-foreground">
            {guest ? t("profile.guest") : email}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div>
            <SignOutButton action={signOutAction} variant="secondary" />
          </div>
        </div>
      </section>

      {account ? (
        <Tile side title={t("security.title")} description={t("security.hint")}>
          <ul className="flex flex-col divide-y">
            <EmailRow email={account.email} totp={account.totp_enabled} />
            <PasswordRow
              hasPassword={account.has_password}
              totp={account.totp_enabled}
            />
            <TwoFactorRow enabled={account.totp_enabled} />
            <GoogleRow
              linked={account.google_linked}
              hasPassword={account.has_password}
              totp={account.totp_enabled}
            />
          </ul>
        </Tile>
      ) : null}

      {account ? (
        <div id="sessions" className="scroll-mt-24 max-sm:scroll-mt-18">
          <SessionsRow sessions={sessions} />
        </div>
      ) : null}

      <Tile side title={t("display.title")} description={t("display.hint")}>
        <ul className="flex flex-col divide-y">
          <SettingRow icon={IconSunMoon} title={tLayout("theme")}>
            <ThemeToggle variant="segmented" />
          </SettingRow>
          <SettingRow icon={IconLanguage} title={tCommon("language")}>
            <LocaleSwitch />
          </SettingRow>
        </ul>
      </Tile>

      {account ? (
        <Tile side title={t("danger.title")} className="border-destructive/40">
          <DeleteAccountRow
            action={deleteAccountAction}
            totp={account.totp_enabled}
          />
        </Tile>
      ) : null}
    </div>
  )
}

export default function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ action?: string | string[] }>
}) {
  return (
    <Suspense fallback={<TileSkeleton height={600} />}>
      <Account searchParams={searchParams} />
    </Suspense>
  )
}
