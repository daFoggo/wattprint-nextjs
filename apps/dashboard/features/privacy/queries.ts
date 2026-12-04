import "server-only"

import { requirePermission } from "@/lib/dal"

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

/** Who sees the home. A demo visitor is not part of the household: the backend gives them no list. */
export async function getHousehold() {
  const { accessToken } = await requirePermission("account:view")
  const { role } = await fetchAiHome(accessToken)
  return {
    role,
    members: role === "viewer" ? null : await fetchMembers(accessToken),
  }
}

/** The privacy tab, fresh per request. `home` and `privacy` are null for an account without a home. */
export async function getPrivacyPage(hasHome: boolean) {
  const { accessToken } = await requirePermission("account:view")
  const [privacy, home, consents, outbound] = await Promise.all([
    hasHome ? fetchPrivacy(accessToken) : null,
    hasHome ? fetchAiHome(accessToken) : null,
    fetchConsents(accessToken),
    fetchOutbound(accessToken),
  ])
  return { privacy, home, consents, outbound }
}
