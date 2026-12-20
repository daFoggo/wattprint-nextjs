import { ReplyVerdictSchema, TranscriptSchema } from "./schemas"

// Voice goes through the backend, never the browser's speech services.

/** Largest recording sent: a Vercel Function refuses a request body over 4.5 MB. */
export const MAX_AUDIO = 4 * 1024 * 1024

const MIME = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
  "audio/ogg;codecs=opus",
]

export class VoiceError extends Error {
  constructor(readonly code: string) {
    super(code)
  }
}

/** Text of a recording, in the page's language. */
export async function transcribeAudio(
  audio: Blob,
  lang: string,
  signal?: AbortSignal
) {
  if (audio.size > MAX_AUDIO) throw new VoiceError("too_large")
  const wav = await toWav(audio) // whoever recorded it (our mic, Hairline's voice mode)
  if (wav.size > MAX_AUDIO) throw new VoiceError("too_large")
  const res = await fetch(
    `/api/copilot/voice/transcribe?lang=${lang === "en" ? "en" : "vi"}`,
    {
      method: "POST",
      headers: { "Content-Type": wav.type || "audio/webm" },
      body: wav,
      signal,
    }
  )
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      code?: string
    } | null
    throw new VoiceError(body?.code ?? "error")
  }
  return TranscriptSchema.parse(await res.json()).text
}

/** What a spoken reply means for one pending card (voice-confirm.ts acts on it). */
export async function classifyReply(
  transcript: string,
  actionId: string,
  lang: string,
  signal: AbortSignal
) {
  const res = await fetch("/api/copilot/voice/classify-reply", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      transcript,
      action_id: actionId,
      locale: lang === "en" ? "en" : "vi",
    }),
    signal,
  })
  if (!res.ok) throw new VoiceError("classify")
  return ReplyVerdictSchema.parse(await res.json())
}

/** Where Wappi's voice reads a stored answer: an MP3 stream an <audio> plays as it arrives, sentence by sentence. */
export const speechUrl = (messageId: string, lang: string) =>
  `/api/copilot/voice/speech?${new URLSearchParams({ message: messageId, lang: lang === "en" ? "en" : "vi" })}`

const WAV_RATE = 16000

/** 16-bit mono PCM in a WAV container. */
export function encodeWav(samples: Float32Array, rate = WAV_RATE) {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2))
  const text = (at: number, s: string) =>
    [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)))
  text(0, "RIFF")
  view.setUint32(4, 36 + samples.length * 2, true)
  text(8, "WAVEfmt ")
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true) // PCM
  view.setUint16(22, 1, true) // mono
  view.setUint32(24, rate, true)
  view.setUint32(28, rate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  text(36, "data")
  view.setUint32(40, samples.length * 2, true)
  samples.forEach((s, i) => {
    const v = Math.max(-1, Math.min(1, s))
    view.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true)
  })
  return new Blob([view], { type: "audio/wav" })
}

/** The speech model reads WAV, MP4 and Ogg but not the WebM Chrome records: send WAV everywhere. */
async function toWav(recording: Blob) {
  if (recording.type.startsWith("audio/wav")) return recording
  let context: AudioContext | undefined
  try {
    context = new AudioContext({ sampleRate: WAV_RATE })
    const decoded = await context.decodeAudioData(
      await recording.arrayBuffer()
    )
    return encodeWav(decoded.getChannelData(0))
  } catch {
    return recording // the backend answers for a format it cannot read
  } finally {
    void context?.close()
  }
}

/** Some text of the answer being written, voiced: an MP3 stream that starts after its first sentence. */
export const speakPart = (text: string, lang: string, signal: AbortSignal) =>
  fetch("/api/copilot/voice/speak", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, lang: lang === "en" ? "en" : "vi" }),
    signal,
  })

/** A microphone recorder: start, then stop for the recording; cancel drops it. */
export async function record() {
  const mic = await navigator.mediaDevices.getUserMedia({ audio: true })
  const mimeType = MIME.find((m) => MediaRecorder.isTypeSupported(m))
  const recorder = new MediaRecorder(mic, mimeType ? { mimeType } : undefined)
  const chunks: Blob[] = []
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data)
  recorder.start()
  const release = () => mic.getTracks().forEach((t) => t.stop())
  return {
    stop: () =>
      new Promise<Blob>((resolve) => {
        recorder.onstop = () => {
          release()
          resolve(new Blob(chunks, { type: recorder.mimeType }))
        }
        recorder.stop()
      }),
    cancel: () => {
      recorder.onstop = release
      recorder.stop()
    },
  }
}
