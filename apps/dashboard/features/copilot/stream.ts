import {
  ActionResultSchema,
  ChatEventSchema,
  type ActionResult,
  type ChatEvent,
} from "./schemas"

const KNOWN = new Set<string>(
  ChatEventSchema.options.map((o) => o.shape.event.value)
)
const OPTIONAL = new Set(["action_proposal", "ui_command"])

/** Server-sent events of a fetch body, parsed: `event:` and `data:` lines, a blank line ends one. */
export async function* chatEvents(
  body: ReadableStream<Uint8Array>
): AsyncGenerator<ChatEvent> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""
  for (;;) {
    const { value, done } = await reader.read()
    if (done) return
    buffer += decoder.decode(value, { stream: true })
    let end: number
    while ((end = buffer.indexOf("\n\n")) >= 0) {
      const block = buffer.slice(0, end)
      buffer = buffer.slice(end + 2)
      const fields = Object.fromEntries(
        block
          .split("\n")
          .filter((line) => !line.startsWith(":"))
          .map((line) => {
            const i = line.indexOf(":")
            return [line.slice(0, i), line.slice(i + 1).trimStart()]
          })
      ) as { event?: string; data?: string }
      if (!fields.event || fields.data === undefined) continue
      // An event this client does not know is skipped (a newer backend); so is an action event it cannot read,
      // which must never fail the answer. A core event that does not parse still fails loudly.
      if (!KNOWN.has(fields.event)) continue
      if (OPTIONAL.has(fields.event)) {
        try {
          const parsed = ChatEventSchema.safeParse({
            event: fields.event,
            data: JSON.parse(fields.data),
          })
          if (parsed.success) yield parsed.data
          else console.warn("copilot event dropped", fields.event)
        } catch {
          console.warn("copilot event dropped", fields.event)
        }
        continue
      }
      yield ChatEventSchema.parse({
        event: fields.event,
        data: JSON.parse(fields.data),
      })
    }
  }
}

/**
 * Reads an action's SSE stream (`GET /api/copilot/actions/[id]/events`) until the first valid `action_result`
 * event arrives, ignoring `:` keep-alive comments, unknown events and unknown fields. Returns null if the stream
 * closes without a valid result, so the caller can fall back to refetching the conversation.
 */
export async function actionResultEvent(
  body: ReadableStream<Uint8Array>
): Promise<ActionResult | null> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) return null
      buffer += decoder.decode(value, { stream: true }).replaceAll("\r\n", "\n")
      let end: number
      while ((end = buffer.indexOf("\n\n")) >= 0) {
        const block = buffer.slice(0, end)
        buffer = buffer.slice(end + 2)
        let event: string | undefined
        const dataLines: string[] = []
        for (const line of block.split("\n")) {
          if (!line || line.startsWith(":")) continue
          const i = line.indexOf(":")
          if (i < 0) continue
          const key = line.slice(0, i)
          const val = line.slice(i + 1).trimStart()
          if (key === "event") event = val
          else if (key === "data") dataLines.push(val)
        }
        if (event !== "action_result" || !dataLines.length) continue
        try {
          const parsed = ActionResultSchema.safeParse(
            JSON.parse(dataLines.join("\n"))
          )
          if (parsed.success) {
            await reader.cancel().catch(() => undefined)
            return parsed.data
          }
        } catch {
          // Malformed payload: keep reading or return null on close so the caller refetches.
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}
