import type { Metadata } from "next"
import { Suspense } from "react"
import {
  IconDeviceDesktop,
  IconKey,
  IconLanguage,
  IconShieldLock,
  IconSunMoon,
} from "@tabler/icons-react"
import { getTranslations } from "next-intl/server"

import { Alert } from "@workspace/ui/components/hairline/alert"
import { Avatar } from "@workspace/ui/components/hairline/avatar"
import { actionIcons } from "@/components/shared/action-icons"
import { IntentButton } from "@/components/shared/intent-button"
import { linkButton } from "@workspace/ui-patterns/link-button"
import { ThemeToggle } from "@workspace/ui-patterns/theme-toggle"

import { LocaleSwitch } from "@/components/shared/locale-switch"
import { SettingRow } from "@/components/shared/setting-row"
import { Tile } from "@/components/shared/tile"
import { TileSkeleton } from "@/components/shared/tile-skeleton"
import { isActionStatus, isGuest } from "@/features/auth/account"
import {
  accountAction,
  deleteAccountAction,
  signOutAction,
} from "@/features/auth/actions"
import { SignOutButton } from "@/features/auth/components/sign-out-button"
import { getAuthProvider } from "@/lib/auth"
import { requirePermission } from "@/lib/dal"

import { DeleteAccountRow } from "./delete-account-row"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("layout.settings")
  return { title: t("tabs.account") }
}

/** Who I am, how I sign in, how the app looks, leaving. Passwords and two-factor live at Keycloak. */
async function Account({
  searchParams,
}: {
  searchParams: Promise<{ action?: string | string[] }>
}) {
  const [session, { action }, t, tCommon, tLayout, auth] = await Promise.all([
    requirePermission("account:view"),
    searchParams,
    getTranslations("auth.account"),
    getTranslations("common"),
    getTranslations("layout"),
    getAuthProvider(),
  ])
  const name = session.name ?? session.email ?? tLayout("account")
  const guest = isGuest(session.email ?? undefined)
  const change = (
    which: "profile" | "password" | "twoFactor",
    label: string
  ) => (
    <form action={accountAction.bind(null, which)}>
      <IntentButton intent="external" type="submit" variant="outline">
        {label}
      </IntentButton>
    </form>
  )
  return (
    <div className="flex flex-col gap-4">
      {isActionStatus(action) ? (
        <Alert
          tone={
            action === "success"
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
        <Avatar name={name} size="lg" />
        <div className="flex min-w-48 flex-1 flex-col">
          <h2 className="truncate text-lg font-medium">{name}</h2>
          <p className="truncate text-sm text-muted-foreground">
            {guest ? t("profile.guest") : session.email}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {guest ? null : change("profile", t("profile.edit"))}
          <div>
            <SignOutButton action={signOutAction} variant="secondary" />
          </div>
        </div>
      </section>

      {guest ? null : (
        <Tile side title={t("security.title")} description={t("security.hint")}>
          <ul className="flex flex-col divide-y">
            <SettingRow
              icon={IconKey}
              title={t("password.title")}
              hint={t("password.hint")}
            >
              {change("password", t("password.open"))}
            </SettingRow>
            <SettingRow
              icon={IconShieldLock}
              title={t("twoFactor.title")}
              hint={t("twoFactor.hint")}
            >
              {change("twoFactor", t("twoFactor.open"))}
            </SettingRow>
            <SettingRow
              icon={IconDeviceDesktop}
              title={t("sessions.title")}
              hint={t("sessions.hint")}
            >
              <a
                href={auth.accountConsoleUrl()}
                target="_blank"
                rel="noreferrer"
                className={linkButton({ variant: "outline", size: "md" })}
              >
                <actionIcons.external aria-hidden className="size-3.5" />
                {t("sessions.open")}
              </a>
            </SettingRow>
          </ul>
        </Tile>
      )}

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

      <Tile side title={t("danger.title")} className="border-destructive/40">
        <DeleteAccountRow action={deleteAccountAction} />
      </Tile>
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
