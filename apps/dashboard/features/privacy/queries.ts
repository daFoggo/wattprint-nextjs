import "server-only"

import { cache } from "react"

import { requirePermission } from "@/lib/dal"
import { isNoHome } from "@/lib/errors"

import {
  fetchAiHome,
  fetchConsents,
  fetchMembers,
  fetchOutbound,
  fetchPrivacy,
} from "./server"

/** The account's own choices on what leaves WattPrint. */
export async function getConsents() {
  const { accessToken } = await requirePermission("account:view")
  return fetchConsents(accessToken)
}

/** Who sees the home. FastAPI enforces membership for this read. */
export async function getMembers() {
  const { accessToken } = await requirePermission("account:view")
  return fetchMembers(accessToken)
}

/** The account's log of data sent to external services, with or without a home. */
export async function getOutbound() {
  const { accessToken } = await requirePermission("account:view")
  return fetchOutbound(accessToken)
}

/** This account's effective AI detail and home role. */
export async function getAiHome() {
  const { accessToken } = await requirePermission("account:view")
  return fetchAiHome(accessToken).catch(missingHome)
}

/** The home's history retention and erase rights, fresh per request. */
export const getPrivacy = cache(async () => {
  const { accessToken } = await requirePermission("account:view")
  return fetchPrivacy(accessToken).catch(missingHome)
})

function missingHome(error: unknown) {
  if (isNoHome(error)) return null
  throw error
}
