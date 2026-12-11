"use client"

import { unstable_rethrow } from "next/navigation"
import { useState } from "react"
import {
  IconDeviceDesktop,
  IconDeviceMobile,
  IconLogout,
} from "@tabler/icons-react"
import { useLocale, useTranslations } from "next-intl"

import { Badge } from "@workspace/ui/components/hairline/badge"
import { Button } from "@workspace/ui/components/hairline/button"
import { ConfirmAction } from "@workspace/ui/components/hairline/confirm-action"
import { EmptyState } from "@workspace/ui/components/hairline/empty-state"
import { RelativeTime } from "@workspace/ui/components/hairline/relative-time"
import { toast } from "@workspace/ui/components/hairline/toast-stack"

import { Tile } from "@/components/shared/tile"
import {
  endOtherSessionsAction,
  endSessionAction,
} from "@/features/auth/account-actions"
import type { AccountSession } from "@/features/auth/schemas"

export function SessionsRow({ sessions }: { sessions: AccountSession[] }) {
  const t = useTranslations("auth.account.sessions")
  const tErrors = useTranslations("auth.account.errors")
  const locale = useLocale()
  const [endingOthers, setEndingOthers] = useState(false)

  const otherCount = sessions.filter((s) => !s.current).length

  const formatClients = (clients: string[]) => {
    if (clients.length === 0) return t("unknownDevice")
    return clients
      .map((id) =>
        id === "wattprint-web"
          ? t("web")
          : id === "wattprint-mobile"
            ? t("mobile")
            : id
      )
      .join(", ")
  }

  const handleEndOthers = async () => {
    setEndingOthers(true)
    try {
      const result = await endOtherSessionsAction()
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success(t("signedOutOthers"))
    } catch (failure) {
      unstable_rethrow(failure)
      toast.error(tErrors("unavailable"))
    } finally {
      setEndingOthers(false)
    }
  }

  return (
    <Tile
      side
      title={t("title")}
      description={t("hint")}
      action={
        otherCount > 0 ? (
          <Button
            variant="outline"
            loading={endingOthers}
            onClick={() => void handleEndOthers()}
          >
            {t("signOutOthers")}
          </Button>
        ) : undefined
      }
    >
      {sessions.length > 0 ? (
        <ul className="flex flex-col divide-y">
          {sessions.map((item) => {
            const mobileOnly =
              item.clients.length > 0 &&
              item.clients.every((c) => c === "wattprint-mobile")
            const DeviceIcon = mobileOnly ? IconDeviceMobile : IconDeviceDesktop
            return (
              <li
                key={item.id}
                className="flex flex-wrap items-center gap-3 py-4 first:pt-0 last:pb-0"
              >
                <DeviceIcon
                  aria-hidden
                  className="size-5 shrink-0 text-muted-foreground"
                />
                <div className="flex min-w-48 flex-1 flex-col gap-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-medium">
                      {formatClients(item.clients)}
                    </h3>
                    {item.current ? (
                      <Badge tone="primary" size="sm">
                        {t("current")}
                      </Badge>
                    ) : null}
                  </div>
                  <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="font-mono">{item.ip}</span>
                    <span aria-hidden>{"·"}</span>
                    <RelativeTime
                      date={item.last_access}
                      locales={locale}
                      justNow={t("justNow")}
                    />
                  </p>
                </div>
                {item.current ? null : (
                  <ConfirmAction
                    icon={<IconLogout aria-hidden className="size-4" />}
                    label={t("endLabel", { ip: item.ip })}
                    labels={{
                      idle: t("end"),
                      pending: t("ending"),
                      success: t("ended"),
                      error: t("retry"),
                    }}
                    onConfirm={async () => {
                      let result: Awaited<ReturnType<typeof endSessionAction>>
                      try {
                        result = await endSessionAction(item.id)
                      } catch (failure) {
                        unstable_rethrow(failure)
                        toast.error(tErrors("unavailable"))
                        throw failure
                      }
                      if (!result.ok) {
                        toast.error(result.error)
                        throw new Error(result.error)
                      }
                      toast.success(t("endedToast"))
                    }}
                  />
                )}
              </li>
            )
          })}
        </ul>
      ) : null}
      {otherCount === 0 ? (
        <EmptyState
          scene="done"
          title={t("noOthersTitle")}
          description={t("noOthersHint")}
        />
      ) : null}
    </Tile>
  )
}
