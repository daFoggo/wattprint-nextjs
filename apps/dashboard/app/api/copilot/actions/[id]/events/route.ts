import { connection } from "next/server"
import { z } from "zod"

import { streamActionEvents } from "@/features/copilot/server"
import { requireApiPermission } from "@/lib/dal"

import { failure } from "../../../respond"

/**
 * Proxies one action's `action_result` SSE stream from the backend with the session's token.
 * Used after a 409 `action_running` so the card waits for the final state instead of failing.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await connection()
  const auth = await requireApiPermission("account:view")
  if (auth instanceof Response) return auth
  const id = z.uuid().safeParse((await params).id)
  if (!id.success)
    return Response.json(
      { code: "invalid", detail: "Bad action" },
      { status: 422 }
    )
  try {
    const upstream = await streamActionEvents(
      auth.accessToken,
      id.data,
      request.signal
    )
    return new Response(upstream.body, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "X-Accel-Buffering": "no",
      },
    })
  } catch (error) {
    return failure(error)
  }
}
