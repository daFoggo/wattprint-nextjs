import type { Metadata } from "next"
import { Suspense } from "react"
import { getTranslations } from "next-intl/server"

import { Alert } from "@workspace/ui/components/hairline/alert"
import { actionIcons } from "@/components/shared/action-icons"
import { linkButton } from "@workspace/ui-patterns/link-button"

import { Tile } from "@/components/shared/tile"
import { TileSkeleton } from "@/components/shared/tile-skeleton"
import { DATA_EXPORT_PATH, NOTIFICATIONS_PATH } from "@/config/routes"
import { HowAi } from "@/features/privacy/components/how-ai"
import { Kept } from "@/features/privacy/components/kept"
import {
  getAiHome,
  getConsents,
  getOutbound,
  getPrivacy,
} from "@/features/privacy/queries"
import { Link } from "@/i18n/navigation"

import { DeleteData } from "./_components/delete-data"
import { SentOutside } from "./_components/sent-outside"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("privacy")
  return { title: t("title") }
}

/** The notice combines account choices and current home settings. */
async function Notices() {
  const [home, consents, outbound, t] = await Promise.all([
    getAiHome(),
    getConsents(),
    getOutbound(),
    getTranslations("privacy"),
  ])
  return (
    <SentOutside
      consents={consents}
      detail={home?.ai_detail_effective ?? null}
      owner={home?.role === "owner"}
      outbound={outbound}
      footer={
        <p className="text-xs text-muted-foreground">
          {t.rich("emailMoved", {
            link: (words) => (
              <Link href={NOTIFICATIONS_PATH} className="underline">
                {words}
              </Link>
            ),
          })}
        </p>
      }
    />
  )
}

async function Retention() {
  const privacy = await getPrivacy()
  return privacy ? <Kept privacy={privacy} /> : null
}

async function Erase() {
  const privacy = await getPrivacy()
  return privacy ? <DeleteData canErase={privacy.can_erase} /> : null
}

async function Export({ searchParams }: Props) {
  const [{ export: exported }, t] = await Promise.all([
    searchParams,
    getTranslations("privacy"),
  ])
  return (
    <Tile side title={t("export.title")} description={t("export.description")}>
      {exported === "failed" ? (
        <Alert tone="danger" title={t("export.failed")} />
      ) : null}
      <div>
        {/* A file, not a page: a plain anchor, outside the locale routes. No `download`: a failure or an
              expired session must navigate, not be saved as the file. */}
        <a
          href={DATA_EXPORT_PATH}
          className={linkButton({ variant: "outline", size: "md" })}
        >
          <actionIcons.download aria-hidden className="size-3.5" />
          {t("export.open")}
        </a>
      </div>
    </Tile>
  )
}

type Props = {
  searchParams: Promise<{ export?: string | string[] }>
}

export default function PrivacyPage({ searchParams }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <Suspense fallback={<TileSkeleton height={280} />}>
        <Notices />
      </Suspense>
      <Suspense fallback={<TileSkeleton height={160} />}>
        <Retention />
      </Suspense>
      <Suspense fallback={<TileSkeleton height={48} />}>
        <Export searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<TileSkeleton height={80} />}>
        <Erase />
      </Suspense>
      <HowAi />
    </div>
  )
}
