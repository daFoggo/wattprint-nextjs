import { describe, expect, it, vi } from "vitest"

import { createSpeechQueue, cutSpeech } from "../live-speech"

describe("cutSpeech", () => {
  it("waits for a whole sentence before the first cut", () => {
    expect(cutSpeech("Chào bạn", 0, 0).chunks).toEqual([])
    const r = cutSpeech("Hôm nay bạn dùng 12 kWh. Cao hơn", 0, 0)
    expect(r.chunks).toEqual(["Hôm nay bạn dùng 12 kWh."])
    expect(r.at).toBe("Hôm nay bạn dùng 12 kWh.".length)
  })

  it("does not cut inside numbers", () => {
    const text =
      "Tiền điện là 1.250.000 đồng, tức 26,5 kWh mỗi ngày trong tháng."
    expect(cutSpeech(text, 0, 0).chunks).toEqual([])
    expect(cutSpeech(text, 0, 0, true).chunks).toEqual([text])
  })

  it("holds a short later sentence for the next one and flushes at the end", () => {
    const a = "Điều hòa phòng khách chạy nhiều nhất hôm nay."
    const text = `${a} Ok. Hết.`
    const r = cutSpeech(text, 0, 0)
    expect(r.chunks).toEqual([a])
    const rest = cutSpeech(text, r.at, 1, true)
    expect(rest.chunks).toEqual(["Ok. Hết."])
  })
})

const bytes = (n: number) => new Response(new Uint8Array([n]))

describe("createSpeechQueue", () => {
  it("plays the voiced sentences in order and ends the audio", async () => {
    const got: number[] = []
    let ended = false
    const q = createSpeechQueue(
      async (t) => bytes(t.startsWith("A") ? 1 : 2),
      {
        append: async (c) => void got.push(c[0] as number),
        end: () => (ended = true),
      },
      new AbortController()
    )
    const a = "A".repeat(25) + "."
    const b = "B".repeat(70) + "."
    q.feed(`${a} ${b} tail`)
    q.end()
    expect(await q.heard).toBe(true)
    await new Promise((r) => setTimeout(r, 10))
    expect(got).toEqual([1, 2, 2])
    expect(ended).toBe(true)
  })

  it("reports no sound when the voice fails, so the stored answer is read", async () => {
    const q = createSpeechQueue(
      async () => new Response("no", { status: 503 }),
      { append: async () => {}, end: () => {} },
      new AbortController()
    )
    q.feed("A".repeat(25) + ". ")
    q.end()
    expect(await q.heard).toBe(false)
  })

  it("voices nothing more once it is stopped", async () => {
    const speak = vi.fn(async () => bytes(1))
    const control = new AbortController()
    const q = createSpeechQueue(
      speak,
      { append: async () => {}, end: () => {} },
      control
    )
    q.feed("A".repeat(25) + ". ")
    control.abort() // the listener interrupted or left
    q.feed("A".repeat(25) + ". " + "B".repeat(70) + ". ")
    q.end()
    expect(speak).toHaveBeenCalledTimes(1)
  })

  it("closes the audio when a later sentence fails, so playback ends", async () => {
    let ended = 0
    const q = createSpeechQueue(
      async (t) =>
        t.startsWith("A") ? bytes(1) : new Response("no", { status: 503 }),
      { append: async () => {}, end: () => void ended++ },
      new AbortController()
    )
    q.feed("A".repeat(25) + ". " + "B".repeat(70) + ". ")
    q.end()
    await q.heard
    await new Promise((r) => setTimeout(r, 10))
    expect(ended).toBe(1)
  })

  it("stops the sentences still being voiced when the first one fails", async () => {
    const control = new AbortController()
    const signals: AbortSignal[] = []
    const q = createSpeechQueue(
      async (t, s) => {
        signals.push(s)
        return t.startsWith("A")
          ? new Response("no", { status: 503 })
          : bytes(2)
      },
      { append: async () => {}, end: () => {} },
      control
    )
    q.feed("A".repeat(25) + ". " + "B".repeat(70) + ". ")
    q.end()
    expect(await q.heard).toBe(false)
    expect(signals).toHaveLength(2)
    expect(signals[1]!.aborted).toBe(true)
  })

  it("lets the audio go when the answer ends with nothing voiced", async () => {
    const control = new AbortController()
    const q = createSpeechQueue(
      async () => bytes(1),
      { append: async () => {}, end: () => {} },
      control
    )
    q.feed("  ")
    q.end() // nothing to voice, and the answer is complete
    expect(await q.heard).toBe(false)
    await new Promise((r) => setTimeout(r, 10))
    expect(control.signal.aborted).toBe(true)
  })
})
