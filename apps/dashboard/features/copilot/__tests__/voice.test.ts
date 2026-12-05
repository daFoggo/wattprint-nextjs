import { afterEach, describe, expect, it, vi } from "vitest"

import en from "@/messages/en/copilot.json"
import vi_ from "@/messages/vi/copilot.json"

import { MAX_AUDIO, transcribeAudio, VOICE_SUSPENDED } from "../voice"

describe("a recording over the limit", () => {
  afterEach(() => vi.unstubAllGlobals())

  it("is refused in the browser: Vercel would drop it before the route", async () => {
    const fetch = vi.fn()
    vi.stubGlobal("fetch", fetch)
    const audio = new Blob([new Uint8Array(MAX_AUDIO + 1)])
    await expect(transcribeAudio(audio, "vi")).rejects.toMatchObject({
      code: "too_large",
    })
    expect(fetch).not.toHaveBeenCalled()
    expect(vi_.voice.tooLong).toBeTruthy()
  })
})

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
