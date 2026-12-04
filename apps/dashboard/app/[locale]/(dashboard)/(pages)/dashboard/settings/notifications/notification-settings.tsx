"use client"

import { useState } from "react"
import {
  IconAlertTriangle,
  IconMail,
  IconReportAnalytics,
  IconStairsUp,
} from "@tabler/icons-react"
import { useTranslations } from "next-intl"

import { Alert } from "@workspace/ui/components/hairline/alert"
import { Switch } from "@workspace/ui/components/hairline/switch"

import { SettingRow } from "@/components/shared/setting-row"
import { Tile } from "@/components/shared/tile"
import { useCopilot } from "@/features/copilot/components/copilot-provider"
import type { Preferences, SaveResult } from "@/features/home/schemas"

const KINDS = [
  ["notify_anomaly", IconAlertTriangle],
  ["notify_tier", IconStairsUp],
  ["weekly_summary", IconReportAnalytics],
] as const

/**
 * Every email in one place: the permission to email this account at all, then what is worth an email. The
 * permission goes through the chat's provider like the other consents.
 */
export function NotificationSettings({
  email,
  preferences,
  save,
}: {
  email: boolean
  preferences: Preferences
  save: (patch: Record<string, boolean>) => Promise<SaveResult>
}) {
  const t = useTranslations("privacy.notify")
  const chat = useCopilot()
  const [saved, setSaved] = useState<boolean>()
  const [error, setError] = useState<string>()
  const allowed = chat.consents?.email ?? saved ?? email

  const fail = (message: string) => {
    setError(message)
    throw new Error(message) // the switch goes back
  }
  const allow = async (on: boolean) => {
    setError(undefined)
    await chat.saveConsent("email", on).catch((failure: unknown) => {
      console.error(failure)
      fail(t("failed"))
    })
    setSaved(on)
  }

  return (
    <div className="flex flex-col gap-4">
      {error ? <Alert tone="warning" title={error} /> : null}
      <Tile
        side
        title={t("permission.title")}
        description={t("permission.description")}
      >
        <ul className="flex flex-col">
          <SettingRow
            icon={IconMail}
            titleId="email-permission"
            title={t("permission.label")}
            hint={t("permission.hint")}
          >
            <Switch
              aria-labelledby="email-permission"
              checked={allowed}
              onCheckedChange={allow}
            />
          </SettingRow>
        </ul>
      </Tile>
      <Tile side title={t("kinds.title")} description={t("kinds.description")}>
        {allowed ? null : <Alert tone="warning" title={t("kinds.off")} />}
        <ul className="flex flex-col divide-y">
          {KINDS.map(([key, icon]) => (
            <SettingRow
              key={key}
              icon={icon}
              titleId={key}
              title={t(`kinds.${key}.title`)}
              hint={t(`kinds.${key}.hint`)}
            >
              <Switch
                // Keyed by the saved value: a change made on the Alerts page shows here too.
                key={String(preferences[key])}
                aria-labelledby={key}
                defaultChecked={preferences[key]}
                onCheckedChange={async (on) => {
                  setError(undefined)
                  const result = await save({ [key]: on })
                  if (!result.ok) fail(result.error)
                }}
              />
            </SettingRow>
          ))}
        </ul>
      </Tile>
    </div>
  )
}
