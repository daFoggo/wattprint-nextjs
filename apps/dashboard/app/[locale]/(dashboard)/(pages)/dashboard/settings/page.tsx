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
import type { Home } from "@/features/home/schemas"
import { Members } from "@/features/privacy/components/members"
import { getMembers } from "@/features/privacy/queries"

import { ManageMembers } from "./_components/manage-members"
import { NoHome } from "../../../_components/no-home"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("layout.settings")
  return { title: t("tabs.home") }
}

async function HomeForm({ home }: { home: Home }) {
  const provinces = await getProvinces()
  return (
    <HomeSettingsForm
      home={home}
      provinces={provinces}
      action={saveHomeSettingsAction}
    />
  )
}

/** The owner manages members on their own page (owner only); everyone else sees who is in the home, and may leave. */
async function Household({ role }: { role: Home["role"] }) {
  if (role === "owner") return <ManageMembers />
  const members = role === "viewer" ? null : await getMembers()
  return (
    <Members members={members} role={role}>
      {role === "viewer" ? <JoinHome action={acceptInviteAction} /> : null}
    </Members>
  )
}

/** The home and the people in it; without a home, the ways into one. */
async function HomeTab() {
  // The home check keeps the cached provinces fetch out of prerender (no backend in CI).
  const home = await getHome()
  if (!home) return <NoHome />
  return (
    <div className="flex flex-col gap-4">
      <Suspense fallback={<TileSkeleton height={360} />}>
        <HomeForm home={home} />
      </Suspense>
      <Suspense fallback={<TileSkeleton height={160} />}>
        <Household role={home.role} />
      </Suspense>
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
