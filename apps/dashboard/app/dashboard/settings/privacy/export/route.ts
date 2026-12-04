// eslint-disable-next-line no-restricted-imports -- outside [locale]: the proxy picks the language (docs/internationalization.md)
import { redirect, unstable_rethrow } from "next/navigation"

import { PRIVACY_PATH } from "@/config/routes"
import { fetchMyData } from "@/features/privacy/server"
import { requirePermission } from "@/lib/dal"

/** The account's own data as one file to keep. */
export async function GET() {
  const { accessToken } = await requirePermission("account:view")
  let mine
  try {
    mine = await fetchMyData(accessToken)
  } catch (error) {
    // Redirects (an expired session) pass through; a failed read goes back to the page that can say so.
    unstable_rethrow(error)
    console.error("data export failed", error)
    redirect(`${PRIVACY_PATH}?export=failed`)
  }
  const data = { exported_at: new Date().toISOString(), ...mine }
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="wattprint-my-data.json"',
      "Cache-Control": "no-store",
    },
  })
}
