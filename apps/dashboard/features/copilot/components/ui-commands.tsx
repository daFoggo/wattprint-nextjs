"use client"

import { useEffect } from "react"
import { useTranslations } from "next-intl"
import { useTheme } from "next-themes"

import { Button } from "@workspace/ui/components/hairline/button"

import { CardLink } from "@/components/shared/nav-links"
import { usePathname, useRouter } from "@/i18n/navigation"
import { switchLocale } from "@/i18n/switch-locale"

import type { UiCommand } from "../schemas"
import { targetPath } from "../target"

const THEMES = ["light", "dark", "system"] as const
const LANGUAGES = ["vi", "en"] as const
type Theme = (typeof THEMES)[number]
type Language = (typeof LANGUAGES)[number]
const isTheme = (v: unknown): v is Theme => THEMES.includes(v as Theme)
const isLanguage = (v: unknown): v is Language =>
  LANGUAGES.includes(v as Language)

// Commands already run by themselves, and the theme each replaced, so a remount or a second render never repeats
// them and Undo knows where to go back to. Module state on purpose: it outlives the message's re-mounts.
const ran = new Set<string>()
const previous = new Map<string, string>()

/**
 * What Wappi asked this client to do, as chips under its answer. Nothing here runs while the answer is still
 * written: a language switch reloads the page and would cut the stream, so it waits for the answer and for a tap.
 * A fresh answer (not one opened from history) opens its page by itself when that was the only thing asked, and
 * applies a theme; both only after the answer is done.
 */
export function UiCommands({
  commands,
  settled,
  fresh,
}: {
  commands: UiCommand[]
  settled: boolean
  fresh: boolean
}) {
  const t = useTranslations("copilot.ui")
  const router = useRouter()
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()

  const applyTheme = (id: string, value: Theme) => {
    previous.set(id, theme ?? "system")
    setTheme(value)
  }

  useEffect(() => {
    if (!fresh || !settled) return
    for (const c of commands) {
      if (ran.has(c.id)) continue
      ran.add(c.id)
      if (c.kind === "set_theme" && isTheme(c.value)) {
        previous.set(c.id, theme ?? "system")
        setTheme(c.value)
      }
      const path = c.kind === "navigate" ? targetPath(c.target) : null
      if (path && c.auto && commands.length === 1) router.push(path)
    }
  }, [commands, fresh, settled, router, theme, setTheme])

  const chips = commands.flatMap((c) => {
    if (c.kind === "navigate") {
      const path = targetPath(c.target)
      return path
        ? [
            <CardLink key={c.id} href={path}>
              {t("open")}
            </CardLink>,
          ]
        : []
    }
    if (c.kind === "set_theme" && isTheme(c.value)) {
      const value = c.value
      const applied = theme === value
      return [
        <Button
          key={c.id}
          variant="outline"
          size="sm"
          onClick={() =>
            applied
              ? setTheme(previous.get(c.id) ?? "system")
              : applyTheme(c.id, value)
          }
        >
          {applied ? t("undo") : t(`theme.${value}`)}
        </Button>,
      ]
    }
    if (c.kind === "set_language" && isLanguage(c.value) && settled) {
      const value = c.value
      return [
        <Button
          key={c.id}
          variant="outline"
          size="sm"
          onClick={() => switchLocale(pathname, value)}
        >
          {t(`language.${value}`)}
        </Button>,
      ]
    }
    return []
  })

  return chips.length ? (
    <div className="flex flex-wrap items-center gap-2">{chips}</div>
  ) : null
}
