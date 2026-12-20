import type { Action } from "./schemas"

// A spoken answer to one of Wappi's cards in voice mode, as the app does it (wattprint-expo
// features/copilot/voice/confirm-by-voice.ts): read the card, take one reply, ask once more if it was unclear, then
// leave the card for a tap.

/** A `confirm` below this confidence counts as unclear. */
export const CONFIRM_AT = 0.8

/**
 * Proposals a spoken yes may run: the ones the server can undo. The server also downgrades the label; this gate
 * stays so a wrong label can never run a delete.
 */
const VOICE_UNDOABLE: ReadonlySet<string> = new Set([
  "create_watch",
  "set_notification_preference",
  "start_plan",
])

export type Verdict = {
  label: "confirm" | "cancel" | "modify" | "unclear" | "needs_tap"
  confidence: number
  modify_hint?: string | null
}

export type Say =
  | "ask"
  | "askAgain"
  | "tap"
  | "leave"
  | "done"
  | "cancelled"
  | "failed"
  | "tapAsk"

/** Still answerable: proposed and inside its time. The stored status stays "proposed" after it runs out. */
export const isOpen = (action: Action | undefined) =>
  action?.status === "proposed" && Date.now() < action.expires_at

/** The card an answer leaves to answer: its first one still open. `listen`: a spoken yes may run it. */
export function voiceCard(actions: Action[]) {
  const action = actions.find(isOpen)
  return action ? { action, listen: VOICE_UNDOABLE.has(action.kind) } : null
}

export type Step =
  | { do: "confirm" | "cancel" | "modify" }
  | { do: "say"; key: Say; keep: boolean }

/**
 * What one spoken reply does to the card on try `attempt` (0, then 1). `verdict` null: no words were heard. `keep`:
 * the card still waits for a spoken reply.
 */
export function replyStep(
  verdict: Verdict | null,
  attempt: number,
  kind: string
): Step {
  const unclear: Step = attempt
    ? { do: "say", key: "leave", keep: false }
    : { do: "say", key: "askAgain", keep: true }
  switch (verdict?.label) {
    case "confirm":
      if (!VOICE_UNDOABLE.has(kind))
        return { do: "say", key: "tap", keep: false }
      return verdict.confidence < CONFIRM_AT ? unclear : { do: "confirm" }
    case "cancel":
    case "modify":
      return { do: verdict.label }
    case "needs_tap":
      return { do: "say", key: "tap", keep: false }
    default:
      return unclear
  }
}

/** No letter or digit in any script: silence, breath or punctuation from the recogniser. */
export const isGarbage = (text: string) => !/[\p{L}\p{N}]/u.test(text)
