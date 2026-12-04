import { Suspense } from "react"
import { useTranslations } from "next-intl"

import { PageHead } from "@/components/layout/page-head"

import { SettingsTabs } from "./_components/settings-tabs"

/** One place for everything about the home and the account. */
export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const t = useTranslations("layout.settings")
  return (
    <div className="flex w-full max-w-4xl flex-col gap-4">
      <PageHead title={t("title")}>{t("description")}</PageHead>
      {/* The tabs read the URL, which is request data while prerendering. */}
      <Suspense fallback={<div className="h-8" />}>
        <SettingsTabs />
      </Suspense>
      {children}
    </div>
  )
}
