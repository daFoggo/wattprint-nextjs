import { connection } from "next/server"
import { z } from "zod"

import { toMessages } from "@/features/copilot/schemas"
import {
  deleteConversation,
  fetchConversation,
  fetchWatchStatuses,
} from "@/features/copilot/server"
import { requireApiPermission } from "@/lib/dal"

import { failure } from "../../respond"

/**
 * Loads one of the caller's stored chats. A Route Handler rather than a Server Action so reads never
 * queue behind mutations (docs/data-fetching.md §8.1).
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await connection()
  const auth = await requireApiPermission("account:view")
  if (auth instanceof Response) return auth
  const { accessToken } = auth
  const id = z.uuid().safeParse((await params).id)
  if (!id.success)
    return Response.json(
      { code: "invalid", detail: "Bad conversation" },
      { status: 422 }
    )
  try {
    const c = await fetchConversation(accessToken, id.data)
    const hasWatch = c.messages.some((m) =>
      m.reply?.widgets.some((w) => w.kind === "watch")
    )
    // The statuses only mark ended watches: when they cannot be read the chat still opens, its watches shown as live
    // (an exception to "a failed read throws", .claude/rules/dashboard-data.md).
    const watches = hasWatch
      ? await fetchWatchStatuses(accessToken).catch((error: unknown) => {
          console.error("copilot: watch statuses unavailable", error)
          return []
        })
      : []
    return Response.json(toMessages(c, watches))
  } catch (error) {
    return failure(error)
  }
}

/**
 * Deletes one of the caller's chats. A Route Handler, not a Server Action: the history commits a delete still in its
 * undo window when the page goes away, and only a `keepalive` fetch outlives the page.
 */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await connection()
  const auth = await requireApiPermission("account:view")
  if (auth instanceof Response) return auth
  const { accessToken } = auth
  const id = z.uuid().safeParse((await params).id)
  if (!id.success)
    return Response.json(
      { code: "invalid", detail: "Bad conversation" },
      { status: 422 }
    )
  try {
    await deleteConversation(accessToken, id.data)
    return new Response(null, { status: 204 })
  } catch (error) {
    return failure(error)
  }
}
