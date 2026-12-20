"use client"

import { useEffect, useRef, useState } from "react"
import { useLocale, useTranslations } from "next-intl"

import { IntentButton } from "@/components/shared/intent-button"
import { DitherHorizon } from "@workspace/ui/components/hairline/dither-horizon"
import { useInteractionReducedMotion } from "@workspace/ui/components/hairline/motion"
import {
  useVoiceSession,
  type VoicePhase,
} from "@workspace/ui/components/hairline/voice-session"
import { VoiceTalk } from "@workspace/ui/components/hairline/voice-talk"

import { canPlayLive, liveSpeech } from "../live-speech"
import { MOODS } from "../moods"
import { redact } from "../privacy"
import type { Action } from "../schemas"
import {
  classifyReply,
  speakPart,
  speechUrl,
  transcribeAudio,
  VoiceError,
} from "../voice"
import {
  isGarbage,
  isOpen,
  replyStep,
  voiceCard,
  type Say,
  type Verdict,
} from "../voice-confirm"
import { ActionCard } from "./action-card"
import { useCopilot } from "./copilot-provider"
import { WappiAvatar, useWappiState } from "./wappi-avatar"

// The dither field in the brand green: Wappi's own colour, both themes.
const FIELD = ["var(--chart-1)", "var(--primary)"] as const

/**
 * Voice mode: Hairline's VoiceTalk (its one morphing button: Talk, Send, Thinking, Interrupt; microphone handling and
 * end-of-speech detection) with Wappi where its orb was, over Hairline's DitherHorizon (voice-bar) driven by the same
 * session: the field rises with the microphone or Wappi's voice, and Wappi bobs to its loudness. Each turn also lands
 * in the chat, so nothing said is lost.
 */
export function VoiceMode({
  size,
  onBack,
}: {
  size: number
  onBack: () => void
}) {
  const t = useTranslations("copilot")
  const locale = useLocale()
  const { send, askConsent, runAction, actionsOf, active } = useCopilot()
  const chat = useWappiState()
  // The card the last answer proposed, shown under Wappi; `listen` while the next spoken turn answers it.
  const [card, setCard] = useState<{ messageId: string; actionId: string }>()
  const pending = useRef<{
    messageId: string
    action: Action
    attempt: number
  } | null>(null)

  // A line that cannot be voiced is skipped: what it reports (a done action, say) has already happened.
  const say = async (key: Say, title: string, signal: AbortSignal) => {
    const res = await speakPart(
      t(`voice.confirm.${key}`, { title }),
      locale,
      signal
    ).catch(() => null)
    return res?.ok ? res : undefined
  }

  /** The answer's card, if any: remembered for a spoken reply when one may run it; the sentence that reads it. */
  const readCard = (messageId: string) => {
    const found = voiceCard(actionsOf(messageId))
    pending.current = found?.listen
      ? { messageId, action: found.action, attempt: 0 }
      : null
    setCard(found ? { messageId, actionId: found.action.id } : undefined)
    if (!found) return null
    const { preview } = found.action
    const repeat = preview.repeat
    const title =
      typeof repeat === "boolean"
        ? `${String(preview.title ?? "")}. ${t(repeat ? "actions.repeats" : "actions.firesOnce")}`
        : String(preview.title ?? "")
    return t(found.listen ? "voice.confirm.ask" : "voice.confirm.tapAsk", {
      title,
    })
  }

  /** The question through the chat (so it stays in the history), the answer and its card read in Wappi's voice. */
  const ask = async (question: string, signal: AbortSignal) => {
    // Wappi's voice starts while the answer is still being written (sentence by sentence); where the browser
    // cannot play that, or no sound came, the stored answer is read once it is complete.
    const live = canPlayLive() ? liveSpeech(locale, signal) : null
    let written = ""
    const answer = send(question, (text) => {
      written = text
      live?.feed(text)
    })
      .then((id) => {
        const prompt = id && !signal.aborted ? readCard(id) : null
        if (prompt) live?.feed(`${written}\n${prompt}`) // read on after the answer
        return { id, prompt }
      })
      .finally(() => live?.end())
    if (live && (await live.heard)) return live.element
    const { id, prompt } = await answer
    if (!id || signal.aborted) return
    if (!prompt) return speechUrl(id, locale) // played as it streams in
    // No live voice: the stored answer, then the card's question, as one recording.
    const [stored, asked] = await Promise.all([
      fetch(speechUrl(id, locale), { signal }),
      speakPart(prompt, locale, signal),
    ])
    if (!stored.ok) return asked.ok ? asked : undefined
    const parts = [await stored.blob()]
    if (asked.ok) parts.push(await asked.blob())
    return new Blob(parts, { type: "audio/mpeg" })
  }

  /** A spoken reply to the waiting card; `question` when the reply asks for something else instead. */
  const answerCard = async (
    wait: NonNullable<typeof pending.current>,
    heard: string,
    signal: AbortSignal
  ): Promise<{ question: string } | { speech?: Response }> => {
    const { messageId, action } = wait
    const title = String(action.preview.title ?? "")
    const text = isGarbage(heard)
      ? ""
      : redact(heard, {
          email: t("privacy.labels.email"),
          card: t("privacy.labels.card"),
          id: t("privacy.labels.id"),
          phone: t("privacy.labels.phone"),
          account: t("privacy.labels.account"),
        }).text
    let verdict: Verdict | null = null
    if (text) {
      try {
        // the backend reads a reply of at most 500 characters; a change of mind is still asked whole
        verdict = await classifyReply(
          text.slice(0, 500),
          action.id,
          locale,
          signal
        )
      } catch {
        pending.current = null
        return {
          speech: signal.aborted
            ? undefined
            : await say("leave", title, signal),
        }
      }
    }
    const step = replyStep(verdict, wait.attempt, action.kind)
    if (step.do === "say") {
      if (step.keep) wait.attempt++
      else pending.current = null
      return { speech: await say(step.key, title, signal) }
    }
    pending.current = null
    if (step.do === "modify") {
      // The new proposal replaces this one, so the old card must not stay confirmable.
      await runAction(messageId, action.id, "cancel").catch(() => null)
      return { question: text }
    }
    const refused = await runAction(messageId, action.id, step.do).catch(
      () => "error"
    )
    const now = actionsOf(messageId).find((a) => a.id === action.id)
    const ok = !refused && now?.status !== "failed"
    const done = step.do === "confirm" ? "done" : "cancelled"
    return { speech: await say(ok ? done : "failed", title, signal) }
  }

  // One turn: the recording to text (backend), then a reply to the waiting card or a question. VoiceTalk plays the
  // voice as it streams in and stops it on Interrupt.
  const session = useVoiceSession({
    onTurn: async (audio, { signal }) => {
      const heard = await transcribeAudio(audio, locale, signal).catch(
        (error: unknown) => {
          if (error instanceof VoiceError && error.code === "consent_required")
            askConsent("wappi")
          throw error
        }
      )
      if (!heard || signal.aborted) return
      const wait = pending.current
      // A card tapped meanwhile (or expired) no longer waits for a spoken reply.
      const open =
        wait &&
        isOpen(actionsOf(wait.messageId).find((a) => a.id === wait.action.id))
      if (!open) pending.current = null
      else {
        const reply = await answerCard(wait, heard, signal)
        if (!("question" in reply)) return reply.speech
        return ask(reply.question, signal)
      }
      return ask(heard, signal)
    },
    silence: 700, // the quiet that ends a turn: 900 ms is a long wait before every answer
    continuous: true, // after Wappi finishes, listen again: a conversation, not one press per question
    waitForSpeech: 15000, // hands-free: a longer pause before it gives up and waits for a press
  })
  const faces: Record<VoicePhase, string> = {
    idle: chat,
    starting: MOODS.listening,
    listening: MOODS.listening,
    thinking: chat === MOODS.idle ? MOODS.transcribing : chat, // the words, then the answer's own face
    speaking: MOODS.speaking,
    error: MOODS.failed,
  }
  type LabelKey = Parameters<typeof t>[0]
  const keys = [
    "idle",
    "hold",
    "starting",
    "listening",
    "holding",
    "thinking",
    "speaking",
    "live",
    "end",
    "retry",
    "permission",
    "noMicrophone",
    "noSpeech",
  ] as const
  const labels = Object.fromEntries(
    keys.map((k) => [k, t(`voice.labels.${k}` as LabelKey)])
  )

  // Wappi bobs to the loudness of whoever is talking, read each frame (no re-render).
  const reduced = useInteractionReducedMotion()
  const body = useRef<HTMLSpanElement>(null)
  const { getLevel } = session
  const loud = session.phase === "listening" || session.phase === "speaking"
  useEffect(() => {
    const el = body.current
    if (!el || !loud || reduced) return
    let frame = 0
    const tick = () => {
      const level = Math.min(1, getLevel())
      el.style.transform = `translateY(${-level * 6}px) scale(${1 + level * 0.06})`
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      el.style.transform = ""
    }
  }, [loud, reduced, getLevel])

  // The card as it stands in the chat (a tap or a spoken reply updates it there).
  const shownMessage = card
    ? active?.messages?.find((m) => m.id === card.messageId)
    : undefined
  const shownAction =
    shownMessage?.role === "assistant"
      ? shownMessage.actions?.find((a) => a.id === card?.actionId)
      : undefined
  const shown =
    card && shownAction
      ? { messageId: card.messageId, action: shownAction }
      : null

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-8 text-center">
      <div className="flex max-w-sm flex-col items-center gap-2">
        <h2 className="text-lg font-medium">{t("voice.title")}</h2>
        <p className="text-sm text-muted-foreground">{t("voice.hint")}</p>
      </div>
      <VoiceTalk
        visual={
          <div
            role="img"
            aria-label={t("name")}
            className="relative flex items-center justify-center"
            style={{ width: size, height: size }}
          >
            <DitherHorizon
              state={session.state}
              getLevel={session.getLevel}
              getSpectrum={session.getSpectrum}
              shape="card"
              colors={FIELD}
            />
            <span ref={body} className="relative">
              <WappiAvatar
                size={Math.round(size * 0.56)}
                state={faces[session.phase]}
                live
              />
            </span>
          </div>
        }
        label={t("name")}
        labels={labels}
        session={session}
      />
      {shown ? (
        <div className="w-full max-w-sm text-left">
          <ActionCard
            action={shown.action}
            settled
            onRun={(verb) => runAction(shown.messageId, shown.action.id, verb)}
            onAskAgain={() =>
              void send(
                t("actions.askAgain", {
                  title: String(shown.action.preview.title ?? ""),
                })
              )
            }
          />
        </div>
      ) : null}
      <IntentButton intent="back" onClick={onBack}>
        {t("voice.back")}
      </IntentButton>
    </div>
  )
}
