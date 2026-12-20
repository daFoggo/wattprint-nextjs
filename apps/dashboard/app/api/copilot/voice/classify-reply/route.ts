import { connection } from "next/server"
import { z } from "zod"

import { classifyReply } from "@/features/copilot/server"
import { requireApiPermission } from "@/lib/dal"

import { failure, jsonOf, readLimited, tooLarge } from "../../respond"

const Body = z
  .object({
    transcript: z.string().trim().min(1).max(500),
    action_id: z.uuid(),
    locale: z.enum(["vi", "en"]),
  })
  .strict()

/** What a spoken reply means for one pending card in voice mode. The backend runs nothing: the page confirms itself. */
export async function POST(request: Request) {
  await connection()
  const auth = await requireApiPermission("account:view")
  if (auth instanceof Response) return auth
  const raw = await readLimited(request, 4096) // 500 characters of text and an id
  if (!raw) return tooLarge()
  const body = Body.safeParse(jsonOf(raw))
  if (!body.success)
    return Response.json(
      { code: "invalid", detail: "Bad reply" },
      { status: 422 }
    )
  try {
    return Response.json(await classifyReply(auth.accessToken, body.data))
  } catch (error) {
    return failure(error)
  }
}
