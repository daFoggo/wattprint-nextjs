import { connection } from "next/server"

import { fetchConversations } from "@/features/copilot/server"
import { requireApiPermission } from "@/lib/dal"

import { failure } from "../respond"

/**
 * Lists the caller's Wappi conversations on demand. A Route Handler rather than a Server Action so reads
 * run in parallel with consents and never serialize behind mutations (docs/data-fetching.md §8.1).
 */
export async function GET() {
  await connection()
  const auth = await requireApiPermission("account:view")
  if (auth instanceof Response) return auth
  const { accessToken } = auth
  try {
    const list = await fetchConversations(accessToken)
    return Response.json(
      list.map((c) => ({
        id: c.id,
        title: c.title ?? undefined,
        pinned: c.pinned,
        updatedAt: c.updated_at,
      }))
    )
  } catch (error) {
    return failure(error)
  }
}
