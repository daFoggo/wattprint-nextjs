import { connection } from "next/server"

import { fetchConsents } from "@/features/copilot/server"
import { requireApiPermission } from "@/lib/dal"

import { failure } from "../respond"

/**
 * Reads the caller's AI/voice consents on demand when Wappi opens. A Route Handler rather than a Server Action
 * so it runs in parallel with conversation history and never blocks mutations (docs/data-fetching.md §8.1).
 */
export async function GET() {
  await connection()
  const auth = await requireApiPermission("account:view")
  if (auth instanceof Response) return auth
  const { accessToken } = auth
  try {
    return Response.json(await fetchConsents(accessToken))
  } catch (error) {
    return failure(error)
  }
}
