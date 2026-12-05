"use client"

import { useTranslations } from "next-intl"

import { Skeleton } from "@workspace/ui/components/hairline/skeleton"
import { cn } from "@workspace/ui/lib/utils"

/** Sized placeholder while consents are being read or while the lazy panel chunk downloads. */
export function ThreadSkeleton({ wide }: { wide: boolean }) {
  const t = useTranslations("copilot")
  const column = cn("mx-auto w-full px-4", wide && "max-w-3xl")
  return (
    <div
      role="status"
      aria-busy="true"
      className="flex min-h-0 flex-1 flex-col"
    >
      <span className="sr-only">{t("loading")}</span>
      <div className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div
          className={cn(
            "mx-auto flex w-full flex-1 flex-col justify-center gap-8 px-4 py-8",
            wide && "max-w-3xl"
          )}
        >
          <div className={cn("flex flex-col gap-3", wide && "items-center")}>
            <Skeleton shape="circle" width={56} height={56} />
            <Skeleton width="55%" height={24} />
            <Skeleton width="80%" height={14} />
          </div>
          <div className={cn("grid gap-2", wide && "sm:grid-cols-2")}>
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} shape="block" height={56} />
            ))}
          </div>
        </div>
      </div>
      <div className={cn(column, "flex shrink-0 flex-col gap-2 pb-2")}>
        <Skeleton shape="block" height={96} />
        <div className="flex justify-center">
          <Skeleton width="45%" height={10} />
        </div>
      </div>
    </div>
  )
}

/** Sized card placeholder matching the open Wappi side panel while its body chunk loads. */
export function CopilotPanelSkeleton() {
  return (
    <div className="flex h-full w-screen bg-background p-2 sm:w-96">
      <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-3xl border bg-background">
        <div className="flex h-12 shrink-0 items-center justify-between border-b px-3">
          <Skeleton width={64} height={16} />
          <div className="flex gap-1">
            <Skeleton shape="circle" width={28} height={28} />
            <Skeleton shape="circle" width={28} height={28} />
            <Skeleton shape="circle" width={28} height={28} />
          </div>
        </div>
        <ThreadSkeleton wide={false} />
      </section>
    </div>
  )
}
