"use client"

import { useTranslations } from "next-intl"

import { actionIcons } from "@workspace/ui-patterns/action-icons"

import { Tile } from "@/components/shared/tile"
import { useLandingHref } from "@/lib/use-landing-href"

export function HowAi() {
  const t = useTranslations("privacy.ai")
  const landing = useLandingHref()
  return (
    <Tile side title={t("title")}>
      <div className="flex max-w-2xl flex-col gap-3 text-xs text-muted-foreground">
        <p>{t("devices")}</p>
        <p>{t("wappi")}</p>
        <a
          href={landing("/privacy")}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 self-start text-foreground underline underline-offset-4"
        >
          {t("policy")}
          <actionIcons.external aria-hidden className="size-3.5" />
        </a>
      </div>
    </Tile>
  )
}
