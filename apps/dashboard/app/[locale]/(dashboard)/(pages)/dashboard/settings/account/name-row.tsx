"use client"

import { useTranslations } from "next-intl"

import { InlineEdit } from "@workspace/ui/components/hairline/inline-edit"
import { toast } from "@workspace/ui/components/hairline/toast-stack"

import { renameAction } from "@/features/auth/account-actions"

/** Inline editable account display name in the profile header. */
export function NameRow({
  name,
  disabled,
}: {
  name: string
  disabled?: boolean
}) {
  const t = useTranslations("auth.account.name")
  return (
    <h2 className="min-w-0 text-lg font-medium">
      <InlineEdit
        value={name}
        label={t("label")}
        placeholder={t("placeholder")}
        maxLength={255}
        disabled={disabled}
        validate={(value) => (!value.trim() ? t("invalid") : undefined)}
        onSave={async (next) => {
          const result = await renameAction(next)
          if (!result.ok) throw new Error(result.error)
          toast.success(t("saved"))
          return result.fullName
        }}
      />
    </h2>
  )
}
