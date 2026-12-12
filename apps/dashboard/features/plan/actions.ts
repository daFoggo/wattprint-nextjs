"use server"

import { refresh } from "next/cache"

import { requirePermission } from "@/lib/dal"
import type { ActionResult } from "@/lib/action-result"
import { errorCode, isExpectedDataError } from "@/lib/errors"

import { PlanCreateSchema } from "./schemas"
import { createPlan, stopPlan } from "./server"

export type PlanResult = ActionResult // `error` is a code the page words (summary.refused)

/** Starts a plan: authorize, validate (the trust boundary), create; a refusal comes back as its code. */
export async function startPlanAction(input: unknown): Promise<PlanResult> {
  const { accessToken } = await requirePermission("account:view")
  const parsed = PlanCreateSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: "invalid" }
  try {
    await createPlan(accessToken, parsed.data)
  } catch (error) {
    if (!isExpectedDataError(error)) throw error
    return {
      ok: false,
      error: errorCode(error) ?? "invalid",
    }
  }
  refresh()
  return { ok: true }
}

/** Stops the running plan; one already gone (another tab stopped it) is nothing to do. */
export async function stopPlanAction(): Promise<PlanResult> {
  const { accessToken } = await requirePermission("account:view")
  try {
    await stopPlan(accessToken)
  } catch (error) {
    if (!isExpectedDataError(error)) throw error
    if (error.status !== 404 || errorCode(error) !== "plan_not_found") {
      return { ok: false, error: errorCode(error) ?? "invalid" }
    }
  }
  refresh()
  return { ok: true }
}
