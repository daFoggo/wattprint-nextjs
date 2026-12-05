"use client"

import { IconArrowsMaximize, IconX } from "@tabler/icons-react"
import { startTransition, ViewTransition } from "react"
import { useTranslations } from "next-intl"

import { Button } from "@workspace/ui/components/hairline/button"
import { Tooltip } from "@workspace/ui/components/hairline/tooltip"
import { cn } from "@workspace/ui/lib/utils"

import { actionIcons } from "@/components/shared/action-icons"
import { COPILOT_PATH } from "@/config/routes"
import { useRouter } from "@/i18n/navigation"

import { useCopilot, usePanel } from "./copilot-provider"
import { CopilotThread } from "./copilot-thread"

export function IconAction({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Tooltip content={label}>
      <Button variant="ghost" size="icon" aria-label={label} onClick={onClick}>
        {children}
      </Button>
    </Tooltip>
  )
}

/** Wappi's name alone: its face is already on each answer below and on the button that opened it. */
function Title() {
  const t = useTranslations("copilot")
  return <span className="font-pixel-square text-sm">{t("name")}</span>
}

/** New chat and Open full page: the chat carries over, since both views read the same provider. */
function Actions() {
  const t = useTranslations("copilot")
  const { select } = useCopilot()
  const { setPanelOpen } = usePanel()
  const router = useRouter()
  return (
    <>
      <IconAction label={t("newChat")} onClick={() => select(undefined)}>
        <actionIcons.add aria-hidden className="size-4" />
      </IconAction>
      <IconAction
        label={t("expand")}
        // One transition: the panel goes and the page arrives in the same commit, so the card morphs between them.
        onClick={() =>
          startTransition(() => {
            setPanelOpen(false)
            router.push(COPILOT_PATH)
          })
        }
      >
        <IconArrowsMaximize aria-hidden className="size-4" />
      </IconAction>
    </>
  )
}

/**
 * The conversation as one card (title row, chat, composer): the right half of Wappi's page and the whole of its side
 * panel, so both read the same. `start` and `end` hold the title row's extra buttons.
 */
export function ConversationCard({
  variant,
  start,
  end,
  className,
}: {
  variant: "panel" | "page"
  start?: React.ReactNode
  end?: React.ReactNode
  className?: string
}) {
  return (
    // Same name in the panel and on the page: navigating between them morphs this card (globals.css, `.morph`).
    <ViewTransition name="wappi-conversation" share="morph" default="none">
      <section
        className={cn(
          "flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border bg-background",
          className
        )}
      >
        {/* The rule keeps scrolled content from reading as cut off under the title. */}
        <div className="flex h-12 shrink-0 items-center gap-1 border-b px-2">
          {start}
          <span className="px-1">
            <Title />
          </span>
          <span className="ml-auto flex gap-1">{end}</span>
        </div>
        <CopilotThread variant={variant} />
      </section>
    </ViewTransition>
  )
}

/** Heavy panel contents, dynamically imported on first open so closed dashboard routes skip CopilotThread's chunk. */
export function CopilotPanelBody() {
  const t = useTranslations("copilot")
  const { setPanelOpen } = usePanel()
  return (
    <div className="flex h-full w-screen bg-background p-2 sm:w-96">
      <ConversationCard
        variant="panel"
        className="rounded-3xl"
        end={
          <>
            <Actions />
            <IconAction
              label={t("closePanel")}
              onClick={() => setPanelOpen(false)}
            >
              <IconX aria-hidden className="size-4" />
            </IconAction>
          </>
        }
      />
    </div>
  )
}
