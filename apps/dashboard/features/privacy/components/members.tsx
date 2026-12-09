"use client"

import { useState } from "react"
import { IconDoorExit } from "@tabler/icons-react"
import { useTranslations } from "next-intl"

import { Alert } from "@workspace/ui/components/hairline/alert"
import { Avatar } from "@workspace/ui/components/hairline/avatar"
import { ConfirmAction } from "@workspace/ui/components/hairline/confirm-action"
import { CopyButton } from "@workspace/ui/components/hairline/copy-button"
import { EmptyState } from "@workspace/ui/components/hairline/empty-state"
import { SearchInput } from "@workspace/ui/components/hairline/search-input"
import { SegmentedControl } from "@workspace/ui/components/hairline/segmented-control"
import { actionIcons } from "@/components/shared/action-icons"
import { IntentButton } from "@/components/shared/intent-button"

import { Tile } from "@/components/shared/tile"

import {
  inviteAction,
  leaveHomeAction,
  removeMemberAction,
  setMemberDetailAction,
} from "../actions"
import { useDebouncedValue } from "@/hooks/use-debounced-value"

import type { Member } from "../schemas"

/** A household is a few people: a search field under this many would only be in the way. */
const SEARCH_FROM = 8

/**
 * Who sees the home: the owner invites, sets how finely each member sees and removes them; a member can leave.
 * A demo visitor has no household (`members` null): `children` then holds the way into a real one.
 */
export function Members({
  members,
  role,
  children,
}: {
  members: Member[] | null
  role: "owner" | "member" | "viewer"
  children?: React.ReactNode
}) {
  const t = useTranslations("privacy.members")
  const failed = useTranslations("privacy.refused")
  const [code, setCode] = useState<string>()
  const [error, setError] = useState<string>()
  const owner = role === "owner"
  const [query, setQuery] = useState("")
  const needle = useDebouncedValue(query, 200).trim().toLowerCase()
  const shown = (members ?? []).filter(
    (m) =>
      !needle ||
      `${m.name ?? ""} ${m.email ?? ""}`.toLowerCase().includes(needle)
  )

  /** Shows a refusal's words; true when it went through. */
  const run = async <T extends { ok: boolean; error?: string }>(
    action: () => Promise<T>
  ) => {
    setError(undefined)
    const result = await action().catch((failure: unknown) => {
      console.error(failure)
      return { ok: false, error: failed("other") } as T
    })
    if (!result.ok) setError(result.error)
    return result
  }
  /** For ConfirmAction: a thrown error makes its button offer to try again. */
  const confirm = async (action: () => ReturnType<typeof leaveHomeAction>) => {
    const result = await run(action)
    if (!result.ok) throw new Error(result.error)
  }

  const invite = async () => {
    const result = await run(inviteAction)
    if (result.ok && "code" in result) setCode(result.code)
  }

  return (
    <Tile
      side
      title={t("title")}
      description={t("description")}
      action={
        owner ? (
          <IntentButton
            intent="invite"
            onClick={invite}
          >
            {t("invite")}
          </IntentButton>
        ) : null
      }
    >
      {error ? <Alert tone="warning" title={error} /> : null}
      {code ? (
        <div
          role="status"
          className="flex flex-col gap-1 rounded-xl border p-4"
        >
          <span className="text-xs text-muted-foreground">{t("code")}</span>
          <span className="flex items-center gap-3">
            <span className="font-mono text-lg font-medium tracking-widest">
              {code}
            </span>
            <CopyButton
              text={code}
              label={t("copy")}
              copiedLabel={t("copied")}
              errorLabel={t("copyFailed")}
            />
          </span>
          <span className="text-xs text-muted-foreground">{t("codeHint")}</span>
        </div>
      ) : null}
      {members && members.length >= SEARCH_FROM ? (
        <SearchInput
          aria-label={t("search")}
          placeholder={t("search")}
          shortcut={null}
          value={query}
          onValueChange={setQuery}
        />
      ) : null}
      {members && shown.length === 0 ? (
        <EmptyState
          scene="inbox"
          title={t("noMatchTitle")}
          description={t("noMatchDescription")}
        />
      ) : members ? (
        <ul className="flex flex-col divide-y">
          {shown.map((m) => {
            const name = m.name || m.email || t("unnamed")
            return (
              <li
                key={m.user_id}
                className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
                <Avatar name={name} size="sm" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium">{name}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {t(m.role)}
                    {m.email && m.email !== name ? ` · ${m.email}` : ""}
                  </span>
                </span>
                {owner && m.role === "member" ? (
                  <>
                    <SegmentedControl
                      label={t("level", { name })}
                      size="sm"
                      value={m.detail}
                      onValueChange={(next) =>
                        run(() =>
                          setMemberDetailAction(
                            m.user_id,
                            next as Member["detail"]
                          )
                        )
                      }
                      options={[
                        { value: "full", label: t("full") },
                        { value: "daily", label: t("daily") },
                      ]}
                    />
                    <ConfirmAction
                      icon={<actionIcons.remove aria-hidden className="size-4" />}
                      label={t("remove", { name })}
                      labels={{
                        idle: t("removeConfirm"),
                        pending: t("removing"),
                        success: t("removed"),
                        error: t("retry"),
                      }}
                      tone="danger"
                      onConfirm={() =>
                        confirm(() => removeMemberAction(m.user_id))
                      }
                    />
                  </>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    {t(m.detail)}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="text-sm">{t("visitor")}</p>
      )}
      {owner && members?.some((m) => m.role === "member") ? (
        <p className="text-xs text-muted-foreground">
          {t("removeLoses")} {t("toDaily")}
        </p>
      ) : null}
      {role === "member" ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h3 className="text-sm font-medium">{t("leave")}</h3>
            <p className="text-xs text-muted-foreground">{t("leaveLoses")}</p>
          </div>
          <ConfirmAction
            icon={<IconDoorExit aria-hidden className="size-4" />}
            label={t("leave")}
            labels={{
              idle: t("leaveConfirm"),
              pending: t("leaving"),
              success: t("left"),
              error: t("retry"),
            }}
            tone="danger"
            onConfirm={() => confirm(leaveHomeAction)}
          />
        </div>
      ) : null}
      {children}
    </Tile>
  )
}
