import { describe, expect, it } from "vitest"

import type { Action } from "../schemas"
import { isGarbage, replyStep, voiceCard, type Verdict } from "../voice-confirm"

const card = (kind: string, status: Action["status"] = "proposed") =>
  ({
    id: kind,
    kind,
    status,
    preview: {},
    expires_at: Date.now() + 600_000,
  }) as Action
const said = (label: Verdict["label"], confidence = 0.95): Verdict => ({
  label,
  confidence,
})

describe("voiceCard", () => {
  it("listens for an answer only to a proposal a spoken yes may run", () => {
    expect(voiceCard([card("create_watch")])).toMatchObject({ listen: true })
    expect(voiceCard([card("delete_watch")])).toMatchObject({ listen: false })
  })

  it("takes the first card still proposed, and none when all are settled", () => {
    const pick = voiceCard([
      card("start_plan", "succeeded"),
      card("start_plan"),
    ])
    expect(pick?.action.status).toBe("proposed")
    expect(voiceCard([card("start_plan", "cancelled")])).toBeNull()
    expect(voiceCard([])).toBeNull()
  })

  it("skips a card whose time is up, though its stored status still says proposed", () => {
    expect(
      voiceCard([{ ...card("start_plan"), expires_at: Date.now() - 1 }])
    ).toBeNull()
  })
})

describe("replyStep", () => {
  it("confirms or cancels on a clear answer", () => {
    expect(replyStep(said("confirm"), 0, "create_watch")).toEqual({
      do: "confirm",
    })
    expect(replyStep(said("cancel"), 1, "create_watch")).toEqual({
      do: "cancel",
    })
    expect(replyStep(said("modify"), 0, "create_watch")).toEqual({
      do: "modify",
    })
  })

  it("asks once more on an unclear or unsure answer, then leaves the card for a tap", () => {
    for (const verdict of [said("unclear"), said("confirm", 0.5), null]) {
      expect(replyStep(verdict, 0, "create_watch")).toEqual({
        do: "say",
        key: "askAgain",
        keep: true,
      })
      expect(replyStep(verdict, 1, "create_watch")).toEqual({
        do: "say",
        key: "leave",
        keep: false,
      })
    }
  })

  it("never runs a spoken yes for what cannot be undone", () => {
    const tap = { do: "say", key: "tap", keep: false }
    expect(replyStep(said("needs_tap"), 0, "create_watch")).toEqual(tap)
    expect(replyStep(said("confirm", 1), 0, "delete_watch")).toEqual(tap)
  })
})

describe("isGarbage", () => {
  it("is true for a take with no letter or digit in any script", () => {
    expect(isGarbage(" ... ")).toBe(true)
    expect(isGarbage("ừ")).toBe(false)
    expect(isGarbage("2")).toBe(false)
  })
})
