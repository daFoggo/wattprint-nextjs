import { describe, expect, it } from "vitest"

import type { Action, Reply, Thread } from "../schemas"
import {
  addTurn,
  applyActionResult,
  applyEvent,
  settledFrom,
  statusOf,
  stopLive,
  type AssistantMessage,
} from "../threads"

const answer = (phase: AssistantMessage["phase"]): AssistantMessage => ({
  id: "a",
  role: "assistant",
  phase,
  steps: [],
  text: "",
  feedback: null,
  startedAt: 1000,
})

const reply: Reply = {
  intent: "bill",
  tier: "measured",
  steps: [{ label: "Tính hoá đơn", detail: "tb_bill" }],
  sql: null,
  text: "Kỳ này 10 kWh [1].",
  sources: [{ title: "EVN", url: "https://evn.com.vn" }],
  widgets: [],
  followUps: [],
  actions: [],
  ui_commands: [],
}

describe("applyEvent", () => {
  it("follows a stream from the first step to the stored reply", () => {
    let m = answer("thinking")
    m = applyEvent(
      m,
      { event: "meta", data: { conversation_id: "c", message_id: "m1" } },
      1100
    )
    m = applyEvent(m, { event: "step", data: reply.steps[0]! }, 1200)
    expect([m.id, m.phase, m.steps.length]).toEqual(["m1", "working", 1])
    m = applyEvent(m, { event: "token", data: { text: "Kỳ này " } }, 1300)
    m = applyEvent(m, { event: "token", data: { text: "10 kWh" } }, 1400)
    expect([m.phase, m.text]).toEqual(["streaming", "Kỳ này 10 kWh"])
    m = applyEvent(
      m,
      { event: "done", data: { message_id: "m1", reply } },
      3000
    )
    expect([m.phase, m.text, m.duration, m.reply]).toEqual([
      "done",
      reply.text,
      2000,
      reply,
    ])
  })

  it("keeps what the tools found when the answer fails", () => {
    const m = applyEvent(
      answer("working"),
      {
        event: "error",
        data: { code: "copilot_unavailable", message: "x", reply },
      },
      2000
    )
    expect([m.phase, m.error, m.reply]).toEqual([
      "error",
      "copilot_unavailable",
      reply,
    ])
  })
})

describe("threads", () => {
  const thread = (messages: AssistantMessage[]): Thread => ({
    id: "t",
    updatedAt: 0,
    messages,
  })

  it("is busy while an answer is live", () => {
    expect(statusOf(thread([answer("thinking")]))).toBe("submitted")
    expect(statusOf(thread([answer("streaming")]))).toBe("streaming")
    expect(statusOf(thread([answer("done")]))).toBe("ready")
    // Being fetched: busy, so a question cannot be overwritten when the messages land.
    expect(statusOf({ id: "t", updatedAt: 0 })).toBe("submitted")
    expect(statusOf({ id: "t", updatedAt: 0, failed: true })).toBe("ready")
  })

  it("stops live answers where they stand", () => {
    const [t] = stopLive([thread([answer("streaming"), answer("done")])])
    expect(t!.messages!.map((m) => (m as AssistantMessage).phase)).toEqual([
      "stopped",
      "done",
    ])
  })

  it("puts a new conversation first, titled by its question", () => {
    const old: Thread = { id: "old", updatedAt: 0, messages: [] }
    const next = addTurn(
      [old],
      "new",
      [{ id: "q", role: "user", text: "Hỏi" }, answer("thinking")],
      5
    )
    expect(next.map((t) => [t.id, t.title, t.updatedAt])).toEqual([
      ["new", "Hỏi", 5],
      ["old", undefined, 0],
    ])
  })
})

describe("applyActionResult", () => {
  const action = (id: string, status: string) =>
    ({
      id,
      kind: "start_plan",
      status,
      preview: {},
      expires_at: 0,
    }) as Action
  const follow = action("f", "proposed")

  it("updates the action and adds the proposal its result offers, once", () => {
    const list = [action("a", "proposed")]
    const result = {
      id: "a",
      status: "succeeded",
      result: { plan_id: "p" },
      follow_up: follow,
    } as never
    const once = applyActionResult(list, "a", result)
    expect(once.map((x) => [x.id, x.status])).toEqual([
      ["a", "succeeded"],
      ["f", "proposed"],
    ])
    expect(applyActionResult(once, "a", result)).toHaveLength(2)
  })

  it("leaves other actions alone and clears undo when the result has none", () => {
    const list = [
      { ...action("a", "succeeded"), undo: { until: "x" } } as Action,
      action("b", "proposed"),
    ]
    const out = applyActionResult(list, "a", {
      id: "a",
      status: "undone",
    } as never)
    expect(out[0]).toMatchObject({ status: "undone", undo: null })
    expect(out[1]).toBe(list[1])
  })
})

describe("settledFrom", () => {
  const act = (over = {}) =>
    ({
      id: "a",
      kind: "create_watch",
      status: "proposed",
      preview: { title: "Bill alert", after: "Bill > 5" },
      expires_at: 0,
      ...over,
    }) as Action

  it("names the watch a confirm saved, from the result", () => {
    expect(
      settledFrom(act(), {
        id: "a",
        status: "succeeded",
        result: { watch_id: "w" },
      })
    ).toEqual({
      id: "a",
      kind: "create_watch",
      undone: false,
      ref: "w",
      title: "Bill alert",
      detail: "Bill > 5",
    })
  })

  it("keeps the plan of a stop from the card's target, and marks an undo", () => {
    const stop = act({
      kind: "stop_plan",
      target: { key: "plan.record", params: { id: "p" } },
    })
    expect(settledFrom(stop, { id: "a", status: "succeeded" })?.ref).toBe("p")
    expect(
      settledFrom(act(), {
        id: "a",
        status: "undone",
        result: { watch_id: "w" },
      })?.undone
    ).toBe(true)
  })

  it("says nothing for a refusal, a cancel or a card with no watch or plan", () => {
    expect(settledFrom(act(), { id: "a", status: "failed" })).toBeNull()
    expect(settledFrom(act(), { id: "a", status: "cancelled" })).toBeNull()
    expect(
      settledFrom(act({ kind: "set_theme" }), { id: "a", status: "succeeded" })
    ).toBeNull()
  })
})
