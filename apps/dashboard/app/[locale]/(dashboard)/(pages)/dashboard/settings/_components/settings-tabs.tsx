"use client"

import { useTranslations } from "next-intl"

import { cn } from "@workspace/ui/lib/utils"

import { FOCUS } from "@/components/shared/nav-links"
import {
  ACCOUNT_SETTINGS_PATH,
  NOTIFICATIONS_PATH,
  PRIVACY_PATH,
  SETTINGS_PATH,
} from "@/config/routes"
import { Link, usePathname } from "@/i18n/navigation"

const TABS = [
  ["home", SETTINGS_PATH],
  ["account", ACCOUNT_SETTINGS_PATH],
  ["notifications", NOTIFICATIONS_PATH],
  ["privacy", PRIVACY_PATH],
] as const

/** The settings area's pages, as real links: each has its own address. */
export function SettingsTabs() {
  const t = useTranslations("layout.settings")
  const pathname = usePathname()
  return (
    <nav aria-label={t("title")}>
      <ul className="flex flex-wrap gap-2">
        {TABS.map(([key, href]) => (
          <li key={key}>
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={cn(
                "inline-flex h-9 items-center rounded-full px-3 text-sm font-medium whitespace-nowrap ring-1 ring-border transition-colors duration-150 ring-inset hover:bg-accent aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground aria-[current=page]:ring-0",
                FOCUS
              )}
            >
              {t(`tabs.${key}`)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
