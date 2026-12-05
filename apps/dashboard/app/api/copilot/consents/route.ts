import { connection } from "next/server"

import { fetchConsents } from "@/features/copilot/server"
import { requirePermission } from "@/lib/dal"

import { failure } from "../respond"

/**
 * Reads the caller's AI/voice consents on demand when Wappi opens. A Route Handler rather than a Server Action
 * so it runs in parallel with conversation history and never blocks mutations (docs/data-fetching.md §8.1).
 */
export async function GET() {
  await connection()
  const { accessToken } = await requirePermission("account:view")
  try {
    return Response.json(await fetchConsents(accessToken))
  } catch (error) {
    return failure(error)
  }
}
