import { describe, expect, it } from "vitest"

import { actionResultEvent, chatEvents } from "../stream"

const body = (...pieces: string[]) =>
  new ReadableStream<Uint8Array>({
    start(c) {
      for (const p of pieces) c.enqueue(new TextEncoder().encode(p))
      c.close()
    },
  })

const ID = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"
const PROPOSAL = {
  id: ID,
  kind: "set_notification_preference",
  tier: 2,
  status: "proposed",
  args: { field: "notify_anomaly", enabled: true },
  args_hash: "h",
  preview: { title: "Anomaly alerts", before: "Off", after: "On" },
  expires_at: "2026-12-18T10:10:00+00:00",
  target: { key: "settings.notifications", params: {} },
}

describe("chatEvents", () => {
  it("parses events split anywhere, skipping comments", async () => {
    const events = []
    for await (const e of chatEvents(
      body(
        ": ping\n\nevent: token\nda",
        'ta: {"text": "Kỳ "}\n\nevent: token\ndata: {"text": "này"}\n',
        '\nevent: step\ndata: {"label": "a", "detail": "b"}\n\n'
      )
    ))
      events.push(e)
    expect(events).toEqual([
      { event: "token", data: { text: "Kỳ " } },
      { event: "token", data: { text: "này" } },
      { event: "step", data: { label: "a", detail: "b" } },
    ])
  })

  it("fails loudly on a core event that does not parse", async () => {
    const read = async () => {
      for await (const _ of chatEvents(
        body('event: token\ndata: {"txt": 1}\n\n')
      ))
        void _
    }
    await expect(read()).rejects.toThrow()
  })

  it("ignores events it does not know and action events it cannot read", async () => {
    const events = []
    for await (const e of chatEvents(
      body(
        'event: future_thing\ndata: {"x": 1}\n\n',
        'event: action_proposal\ndata: {"id": 5}\n\n',
        "event: ui_command\ndata: not json\n\n",
        'event: token\ndata: {"text": "ok"}\n\n'
      )
    ))
      events.push(e)
    expect(events).toEqual([{ event: "token", data: { text: "ok" } }])
  })

  it("parses an action proposal and a ui command", async () => {
    const events = []
    for await (const e of chatEvents(
      body(
        `event: action_proposal\ndata: ${JSON.stringify(PROPOSAL)}\n\n`,
        `event: ui_command\ndata: ${JSON.stringify({ id: ID, kind: "set_theme", value: "dark", auto: false })}\n\n`
      )
    ))
      events.push(e)
    expect(events.map((e) => e.event)).toEqual([
      "action_proposal",
      "ui_command",
    ])
    expect(events[0]?.data).toMatchObject({ id: ID, status: "proposed" })
  })
})

describe("actionResultEvent", () => {
  it("waits past keep-alive lines and unknown events, and ignores unknown fields", async () => {
    const result = await actionResultEvent(
      body(
        ": waiting\n\n",
        'event: other\ndata: {"x": 1}\n\n',
        ": waiting\n\n",
        `event: action_result\ndata: ${JSON.stringify({
          id: ID,
          status: "succeeded",
          result: { plan_id: ID },
          resources: ["plan"],
          message: "ok",
          future_field: 42,
        })}\n\n`
      )
    )
    expect(result).toEqual({
      id: ID,
      status: "succeeded",
      result: { plan_id: ID },
    })
  })

  it("returns null when the stream ends without a valid action_result", async () => {
    expect(await actionResultEvent(body(": waiting\n\n"))).toBeNull()
    expect(
      await actionResultEvent(body("event: action_result\ndata: bad json\n\n"))
    ).toBeNull()
  })
})
