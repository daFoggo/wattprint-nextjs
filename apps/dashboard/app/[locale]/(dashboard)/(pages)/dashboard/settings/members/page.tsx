import type { Metadata } from "next"
import { Suspense } from "react"
import { forbidden } from "next/navigation"
import { getTranslations } from "next-intl/server"

import { can } from "@workspace/auth/permissions"

import { TileSkeleton } from "@/components/shared/tile-skeleton"
import { getHome } from "@/features/home/queries"
import { Members } from "@/features/privacy/components/members"
import { getMembersToManage } from "@/features/privacy/queries"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("privacy.members")
  return { title: t("manage") }
}

/**
 * Owner only. The route turns anyone else away (403) before anything is read; `getMembersToManage` checks the role
 * again at the data, and FastAPI refuses the writes a second time.
 */
async function Manage() {
  const home = await getHome()
  if (!home || !can(home, "members:manage")) forbidden()
  const members = await getMembersToManage()
  return <Members members={members} role={home.role} />
}

export default function MembersPage() {
  return (
    <Suspense fallback={<TileSkeleton height={240} />}>
      <Manage />
    </Suspense>
  )
}
