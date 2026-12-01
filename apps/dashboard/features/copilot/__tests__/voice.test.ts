import { describe, expect, it } from "vitest"

import en from "@/messages/en/copilot.json"
import vi_ from "@/messages/vi/copilot.json"

import { VOICE_SUSPENDED } from "../voice"

describe("voice while suspended", () => {
  it("is off, and says so in both languages", () => {
    expect(VOICE_SUSPENDED).toBe(true)
    for (const m of [vi_, en]) expect(m.voice.suspended).toBeTruthy()
  })

  it("names AstralX as a recipient only in the past", () => {
    for (const m of [vi_, en]) {
      const current = [
        m.consent.wappi.to,
        m.consent.wappi.where,
        m.consent.voice.to,
        m.consent.voice.where,
        m.notice,
      ]
      for (const text of current) expect(text).not.toMatch(/astralx/i)
    }
  })
})
