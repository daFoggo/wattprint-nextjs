import { afterEach, describe, expect, it, vi } from "vitest"

import {
  ActionResultSchema,
  ChatEventSchema,
  ConversationSchema,
  toMessages,
} from "../schemas"

const done = (url: string) => ({
  event: "done",
  data: {
    message_id: "m",
    reply: {
      intent: "bill",
      tier: "measured",
      steps: [],
      sql: null,
      text: "",
      sources: [{ title: "s", url }],
      widgets: [],
      followUps: [],
    },
  },
})

describe("reply tier", () => {
  it("accepts every tier the backend sends, documents included", () => {
    for (const tier of ["measured", "document", "estimated", "inferred"]) {
      const event = done("/dashboard/bill")
      event.data.reply.tier = tier
      expect(ChatEventSchema.safeParse(event).success).toBe(true)
    }
    const bad = done("/dashboard/bill")
    bad.data.reply.tier = "guess"
    expect(ChatEventSchema.safeParse(bad).success).toBe(false)
  })
})

describe("reply sources", () => {
  it("link only to web pages and the app's own paths", () => {
    expect(
      ChatEventSchema.safeParse(done("https://evn.com.vn/x")).success
    ).toBe(true)
    expect(ChatEventSchema.safeParse(done("/dashboard/bill")).success).toBe(
      true
    )
    expect(ChatEventSchema.safeParse(done("javascript:alert(1)")).success).toBe(
      false
    )
    expect(ChatEventSchema.safeParse(done("//evil.example")).success).toBe(
      false
    )
  })
})

const forecast = {
  kind: "forecast",
  used: 120.5,
  limit: 150,
  kwh: 210,
  vnd: 630000,
}
// One of each kind as stored answers have them (the backend's tests/test_copilot_widgets.py SAMPLES).
const stored = [
  { kind: "devices", slices: [{ id: "d1", label: "Fridge", value: 1.2 }] },
  {
    kind: "compare",
    period: "week",
    data: [{ key: "2026-11-20", current: 9.5, previous: 8 }],
  },
  forecast,
  { kind: "weather", temp: 31, feels: 35, humidity: 70 },
  {
    kind: "plan",
    actions: [
      {
        id: "d1.kettle_fill",
        key: "kettle_fill",
        device: "Kettle",
        params: { share: 30 },
        kwh: 0.96,
        vnd: 5100,
      },
    ],
    kwh: 0.96,
    vnd: 5100,
  },
  { kind: "peers", you: 9.1, median: 7.4, days: 30, homes: 12 },
  { kind: "standby", watts: [80, 82], kwh: 59, vnd: 180000 },
  {
    kind: "links",
    links: [
      { key: "bill", href: "/dashboard/bill" },
      { key: "alerts", href: "/dashboard/alerts" },
    ],
  },
]
const chart = {
  kind: "chart",
  type: "line",
  title: null,
  labels: ["2026-11-13T00:00:00+07:00", "2026-11-14T00:00:00+07:00"],
  series: [
    { label: "Tổng điện năng cả nhà", unit: null, values: [9.74, null] },
  ],
  columns: ["bucket", "total_kwh"],
  rows: [
    ["2026-11-13T00:00:00+07:00", 9.74],
    ["2026-11-14T00:00:00+07:00", null],
  ],
}

const widgetsOf = (widgets: unknown[]) => {
  const event = done("/dashboard/bill")
  event.data.reply.widgets = widgets as never[]
  const parsed = ChatEventSchema.parse(event)
  return parsed.event === "done" ? parsed.data.reply.widgets : []
}

describe("reply widgets", () => {
  afterEach(() => vi.restoreAllMocks())

  it("keeps old stored widgets", () => {
    expect(widgetsOf(stored)).toEqual(stored)
  })

  it("reads a watch widget", () => {
    const watch = {
      kind: "watch",
      id: "w1",
      label: "Tiền điện kỳ này",
      op: "gt",
      threshold: 1000000,
      unit: "vnd",
      value: 640000,
      ends_at: "2026-11-30T17:00:00Z",
    }
    expect(widgetsOf([watch])).toEqual([watch])
  })

  it("reads a plan progress widget, with a verdict this client does not know yet", () => {
    const progress = {
      kind: "plan_progress",
      id: "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b",
      days_measured: 3,
      days_left: 13,
      saved_kwh: 4.2,
      saved_vnd: 12000,
      verdict: "saving",
      target_kwh: 10.5,
      // sent by the backend, not read here: dropped
      end_on: "2026-12-31",
      band_kwh: 2.1,
      target_vnd: 39210,
      extra: "ignored",
    }
    const {
      extra: _a,
      end_on: _b,
      band_kwh: _c,
      target_vnd: _d,
      ...known
    } = progress
    expect(widgetsOf([progress])).toEqual([known])
    expect(widgetsOf([{ ...progress, verdict: "later" }])).toHaveLength(1)
    expect(widgetsOf([{ ...progress, saved_vnd: null }])).toHaveLength(1)
  })

  it("reads a chart widget", () => {
    expect(widgetsOf([chart])).toEqual([chart])
  })

  it("drops only the bad widget", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    expect(
      widgetsOf([{ kind: "alert_card" }, forecast, { ...forecast, used: "x" }])
    ).toEqual([forecast])
    expect(warn).toHaveBeenCalledTimes(2)
  })

  it("drops a 14-day trial plan stored before the plan page took plans over", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {})
    const trial = {
      kind: "plan",
      id: "p1",
      tasks: [{ label: "AC at 26", detail: "..." }],
      kwh: 12,
      vnd: null,
      status: "proposed",
    }
    expect(widgetsOf([trial, forecast])).toEqual([forecast])
  })

  it("drops the bad widget in a stored conversation too", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {})
    const reply = {
      ...done("/x").data.reply,
      widgets: [{ kind: "?" }, forecast],
    }
    const c = ConversationSchema.parse({
      id: "c",
      title: null,
      pinned: false,
      updated_at: "2026-11-20T00:00:00+07:00",
      messages: [
        {
          id: "m",
          role: "assistant",
          content: "",
          reply,
          feedback: null,
          created_at: "2026-11-20T00:00:00+07:00",
        },
      ],
    })
    expect(c.messages[0]?.reply?.widgets).toEqual([forecast])
  })
})

describe("toMessages", () => {
  const watch = (id: string) => ({
    kind: "watch",
    id,
    label: "Tiền điện kỳ này",
    op: "gt",
    threshold: 1000000,
    unit: "vnd",
    value: 640000,
    ends_at: "2026-11-30T17:00:00Z",
  })
  const conversation = ConversationSchema.parse({
    id: "c",
    title: null,
    pinned: false,
    updated_at: "2026-11-20T00:00:00+07:00",
    messages: [
      {
        id: "m",
        role: "assistant",
        content: "",
        reply: {
          ...done("/x").data.reply,
          widgets: [watch("w1"), watch("w2"), watch("w3"), forecast],
        },
        feedback: null,
        created_at: "2026-11-20T00:00:00+07:00",
      },
    ],
  })

  it("marks the watch widgets whose watch has ended", () => {
    const [m] = toMessages(conversation, [
      { id: "w1", status: "fired" },
      { id: "w2", status: "broken" },
    ])
    const widgets = m?.role === "assistant" ? m.reply?.widgets : undefined
    // w2 is broken but still listed on the alerts page; w3 is unknown (newer than the list): both stay live.
    expect(
      widgets?.map((w) => (w.kind === "watch" ? w.ended : w.kind))
    ).toEqual([true, undefined, undefined, "forecast"])
  })

  it("leaves widgets alone without statuses", () => {
    const [m] = toMessages(conversation)
    expect(m?.role === "assistant" && m.reply?.widgets).toEqual(
      conversation.messages[0]?.reply?.widgets
    )
  })
})

describe("reply sent", () => {
  it("is read when present, and absent or null on older answers", () => {
    const sent = { parties: ["openrouter"], data: ["question"], detail: null }
    for (const value of [sent, null, undefined]) {
      const event = done("/dashboard/bill")
      Object.assign(event.data.reply, { sent: value })
      const parsed = ChatEventSchema.parse(event)
      expect(parsed.event === "done" && parsed.data.reply.sent).toEqual(value)
    }
  })
})

describe("reply actions", () => {
  const ID = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"
  const action = {
    id: ID,
    kind: "create_watch",
    status: "proposed",
    preview: { title: "Set an alert" },
    expires_at: "2026-12-18T10:10:00+00:00",
    target: { key: "alerts" },
  }
  const parse = (extra: object) => {
    const event = done("/dashboard/bill")
    Object.assign(event.data.reply, extra)
    return ChatEventSchema.parse(event)
  }

  it("keeps readable actions and drops the ones it cannot read", () => {
    const e = parse({
      actions: [action, { ...action, status: "teleported" }, 3],
      ui_commands: [{ id: ID, kind: "dance" }],
    })
    if (e.event !== "done") throw new Error("not done")
    expect(e.data.reply.actions).toHaveLength(1)
    expect(e.data.reply.actions[0]).toMatchObject({ status: "proposed" })
    expect(e.data.reply.actions[0]?.target?.params).toEqual({})
    expect(e.data.reply.ui_commands).toEqual([])
  })

  it("reads an answer stored before actions existed", () => {
    const e = parse({})
    if (e.event !== "done") throw new Error("not done")
    expect(e.data.reply.actions).toEqual([])
  })

  it("keeps system provenance on a proposal and allows absent or null provenance", () => {
    const e = parse({
      actions: [
        {
          ...action,
          provenance: { source: "system", alert: ID, future_field: true },
        },
        {
          ...action,
          id: "7f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b",
          provenance: null,
        },
        { ...action, id: "8f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b" },
      ],
    })
    if (e.event !== "done") throw new Error("not done")
    expect(e.data.reply.actions[0]?.provenance?.source).toBe("system")
    expect(e.data.reply.actions[1]?.provenance).toBeNull()
    expect(e.data.reply.actions[2]?.provenance).toBeUndefined()
  })
})

describe("action result", () => {
  const ID = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"
  it("carries the proposal it offers, and ignores fields it does not know", () => {
    const r = ActionResultSchema.parse({
      id: ID,
      status: "succeeded",
      resources: ["plan"],
      message: "ok",
      follow_up: {
        id: "7f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b",
        kind: "create_watch",
        status: "proposed",
        preview: { title: "Set a budget" },
        expires_at: "2026-12-18T10:10:00+00:00",
        brand_new: 1,
      },
    })
    expect(r.follow_up?.preview.title).toBe("Set a budget")
    expect(
      ActionResultSchema.parse({ id: ID, status: "cancelled" }).follow_up
    ).toBeUndefined()
  })
})
