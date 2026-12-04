import type { Metadata } from "next"
import { Suspense } from "react"
import { getTranslations } from "next-intl/server"

import { TileSkeleton } from "@/components/shared/tile-skeleton"
import { saveHomeSettingsAction } from "@/features/home/actions"
import { getPreferences } from "@/features/home/queries"
import { getConsents } from "@/features/privacy/queries"

import { NotificationSettings } from "./notification-settings"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("layout.settings")
  return { title: t("tabs.notifications") }
}

async function Notifications() {
  const [preferences, consents] = await Promise.all([
    getPreferences(),
    getConsents(),
  ])
  return (
    <NotificationSettings
      email={!!consents.find((c) => c.purpose === "email")?.granted}
      preferences={preferences}
      save={saveHomeSettingsAction}
    />
  )
}

export default function NotificationsPage() {
  return (
    <Suspense fallback={<TileSkeleton height={400} />}>
      <Notifications />
    </Suspense>
  )
}
