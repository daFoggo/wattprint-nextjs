"use client"

import { IconArrowLeft, IconRefresh } from "@tabler/icons-react"
import { useEffect } from "react"
import { useTranslations } from "next-intl"

import { Button } from "@workspace/ui/components/hairline/button"
import { linkButton } from "@workspace/ui-patterns/link-button"

import { Link } from "@/i18n/navigation"

export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  const t = useTranslations("landing.error")

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-4xl leading-tight font-normal tracking-tight max-sm:text-3xl">
        {t("title")}
      </h1>
      <p className="max-w-md text-muted-foreground">{t("description")}</p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button
          size="lg"
          icon={<IconRefresh aria-hidden className="size-4" />}
          onClick={() => retry()}
        >
          {t("tryAgain")}
        </Button>
        <Link href="/" className={linkButton({ variant: "outline" })}>
          <IconArrowLeft aria-hidden className="size-4 shrink-0" />
          {t("backHome")}
        </Link>
      </div>
    </main>
  )
}
