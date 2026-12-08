"use server"

import { refresh } from "next/cache"
import { getTranslations } from "next-intl/server"
import { z } from "zod"

import type { ActionFailure, ActionResult } from "@/lib/action-result"
import { requirePermission } from "@/lib/dal"
import { errorCode, isExpectedDataError } from "@/lib/errors"

import { AiHomeSchema, type AiDetail, type Member } from "./schemas"
import {
  createInvite,
  deleteHistory,
  deleteMember,
  deleteMembership,
  patchAiDetail,
  patchMember,
} from "./server"

type Refused = ActionFailure
type Result = ActionResult

/** The backend's refusal as words to show; anything unexpected throws. */
async function refusal(error: unknown): Promise<Refused> {
  if (!isExpectedDataError(error)) throw error
  const t = await getTranslations("privacy.refused")
  const code = errorCode(error)
  return {
    ok: false,
    error: t(
      code === "demo_home_read_only"
        ? "demo"
        : code === "home_owner_required"
          ? "owner"
          : "other"
    ),
  }
}

/** Owner only (the backend decides). */
export async function setAiDetailAction(detail: AiDetail): Promise<Result> {
  const { accessToken } = await requirePermission("account:view")
  const valid = AiHomeSchema.shape.ai_detail_effective.parse(detail)
  try {
    await patchAiDetail(accessToken, valid)
  } catch (error) {
    return refusal(error)
  }
  refresh()
  return { ok: true }
}

/** Erases the home's history before a day; `null` erases all of it. */
export async function eraseHistoryAction(
  before: string | null
): Promise<Result> {
  const { accessToken } = await requirePermission("account:view")
  // null, never a missing or empty date: those must not turn into "everything".
  const valid = z.iso.date().nullable().parse(before)
  try {
    await deleteHistory(accessToken, valid ?? undefined)
  } catch (error) {
    return refusal(error)
  }
  refresh()
  return { ok: true }
}

/** A one-time code to invite someone (owner only). */
export async function inviteAction(): Promise<ActionResult<{ code: string }>> {
  const { accessToken } = await requirePermission("account:view")
  try {
    const { code } = await createInvite(accessToken)
    return { ok: true, code }
  } catch (error) {
    return refusal(error)
  }
}

/** Runs one change to the household, then re-reads the page. */
async function change(run: () => Promise<void>): Promise<Result> {
  try {
    await run()
  } catch (error) {
    return refusal(error)
  }
  refresh()
  return { ok: true }
}

// Authorize first, then validate (docs/data-fetching.md, mutations): a caller without the permission learns nothing about the input rules.
export async function setMemberDetailAction(
  userId: string,
  detail: Member["detail"]
) {
  const { accessToken } = await requirePermission("account:view")
  const id = z.uuid().parse(userId)
  const valid = z.enum(["full", "daily"]).parse(detail)
  return change(() => patchMember(accessToken, id, valid))
}

export async function removeMemberAction(userId: string) {
  const { accessToken } = await requirePermission("account:view")
  const id = z.uuid().parse(userId)
  return change(() => deleteMember(accessToken, id))
}

export async function leaveHomeAction() {
  const { accessToken } = await requirePermission("account:view")
  return change(() => deleteMembership(accessToken))
}
