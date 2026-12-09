import { afterEach, describe, expect, it, vi } from "vitest"

import en from "@/messages/en/copilot.json"
import vi_ from "@/messages/vi/copilot.json"

import { encodeWav, MAX_AUDIO, transcribeAudio } from "../voice"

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

describe("a recording sent as WAV", () => {
  it("has a 16 kHz mono 16-bit PCM header and clips the samples", async () => {
    const wav = encodeWav(new Float32Array([0, 1, -1, 2]))
    const view = new DataView(await wav.arrayBuffer())
    expect(wav.type).toBe("audio/wav")
    expect(wav.size).toBe(44 + 4 * 2)
    expect(String.fromCharCode(...new Uint8Array(view.buffer, 0, 4))).toBe(
      "RIFF"
    )
    expect(view.getUint32(24, true)).toBe(16000)
    expect(view.getUint16(22, true)).toBe(1)
    expect(view.getInt16(46, true)).toBe(0x7fff)
    expect(view.getInt16(48, true)).toBe(-0x8000)
    expect(view.getInt16(50, true)).toBe(0x7fff) // 2 clipped to 1
  })
})

describe("the wappi consent", () => {
  it("names OpenRouter and Microsoft and does not say voice is suspended", () => {
    for (const m of [vi_, en]) {
      const { title, description, what, to, where, note } = m.consent.wappi
      expect(to).toMatch(/OpenRouter/)
      expect(to).toMatch(/Microsoft/)
      for (const text of [title, description, what, to, where, note])
        expect(text).not.toMatch(/suspended|tạm ngưng/i)
    }
  })
})
