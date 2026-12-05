"use client"

import dynamic from "next/dynamic"
import { useEffect, useEffectEvent, useRef, useState } from "react"
import { useTranslations } from "next-intl"

import { EASE_OUT } from "@workspace/ui/components/hairline/motion"

import { onCopilotPage } from "@/config/routes"
import { useMediaQuery } from "@/hooks/use-media-query"
import { usePathname } from "@/i18n/navigation"

import { usePanel } from "./copilot-provider"
import { CopilotPanelSkeleton } from "./copilot-skeleton"

const CopilotPanelBody = dynamic(
  () => import("./copilot-panel-body").then((mod) => mod.CopilotPanelBody),
  {
    ssr: false,
    loading: () => <CopilotPanelSkeleton />,
  }
)

/**
 * Wappi beside the page: the conversation card of Wappi's page, on its own. Full screen on phones (modal there: the
 * rest of the shell is inert and the page does not scroll behind it), a 384px column floating over the page's right
 * edge from sm, and from 2xl a third column that pushes the page aside (narrower, pushing would squeeze the dashboard's
 * lg grids). Eases between 0 and its width; Escape closes it. Hidden on Wappi's own page, the full-size version.
 */
export function CopilotPanel() {
  const t = useTranslations("copilot")
  const { panelOpen, setPanelOpen, returnToRef, toggleRef } = usePanel()
  const pathname = usePathname()
  const onPage = onCopilotPage(pathname)
  const ref = useRef<HTMLElement>(null)
  const wasOpen = useRef(panelOpen)
  const modal = useMediaQuery("(width < 40rem)") && panelOpen && !onPage
  // The chat is mounted only while the panel shows (and for its closing ease): a closed panel keeps no conversation
  // re-rendering behind it, and voice mode's microphone goes off with it.
  const [shown, setShown] = useState(panelOpen)
  if (panelOpen && !shown) setShown(true)
  useEffect(() => {
    if (panelOpen) return
    const timer = window.setTimeout(() => setShown(false), 300)
    return () => window.clearTimeout(timer)
  }, [panelOpen])

  useEffect(() => {
    if (!onPage) returnToRef.current = pathname
  }, [onPage, pathname, returnToRef])

  // Cmd/Ctrl+J opens and closes the panel, like Cmd/Ctrl+B the sidebar; not on Wappi's page, which has no panel.
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (onPage || event.key !== "j" || !(event.metaKey || event.ctrlKey)) return
    event.preventDefault()
    setPanelOpen(!panelOpen)
  })
  useEffect(() => {
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  // On phones the panel covers the screen: what lies under it can be neither tabbed to nor scrolled.
  useEffect(() => {
    const parent = ref.current?.parentElement
    if (!modal || !parent) return
    const others = [...parent.children].filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement && el !== ref.current && !el.inert
    )
    for (const el of others) el.inert = true
    const root = document.documentElement
    root.style.overflow = "hidden"
    return () => {
      for (const el of others) el.inert = false
      root.style.overflow = ""
    }
  }, [modal])

  // Opening puts the cursor in the composer (so Escape works at once); closing makes the panel inert, which drops
  // focus (to the body, a moment later), so it goes back to the header's button. Only on a change, not on mount.
  useEffect(() => {
    if (wasOpen.current === panelOpen) return
    wasOpen.current = panelOpen
    if (panelOpen)
      ref.current?.querySelector("textarea")?.focus({ preventScroll: true })
    else if (
      document.activeElement === document.body ||
      ref.current?.contains(document.activeElement)
    )
      toggleRef.current?.focus()
  }, [panelOpen, toggleRef])

  if (onPage) return null
  return (
    <aside
      ref={ref}
      aria-label={t("name")}
      role={modal ? "dialog" : undefined}
      aria-modal={modal || undefined}
      data-state={panelOpen ? "open" : "closed"}
      inert={!panelOpen}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.defaultPrevented)
          setPanelOpen(false)
      }}
      style={{ transitionTimingFunction: EASE_OUT }}
      // eslint-disable-next-line no-restricted-syntax -- the panel eases between w-0 and its width (docs/design-system.md, Wappi side panel)
      className="fixed inset-y-0 right-0 z-40 h-svh w-0 overflow-hidden transition-[width] duration-300 data-[state=open]:w-full motion-reduce:transition-none sm:data-[state=open]:w-96 2xl:sticky 2xl:top-0 2xl:z-auto 2xl:shrink-0"
    >
      {/* No tray: the card alone, in the sidebar's 8px frame and with its radius, so the panel spends no space on a rim. */}
      {shown ? <CopilotPanelBody /> : null}
    </aside>
  )
}
