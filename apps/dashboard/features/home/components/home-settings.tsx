"use client"

import { useState, useTransition } from "react"
import { useTranslations } from "next-intl"

import { Tile } from "@/components/shared/tile"

import { Combobox } from "@workspace/ui/components/hairline/combobox"
import {
  SettingsForm,
  SettingsFormError,
  type SettingsSection,
  type SettingsValues,
} from "@workspace/ui/components/hairline/settings-form"

import type { Home, Province, SaveResult } from "../schemas"

type Patch = Record<string, string | boolean | null>
type Save = (patch: Patch) => Promise<SaveResult>

/** A number field's check: empty when `optional`, else a whole or decimal number within [min, max]. */
const within =
  (min: number, max: number, message: string, optional = false) =>
  (value: string) => {
    if (optional && value.trim() === "") return null
    const n = Number(value)
    return Number.isFinite(n) && n >= min && n <= max ? null : message
  }

/** The action's refusal becomes the form's: the edit stays and the reason shows under the field. */
const saving = (action: Save) => async (patch: SettingsValues) => {
  const result = await action(patch)
  if (!result.ok) throw new SettingsFormError(result.error)
}

/** The home's settings: the home, where it is and its bill; only the owner edits them. Takes the Server Action as `action`. */
export function HomeSettingsForm({
  home,
  provinces,
  action,
  className,
}: {
  home: Home
  provinces: Province[]
  action: Save
  className?: string
}) {
  const t = useTranslations("home.settings")
  const owner = home.role === "owner"
  const values: SettingsValues = Object.fromEntries(
    Object.entries(home).map(([k, v]) => [
      k,
      typeof v === "boolean" ? v : v === null ? "" : String(v),
    ])
  )
  const homeSections: SettingsSection[] = [
    {
      title: t("home"),
      description: t("homeHint"),
      fields: [
        { type: "text", name: "name", label: t("name"), maxLength: 255 },
        {
          type: "choice",
          name: "home_type",
          label: t("homeType"),
          options: [
            { value: "", label: t("unset") },
            { value: "apartment", label: t("apartment") },
            { value: "house", label: t("house") },
            { value: "other", label: t("other") },
          ],
        },
        {
          type: "text",
          name: "floor_area_m2",
          label: t("area"),
          placeholder: t("areaPlaceholder"),
          inputMode: "decimal",
          validate: within(1, 10_000, t("areaInvalid"), true),
        },
        {
          type: "text",
          name: "occupants",
          label: t("occupants"),
          placeholder: t("areaPlaceholder"),
          inputMode: "numeric",
          validate: within(1, 30, t("occupantsInvalid"), true),
        },
      ],
    },
    {
      title: t("bill"),
      description: t("billHint"),
      fields: [
        {
          // A number, not a 28-pill choice: that row never wraps and saves on every arrow key.
          type: "text",
          name: "billing_cycle_day",
          label: t("cycleDay"),
          description: t("cycleDayHint"),
          inputMode: "numeric",
          validate: within(1, 28, t("cycleDayInvalid")),
        },
      ],
    },
  ]
  if (!owner)
    return (
      <Tile side title={t("home")} className={className}>
        <p className="text-sm text-muted-foreground">
          {t("memberNote", { name: home.name })}
        </p>
      </Tile>
    )
  return (
    // The home, then where it is, then its bill: location sits with the home it describes.
    <div className={`flex flex-col gap-4 ${className ?? ""}`}>
      <SettingsForm
        defaultValue={values}
        onSave={saving(action)}
        autosave
        warnOnLeave
        sections={homeSections.slice(0, 1)}
      />
      <HomeLocation home={home} provinces={provinces} action={action} />
      <SettingsForm
        defaultValue={values}
        onSave={saving(action)}
        autosave
        warnOnLeave
        sections={homeSections.slice(1)}
      />
    </div>
  )
}

/** Where the home is: the weather, and later the forecast, are read for this province. */
function HomeLocation({
  home,
  provinces,
  action,
}: {
  home: Home
  provinces: Province[]
  action: Save
}) {
  const t = useTranslations("home.settings")
  const options = provinces.map((p) => ({ value: p.code, label: p.name }))
  const [value, setValue] = useState(
    options.find((o) => o.value === home.province_code) ?? null
  )
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [pending, start] = useTransition()
  return (
    <Tile side title={t("location")} description={t("locationHint")}>
      <div className="min-w-0">
        <Combobox
          label={t("location")}
          options={options}
          value={value}
          placeholder={t("provincePlaceholder")}
          searchPlaceholder={t("provinceSearch")}
          disabled={pending}
          onValueChange={(next) => {
            const before = value
            setValue(next)
            setError(null)
            setSaved(false)
            start(async () => {
              const result = await action({
                province_code: next?.value ?? null,
              })
              if (!result.ok) {
                setValue(before)
                setError(result.error)
              } else setSaved(true)
            })
          }}
          clearable
        />
        {error && (
          <p role="alert" className="mt-1.5 text-xs text-destructive">
            {error}
          </p>
        )}
        {/* It saves on pick, like the autosaving rows around it: say so. */}
        {saved && !pending ? (
          <p role="status" className="mt-1.5 text-xs text-muted-foreground">
            {t("locationSaved")}
          </p>
        ) : null}
      </div>
    </Tile>
  )
}
