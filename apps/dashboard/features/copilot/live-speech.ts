// Wappi's voice while the answer is still being written: its sentences are cut from the token stream and voiced
// one request each, in parallel, then joined in order into one audio the voice mode plays. The first sound comes
// about a second after the first sentence, not after the last one.

import { speakPart } from "./voice"

const FIRST_MIN = 20 // characters before the first sentence may go: a short one starts the voice sooner
const REST_MIN = 60 // later ones are longer: each is one paid request and reads better with more around it

/**
 * The sentences of `text` completed after `from`, and where the cut stands now. A stop is . ! ? … followed by
 * a space (so "1.250.000" and "26,5" stay whole) or a line break; a sentence shorter than the minimum waits for
 * the next one. `final` also sends what is left.
 */
export function cutSpeech(
  text: string,
  from: number,
  already: number,
  final = false
) {
  const chunks: string[] = []
  let start = from
  for (let i = from; i < text.length; i++) {
    const c = text[i]
    const next = text[i + 1]
    const stop =
      c === "\n" ||
      (".!?…".includes(c) && (next === undefined ? final : /\s/.test(next)))
    const min = already + chunks.length === 0 ? FIRST_MIN : REST_MIN
    if (stop && text.slice(start, i + 1).trim().length >= min) {
      chunks.push(text.slice(start, i + 1).trim())
      start = i + 1
    }
  }
  const rest = text.slice(start).trim()
  if (final && rest) {
    chunks.push(rest)
    start = text.length
  }
  return { chunks, at: start }
}

/** Where the audio goes: bytes in order, then the end. */
export interface SpeechSink {
  append: (chunk: Uint8Array) => Promise<void>
  end: () => void
}

/**
 * The sentences fed in, voiced as they come: each is requested at once (so the next is ready while one plays) and
 * its bytes are passed to the sink in order. `heard` says whether any sound reached the sink: false when the
 * answer ended or a request failed before the first one, so the caller can read the stored answer instead.
 */
export function createSpeechQueue(
  speak: (text: string, signal: AbortSignal) => Promise<Response>,
  sink: SpeechSink,
  control: AbortController
) {
  const { signal } = control
  let latest = ""
  let cut = 0
  let sent = 0
  let over = false
  let broke = false
  let any = false
  let settle: (heard: boolean) => void = () => {}
  const heard = new Promise<boolean>((resolve) => (settle = resolve))
  let tail: Promise<void> = Promise.resolve()

  const voice = (text: string) => {
    const reply = speak(text, signal).catch(() => null) // asked now, played in turn
    sent++
    tail = tail.then(async () => {
      if (broke) return
      try {
        const res = await reply
        if (!res?.ok || !res.body) throw new Error("no voice")
        const reader = res.body.getReader()
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          if (!value.byteLength) continue
          await sink.append(value)
          if (!any) {
            any = true
            settle(true)
          }
        }
      } catch {
        broke = true // what is left stays unvoiced; the answer is still in the chat
        control.abort() // and the sentences still being voiced are not paid for
        if (!any) settle(false)
      }
    })
  }

  return {
    heard,
    /** The answer so far (all of it, not the new part). */
    feed(text: string) {
      latest = text
      if (over || broke || signal.aborted) return
      const next = cutSpeech(text, cut, sent)
      cut = next.at
      next.chunks.forEach(voice)
    },
    /** The answer is complete: voice what is left, then close the audio. */
    end() {
      if (over) return
      over = true
      if (!broke && !signal.aborted) {
        const next = cutSpeech(latest, cut, sent, true)
        cut = next.at
        next.chunks.forEach(voice)
      }
      void tail.then(() => {
        settle(any)
        // A failure after sound began still closes the audio, so it ends and the session goes on listening.
        if (any && (broke || !signal.aborted)) sink.end()
        if (!any) control.abort() // nothing played: the audio and its blob are let go
      })
    },
  }
}

/**
 * Voice for one answer: feed it the answer as it is written, play `element`. `heard` resolves true once the first
 * sound is queued, false when none came (the caller then reads the stored answer).
 */
export function liveSpeech(lang: string, turn: AbortSignal) {
  // Its own signal: the turn's is not aborted when the listener interrupts or leaves, but the audio stops then.
  const control = new AbortController()
  const stop = () => control.abort()
  turn.addEventListener("abort", stop, { once: true })
  const { element, sink } = createMediaSink(control.signal)
  element.addEventListener("pause", stop, { once: true }) // interrupted, left, or ended
  element.addEventListener("ended", stop, { once: true })
  const queue = createSpeechQueue(
    (text, s) => speakPart(text, lang, s),
    sink,
    control
  )
  return { element, heard: queue.heard, feed: queue.feed, end: queue.end }
}

/** Audio the browser can play as it is appended: Chrome, Edge and Firefox. Safari holds back audio started later. */
export function canPlayLive() {
  return (
    typeof MediaSource !== "undefined" &&
    MediaSource.isTypeSupported("audio/mpeg") &&
    !/^((?!chrome|android).)*safari/i.test(navigator.userAgent)
  )
}

/** An <audio> element fed through Media Source Extensions: what the voice mode plays. */
export function createMediaSink(signal: AbortSignal) {
  const element = new Audio()
  const media = new MediaSource()
  const url = URL.createObjectURL(media)
  element.src = url
  signal.addEventListener("abort", () => URL.revokeObjectURL(url), {
    once: true,
  })
  const buffer = new Promise<SourceBuffer>((resolve) =>
    media.addEventListener(
      "sourceopen",
      () => resolve(media.addSourceBuffer("audio/mpeg")),
      { once: true }
    )
  )
  const idle = (b: SourceBuffer) =>
    b.updating
      ? new Promise<void>((resolve) =>
          b.addEventListener("updateend", () => resolve(), { once: true })
        )
      : Promise.resolve()
  const sink: SpeechSink = {
    append: async (chunk) => {
      const b = await buffer
      await idle(b)
      b.appendBuffer(chunk as BufferSource)
      await idle(b)
    },
    end: () => {
      void buffer.then(idle).then(() => {
        if (media.readyState === "open") media.endOfStream()
      })
    },
  }
  return { element, sink }
}
