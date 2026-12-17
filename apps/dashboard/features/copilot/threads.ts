import type { Settled } from "@/lib/settled-actions"
import type {
  Action,
  ActionResult,
  ChatEvent,
  Message,
  Phase,
  Thread,
} from "./schemas"

export type Status = "ready" | "submitted" | "streaming"
export type AssistantMessage = Extract<Message, { role: "assistant" }>

const LIVE = new Set<Phase>(["thinking", "working", "streaming"])

const isLive = (m: Message) => m.role === "assistant" && LIVE.has(m.phase)

/** Whether the thread's last answer is still being worked out (submitted), written (streaming), or neither (ready). */
export function statusOf(thread?: Thread): Status {
  // Still fetching its messages: a question now would be overwritten when they land.
  if (thread && !thread.messages && !thread.failed) return "submitted"
  const live = thread?.messages?.find(isLive)
  if (live?.role !== "assistant") return "ready"
  return live.phase === "streaming" ? "streaming" : "submitted"
}

/** Every answer still coming, in any thread, marked stopped where it stands. */
export const stopLive = (threads: Thread[]): Thread[] =>
  threads.map((th) =>
    th.messages?.some(isLive)
      ? {
          ...th,
          messages: th.messages.map((m) =>
            isLive(m) ? { ...m, phase: "stopped" as const } : m
          ),
        }
      : th
  )

/**
 * Merges fetched conversation summaries with locally held messages, pinned first then newest first,
 * so a proactive system conversation created on the backend shows at the top of the list.
 */
export function mergeThreads(held: Thread[], list: Thread[]): Thread[] {
  const byId = new Map(held.map((h) => [h.id, h]))
  const merged = [
    ...held.filter((h) => !list.some((l) => l.id === h.id)),
    ...list.map((l) => ({
      ...l,
      messages: byId.get(l.id)?.messages,
    })),
  ]
  return merged.sort(
    (a, b) =>
      Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) ||
      (b.updatedAt ?? 0) - (a.updatedAt ?? 0)
  )
}

/** A question and its answer appended to the thread, or to a new one (titled by the question) put first. */
export function addTurn(
  threads: Thread[],
  threadId: string,
  turn: [question: Message & { role: "user" }, answer: Message],
  now: number
): Thread[] {
  if (!threads.some((th) => th.id === threadId))
    return [
      { id: threadId, title: turn[0].text, updatedAt: now, messages: turn },
      ...threads,
    ]
  return threads.map((th) =>
    th.id === threadId
      ? { ...th, updatedAt: now, messages: [...(th.messages ?? []), ...turn] }
      : th
  )
}

/** One message of one thread replaced by `change(message)`. */
export const updateMessage = (
  threads: Thread[],
  threadId: string,
  messageId: string,
  change: (message: Message) => Message
): Thread[] =>
  threads.map((th) =>
    th.id === threadId
      ? {
          ...th,
          messages: th.messages?.map((m) =>
            m.id === messageId ? change(m) : m
          ),
        }
      : th
  )

/** The answer after one event of its stream (`meta` names the thread and is handled by the caller). */
export function applyEvent(
  m: AssistantMessage,
  e: ChatEvent,
  now: number
): AssistantMessage {
  const took = m.startedAt ? now - m.startedAt : undefined
  switch (e.event) {
    case "meta":
      return { ...m, id: e.data.message_id }
    case "step":
      return { ...m, phase: "working", steps: [...m.steps, e.data] }
    case "token":
      return { ...m, phase: "streaming", text: m.text + e.data.text }
    case "action_proposal":
      return { ...m, actions: [...(m.actions ?? []), e.data] }
    case "ui_command":
      return { ...m, uiCommands: [...(m.uiCommands ?? []), e.data] }
    case "done":
      return {
        ...m,
        fresh: true,
        // The stored reply is the whole truth; the events only came first.
        actions: e.data.reply.actions.length ? e.data.reply.actions : m.actions,
        uiCommands: e.data.reply.ui_commands.length
          ? e.data.reply.ui_commands
          : m.uiCommands,
        id: e.data.message_id,
        phase: "done",
        reply: e.data.reply,
        text: e.data.reply.text,
        steps: e.data.reply.steps,
        duration: took,
      }
    case "error":
      return {
        ...m,
        phase: "error",
        error: e.data.code,
        reply: e.data.reply ?? undefined,
        duration: took,
      }
  }
}

/**
 * The answer's actions after a confirm, cancel or undo: the action takes the result's status, and the proposal the
 * result offers (a budget after a plan starts) is added once, as a card of its own.
 */
export function applyActionResult(
  actions: Action[],
  actionId: string,
  r: ActionResult
): Action[] {
  const next = actions.map((a) =>
    a.id === actionId
      ? {
          ...a,
          status: r.status,
          result: r.result ?? a.result,
          undo: r.undo ?? null,
          target: r.target ?? a.target,
          error: r.error ?? null,
        }
      : a
  )
  const offer = r.follow_up
  return offer && !next.some((a) => a.id === offer.id) ? [...next, offer] : next
}

const SETTLED_KINDS = [
  "create_watch",
  "cancel_watch",
  "start_plan",
  "stop_plan",
]

/**
 * What the page behind the chat should show of a card that just went through (see `lib/settled-actions`): null for
 * a refusal, a cancel, a kind no page lists, or a result that names no watch or plan.
 */
export function settledFrom(action: Action, r: ActionResult): Settled | null {
  if (!SETTLED_KINDS.includes(action.kind)) return null
  if (r.status !== "succeeded" && r.status !== "undone") return null
  const got = { ...action.result, ...r.result }
  const params = (r.target ?? action.target)?.params ?? {}
  const id = (v: unknown) => (typeof v === "string" ? v : null)
  const ref =
    id(got.watch_id) ?? id(got.plan_id) ?? id(params.id) ?? id(params.watch)
  if (!ref) return null
  const text = (v: unknown) => (typeof v === "string" ? v : null)
  return {
    id: action.id,
    kind: action.kind,
    undone: r.status === "undone",
    ref,
    title: text(action.preview.title) ?? "",
    detail: text(action.preview.after),
  }
}
