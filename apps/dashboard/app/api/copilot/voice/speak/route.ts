import { connection } from "next/server"
import { z } from "zod"

import { speak } from "@/features/copilot/server"
import { requireApiPermission } from "@/lib/dal"

import { failure, jsonOf, readLimited, tooLarge } from "../../respond"

const Body = z
  .object({
    text: z.string().min(1).max(1500),
    lang: z.enum(["vi", "en"]),
  })
  .strict()

/**
 * A sentence or two of the answer being written, read aloud as an MP3 stream: the voice starts before the answer
 * ends. Stopping the audio ends this request, which stops the backend voicing the rest.
 */
export async function POST(request: Request) {
  await connection()
  const auth = await requireApiPermission("account:view")
  if (auth instanceof Response) return auth
  const { accessToken } = auth
  const raw = await readLimited(request, 16_384) // at most 1500 characters of text
  if (!raw) return tooLarge()
  const body = Body.safeParse(jsonOf(raw))
  if (!body.success)
    return Response.json(
      { code: "invalid", detail: "Bad text" },
      { status: 422 }
    )
  try {
    const upstream = await speak(accessToken, body.data, request.signal)
    return new Response(upstream.body, {
      headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" },
    })
  } catch (error) {
    return failure(error)
  }
}
