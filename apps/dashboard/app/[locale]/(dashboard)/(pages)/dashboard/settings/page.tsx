import type { Metadata } from "next"
import { Suspense } from "react"
import { getTranslations } from "next-intl/server"

import { TileSkeleton } from "@/components/shared/tile-skeleton"
import {
  acceptInviteAction,
  saveHomeSettingsAction,
} from "@/features/home/actions"
import { HomeSettingsForm } from "@/features/home/components/home-settings"
import { JoinHome } from "@/features/home/components/join-home"
import { getHome, getProvinces } from "@/features/home/queries"
import { Members } from "@/features/privacy/components/members"
import { getHousehold } from "@/features/privacy/queries"

import { NoHome } from "../../../_components/no-home"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("layout.settings")
  return { title: t("tabs.home") }
}

/** The home and the people in it; without a home, the ways into one. */
async function HomeTab() {
  // The session first: the prerender stops there, so the cached provinces never fetch at build (no backend in CI).
  const home = await getHome()
  if (!home) return <NoHome />
  const [provinces, { role, members }] = await Promise.all([
    getProvinces(),
    getHousehold(),
  ])
  return (
    <div className="flex flex-col gap-4">
      <HomeSettingsForm
        home={home}
        provinces={provinces}
        action={saveHomeSettingsAction}
      />
      <Members members={members} role={role}>
        {role === "viewer" ? <JoinHome action={acceptInviteAction} /> : null}
      </Members>
    </div>
  )
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<TileSkeleton height={600} />}>
      <HomeTab />
    </Suspense>
  )
}
