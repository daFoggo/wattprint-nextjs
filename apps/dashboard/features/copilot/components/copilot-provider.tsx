"use client"

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { useLocale } from "next-intl"
import { useStore } from "zustand"

import { DASHBOARD_PATH } from "@/config/routes"
import { useRouter } from "@/i18n/navigation"

import {
  deleteConversationsAction,
  rateAnswerAction,
  runWappiAction,
  setConsentAction,
  updateConversationAction,
} from "../actions"
import type { Action, ActionResult, Message, Purpose, Thread } from "../schemas"
import {
  createCopilotStore,
  type Consents,
  type CopilotStoreApi,
  type Reaction,
} from "../store"
import { clearSettled, settle } from "@/lib/settled-actions"

import { actionResultEvent, chatEvents } from "../stream"
import {
  addTurn,
  applyActionResult,
  applyEvent,
  mergeThreads,
  settledFrom,
  statusOf,
  stopLive,
  updateMessage,
  type AssistantMessage,
  type Status,
} from "../threads"
import { ConsentDialog } from "./consent-dialog"

export type { Reaction }

type CopilotState = {
  threads: Thread[]
  /** False until the history has been fetched; "failed" when it could not be. */
  loaded: boolean | "failed"
  /** The open conversation; undefined is a new, empty one. */
  active?: Thread
  status: Status
  reaction?: Reaction
  /** Ask; resolves with the stored answer's id once it is done (null if it failed or was stopped). */
  /** `onText` gets the answer so far on each token: voice mode reads it aloud as it is written. */
  send: (
    text: string,
    onText?: (answerSoFar: string) => void
  ) => Promise<string | null>
  stop: () => void
  /** Confirm, cancel or undo a proposal of an answer; resolves with the backend's refusal code, or null when it went through. */
  runAction: (
    messageId: string,
    actionId: string,
    verb: "confirm" | "cancel" | "undo"
  ) => Promise<string | null>
  /** The cards of an answer in the open conversation as they stand now (read at call time, not at render). */
  actionsOf: (messageId: string) => Action[]
  select: (id?: string) => void
  loadThreads: () => void
  rename: (id: string, title: string) => void
  remove: (id: string) => void
  pin: (id: string, pinned: boolean) => void
  rate: (
    messageId: string,
    value: "up" | "down" | null,
    shareContent?: boolean
  ) => void
  /** What the user has agreed to; undefined until read. */
  consents?: Consents
  /** The consents could not be read: not the same as "not agreed". */
  consentsFailed: boolean
  loadConsents: () => void
  /** Open the invite for a purpose; `then` runs once the user agrees. */
  askConsent: (purpose: Purpose, then?: () => void) => void
  /** Record a yes or no; the chat follows it at once. */
  saveConsent: (purpose: Purpose, granted: boolean) => Promise<void>
  /** Delete all my conversations here, then forget the ones held. */
  deleteAll: () => Promise<void>
  react: (reaction: Reaction) => void
}

/** The side panel's state, apart from the chat's: what reads only this (the sidebar entry, the header button) does
 * not re-render with every word of a streaming answer. */
type PanelState = {
  panelOpen: boolean
  setPanelOpen: (open: boolean) => void
  /** The last dashboard page the panel sat beside: where "Back to the side panel" returns from Wappi's page. */
  returnToRef: React.RefObject<string>
  /** The header's "Ask Wappi" button: focus goes back to it when the panel closes. */
  toggleRef: React.RefObject<HTMLButtonElement | null>
}

const StoreContext = createContext<CopilotStoreApi | null>(null)

/**
 * Tells the store who is signed in (rendered under the dashboard layout from the session). The shell cannot await the
 * session, so the store is not keyed by remounting: a different user id empties it instead (store.adoptUser).
 */
export function CopilotUser({ userId }: { userId: string }) {
  const store = use(StoreContext)
  if (!store) throw new Error("CopilotUser must sit inside CopilotProvider")
  const adoptUser = useStore(store, (s) => s.adoptUser)
  useEffect(() => adoptUser(userId), [adoptUser, userId])
  return null
}

const CopilotContext = createContext<CopilotState | null>(null)
const PanelContext = createContext<PanelState | null>(null)

export function useCopilot() {
  const state = use(CopilotContext)
  if (!state) throw new Error("useCopilot must sit inside CopilotProvider")
  return state
}

export function usePanel() {
  const state = use(PanelContext)
  if (!state) throw new Error("usePanel must sit inside CopilotProvider")
  return state
}

const id = () => crypto.randomUUID()
export const NEW = "new:" // a conversation the backend has not named yet

/** The backend's error code of a failed request ({ code } from the route handler). */
async function codeOf(res: Response) {
  const body = (await res.json().catch(() => null)) as { code?: string } | null
  return body?.code ?? "error"
}

/** Reads JSON from an internal copilot GET Route Handler; rejects on HTTP errors or expired-session redirects. */
async function readJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, {
    signal,
    cache: "no-store",
    redirect: "manual",
  })
  if (!res.ok || res.type === "opaqueredirect") {
    throw new Error(`Read failed (${url}): ${res.status || "redirect"}`)
  }
  return (await res.json()) as T
}

/**
 * Wappi's conversations, shared by the side panel, the full page and their triggers (one provider in the dashboard
 * layout, so a chat continues when the panel expands into the page). Answers stream from the backend through
 * /api/copilot/chat; on-demand reads use GET /api/copilot/* Route Handlers; names, pins, ratings and consent writes
 * are Server Actions.
 */
export function CopilotProvider({ children }: { children: React.ReactNode }) {
  const locale = useLocale()
  // The chat's data lives in a per-provider Zustand store (docs/client-state.md); fetching and streaming stay here.
  const [store] = useState(createCopilotStore)
  const threads = useStore(store, (s) => s.threads)
  const loaded = useStore(store, (s) => s.loaded)
  const activeId = useStore(store, (s) => s.activeId)
  const reaction = useStore(store, (s) => s.reaction)
  const consents = useStore(store, (s) => s.consents)
  const asking = useStore(store, (s) => s.asking)
  const consentsFailed = useStore(store, (s) => s.consentsFailed)
  const setThreads = useStore(store, (s) => s.setThreads)
  const setLoaded = useStore(store, (s) => s.setLoaded)
  const setActiveId = useStore(store, (s) => s.setActiveId)
  const setReaction = useStore(store, (s) => s.setReaction)
  const setConsents = useStore(store, (s) => s.setConsents)
  const setAsking = useStore(store, (s) => s.setAsking)
  const setConsentsFailed = useStore(store, (s) => s.setConsentsFailed)
  const [panelOpen, setPanelOpen] = useState(false)
  const consentsRef = useRef(false)
  const returnToRef = useRef(DASHBOARD_PATH)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const abortRef = useRef<AbortController>(undefined)
  const loadingRef = useRef(false)
  const readsRef = useRef(new Set<AbortController>()) // history and consent reads in flight
  const router = useRouter()
  const reactTimer = useRef<number>(undefined)

  // Another user signed in: the store emptied itself, so what was read for the last one is read again.
  useEffect(
    () =>
      store.subscribe((s, prev) => {
        if (prev.userId === undefined || prev.userId === s.userId) return
        abortRef.current?.abort()
        readsRef.current.forEach((c) => c.abort()) // a late answer of the last user must not land here
        readsRef.current.clear()
        consentsRef.current = false
        loadingRef.current = false
        clearSettled() // what one user just did is not the next one's to see
      }),
    [store]
  )

  const active = threads.find((th) => th.id === activeId)
  const status = statusOf(active)

  const stop = useCallback(() => {
    abortRef.current?.abort()
    setThreads(stopLive)
  }, [setThreads])

  useEffect(
    () => () => {
      abortRef.current?.abort()
      window.clearTimeout(reactTimer.current)
    },
    []
  )

  const loadThreads = useCallback(() => {
    if (loadingRef.current) return
    loadingRef.current = true
    const ctl = new AbortController()
    readsRef.current.add(ctl)
    readJson<Thread[]>("/api/copilot/conversations", ctl.signal)
      .then((list) => {
        if (ctl.signal.aborted) return
        // Keep what this session already holds (a conversation open or just asked), newest first.
        setThreads((held) => mergeThreads(held, list))
        setLoaded(true)
      })
      .catch((error) => {
        if (ctl.signal.aborted) return
        console.error(error)
        setLoaded("failed")
      })
      .finally(() => {
        readsRef.current.delete(ctl)
        if (!ctl.signal.aborted) loadingRef.current = false
      })
  }, [setLoaded, setThreads])

  const askConsent = useCallback(
    (purpose: Purpose, then?: () => void) => setAsking({ purpose, then }),
    [setAsking]
  )

  // Read once, when a chat first shows: Wappi's invite opens by itself then, if not agreed yet.
  const loadConsents = useCallback(() => {
    if (consentsRef.current) return
    consentsRef.current = true
    setConsentsFailed(false)
    const ctl = new AbortController()
    readsRef.current.add(ctl)
    readJson<{ purpose: Purpose; granted: boolean }[]>(
      "/api/copilot/consents",
      ctl.signal
    )
      .then((list) => {
        if (ctl.signal.aborted) return
        const read: Consents = Object.fromEntries(
          list.map((c) => [c.purpose, c.granted])
        )
        setConsents(read)
        if (!read.wappi) askConsent("wappi")
      })
      .catch((error) => {
        if (ctl.signal.aborted) return
        // Unknown, so nothing is sent; the next chat that shows (or "retry") reads again.
        console.error(error)
        consentsRef.current = false
        setConsentsFailed(true)
      })
      .finally(() => readsRef.current.delete(ctl))
  }, [askConsent, setConsents, setConsentsFailed])

  const saveConsent = async (purpose: Purpose, granted: boolean) => {
    await setConsentAction(purpose, granted)
    // Not read yet: leave it unread, a partial list would look like "not agreed" for the others.
    setConsents((all) => all && { ...all, [purpose]: granted })
  }

  const deleteAll = async () => {
    stop()
    await deleteConversationsAction()
    setThreads([])
    setActiveId(undefined)
  }

  const agree = async () => {
    if (!asking) return
    const { purpose, then } = asking
    await saveConsent(purpose, true)
    setAsking(undefined)
    then?.()
  }

  const react = useCallback(
    (r: Reaction) => {
      window.clearTimeout(reactTimer.current)
      setReaction(r)
      reactTimer.current = window.setTimeout(() => setReaction(undefined), 2600)
    },
    [setReaction]
  )

  const send = async (
    text: string,
    onText?: (answerSoFar: string) => void
  ): Promise<string | null> => {
    // Every way of asking (composer, suggestion, follow-up, voice) passes here: nothing leaves before the yes.
    if (!consents?.wappi) return null
    // A question while an answer comes (a follow-up, a voice turn) stops that answer rather than being dropped.
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    let threadId = active?.id ?? `${NEW}${id()}`
    let answerId = id()
    const answer: AssistantMessage = {
      id: answerId,
      role: "assistant",
      phase: "thinking",
      steps: [],
      text: "",
      feedback: null,
      startedAt: Date.now(),
    }
    setThreads((all) =>
      addTurn(
        stopLive(all),
        threadId,
        [{ id: id(), role: "user", text }, answer],
        Date.now()
      )
    )
    setActiveId(threadId)
    const change = (fn: (m: AssistantMessage) => AssistantMessage) =>
      setThreads((all) =>
        updateMessage(all, threadId, answerId, (m) =>
          m.role === "assistant" ? fn(m) : m
        )
      )
    try {
      const res = await fetch("/api/copilot/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversation_id: threadId.startsWith(NEW) ? undefined : threadId,
          question: text,
          lang: locale === "en" ? "en" : "vi",
          // This client shows Wappi's proposals as cards: it may be offered the tools that write.
          capabilities: ["actions_v1"],
        }),
        signal: controller.signal,
        redirect: "manual", // an ended session redirects to /auth/expired: say so, never POST there
      })
      // An expired session is a 401 from the route handler or a redirect to an HTML page: neither is a stream.
      const stream = res.headers
        .get("content-type")
        ?.startsWith("text/event-stream")
      if (!res.ok || !res.body || !stream) {
        const code =
          res.ok || res.status === 401 || res.type === "opaqueredirect"
            ? "session"
            : await codeOf(res)
        change((m) => ({ ...m, phase: "error", error: code }))
        if (code === "consent_required") {
          setConsents((all) => ({ ...all, wappi: false }))
          askConsent("wappi")
        }
        return null
      }
      let final: string | null = null
      let ended = false
      let written = ""
      for await (const event of chatEvents(res.body)) {
        if (event.event === "token") onText?.((written += event.data.text))
        if (event.event === "meta") {
          // The backend names the conversation and the answer: follow its ids from here on.
          const was = threadId
          const named = event.data.conversation_id
          setThreads((all) =>
            all.map((th) => (th.id === was ? { ...th, id: named } : th))
          )
          setActiveId((current) => (current === was ? named : current))
          threadId = named
        }
        const before = answerId
        if (event.event === "meta" || event.event === "done")
          answerId = event.data.message_id
        setThreads((all) =>
          updateMessage(all, threadId, before, (m) =>
            m.role === "assistant" ? applyEvent(m, event, Date.now()) : m
          )
        )
        if (event.event === "done") {
          final = event.data.message_id
          react("answered")
        }
        if (event.event === "done" || event.event === "error") ended = true
      }
      // The stream closed without its last word (the server went away): say so, never spin.
      if (!ended) change((m) => ({ ...m, phase: "error", error: "network" }))
      return final
    } catch (error) {
      if (controller.signal.aborted) return null // stopped: stopLive marked it
      console.error(error)
      change((m) => ({ ...m, phase: "error", error: "network" }))
      return null
    }
  }

  // Memoized so the sidebar entry and header button, which read only this, skip the chat's re-renders while an answer streams.
  const panel = useMemo<PanelState>(
    () => ({ panelOpen, setPanelOpen, returnToRef, toggleRef }),
    [panelOpen]
  )

  const setThread = useCallback(
    (threadId: string, patch: Partial<Thread>) =>
      setThreads((all) =>
        all.some((th) => th.id === threadId)
          ? all.map((th) => (th.id === threadId ? { ...th, ...patch } : th))
          : [{ id: threadId, updatedAt: Date.now(), ...patch }, ...all]
      ),
    [setThreads]
  )

  /** A history change the backend refused: show its list again rather than one it does not hold. */
  const resync = (error: unknown) => {
    console.error(error)
    loadingRef.current = false
    loadThreads()
  }

  /**
   * Waits for an already-running action's `action_result` SSE event; if the stream fails, closes without a
   * result, or still reports `executing`, falls back to refetching the conversation so the card never spins forever.
   */
  const waitActionResult = async (
    threadId: string,
    actionId: string
  ): Promise<
    | { kind: "result"; result: ActionResult }
    | { kind: "refetched"; running: boolean }
    | null
  > => {
    const ctl = new AbortController()
    readsRef.current.add(ctl)
    try {
      const res = await fetch(
        `/api/copilot/actions/${encodeURIComponent(actionId)}/events`,
        { signal: ctl.signal, cache: "no-store", redirect: "manual" }
      )
      const isStream = res.headers
        .get("content-type")
        ?.startsWith("text/event-stream")
      if (res.ok && res.body && isStream) {
        const result = await actionResultEvent(res.body)
        if (result && result.status !== "executing")
          return { kind: "result", result }
      }
    } catch {
      if (ctl.signal.aborted) return null
    } finally {
      readsRef.current.delete(ctl)
    }
    const refetchCtl = new AbortController()
    readsRef.current.add(refetchCtl)
    try {
      const messages = await readJson<Message[]>(
        `/api/copilot/conversations/${encodeURIComponent(threadId)}`,
        refetchCtl.signal
      )
      if (!refetchCtl.signal.aborted) {
        setThread(threadId, { messages, failed: false })
        const running = messages.some(
          (m) =>
            m.role === "assistant" &&
            m.actions?.some(
              (a) => a.id === actionId && a.status === "executing"
            )
        )
        return { kind: "refetched", running }
      }
    } catch (error) {
      if (!refetchCtl.signal.aborted) console.error(error)
    } finally {
      readsRef.current.delete(refetchCtl)
    }
    return null
  }

  const runAction: CopilotState["runAction"] = async (
    messageId,
    actionId,
    verb
  ) => {
    const threadId = activeId
    if (!threadId) return "error"
    const apply = (r: ActionResult) => {
      setThreads((all) =>
        updateMessage(all, threadId, messageId, (m) =>
          m.role === "assistant"
            ? {
                ...m,
                actions: applyActionResult(m.actions ?? [], actionId, r),
              }
            : m
        )
      )
      const card = store
        .getState()
        .threads.find((th) => th.id === threadId)
        ?.messages?.flatMap((m) =>
          m.role === "assistant" ? (m.actions ?? []) : []
        )
        .find((a) => a.id === actionId)
      const settled = card ? settledFrom(card, r) : null
      if (settled) settle(settled)
    }
    const out = await runWappiAction(actionId, verb)
    if (!out.ok) {
      if (out.code !== "action_running") return out.code
      const waited = await waitActionResult(threadId, actionId)
      // The other tab's write changed the page behind the chat, which this tab's own action never re-read.
      if (waited) router.refresh()
      if (waited?.kind === "result") {
        apply(waited.result)
        return null
      }
      return waited?.kind === "refetched" && !waited.running
        ? null
        : "action_running"
    }
    apply(out.result)
    return null
  }

  const select = useCallback(
    (threadId?: string) => {
      const current = store.getState()
      const currentActive = current.threads.find(
        (th) => th.id === current.activeId
      )
      if (statusOf(currentActive) !== "ready") stop()
      setActiveId(threadId)
      if (!threadId) return
      const th = current.threads.find((t) => t.id === threadId)
      if (!th?.messages) {
        setThread(threadId, { failed: false })
        const ctl = new AbortController()
        readsRef.current.add(ctl)
        readJson<Message[]>(
          `/api/copilot/conversations/${encodeURIComponent(threadId)}`,
          ctl.signal
        )
          .then((messages) => {
            if (!ctl.signal.aborted)
              setThread(threadId, { messages, failed: false })
          })
          .catch((error) => {
            if (ctl.signal.aborted) return
            console.error(error)
            setThread(threadId, { failed: true })
          })
          .finally(() => readsRef.current.delete(ctl))
      }
    },
    [setActiveId, setThread, stop, store]
  )

  const value: CopilotState = {
    runAction,
    actionsOf: (messageId) => {
      const { threads: all, activeId: open } = store.getState()
      const message = all
        .find((th) => th.id === open)
        ?.messages?.find((m) => m.id === messageId)
      return message?.role === "assistant" ? (message.actions ?? []) : []
    },
    threads,
    loaded,
    active,
    status,
    reaction,
    send,
    stop,
    loadThreads,
    react,
    select,
    rename: (threadId, title) => {
      setThread(threadId, { title })
      updateConversationAction(threadId, { title }).catch(resync)
    },
    remove: (threadId) => {
      setThreads((all) => all.filter((th) => th.id !== threadId))
      if (threadId === activeId) {
        abortRef.current?.abort()
        setActiveId(undefined)
      }
      // keepalive: ChatHistory also commits a pending delete as the page unloads (the route says why).
      if (!threadId.startsWith(NEW))
        fetch(`/api/copilot/conversations/${encodeURIComponent(threadId)}`, {
          method: "DELETE",
          keepalive: true,
          redirect: "manual", // an ended session redirects: not a delete
        })
          .then((res) => {
            if (!res.ok) throw new Error(`Delete failed: ${res.status}`)
          })
          .catch(resync)
    },
    pin: (threadId, pinned) => {
      setThread(threadId, { pinned })
      updateConversationAction(threadId, { pinned }).catch(resync)
    },
    consents,
    consentsFailed,
    loadConsents,
    askConsent,
    saveConsent,
    deleteAll,
    rate: (messageId, feedback, shareContent) => {
      if (!activeId) return
      setThreads((all) =>
        updateMessage(all, activeId, messageId, (m) =>
          m.role === "assistant" ? { ...m, feedback } : m
        )
      )
      if (feedback) react(feedback === "up" ? "liked" : "disliked")
      rateAnswerAction(messageId, feedback, shareContent).catch(console.error)
    },
  }

  return (
    <PanelContext value={panel}>
      <StoreContext value={store}>
        <CopilotContext value={value}>
          {children}
          <ConsentDialog
            purpose={asking?.purpose}
            onAgree={agree}
            onClose={() => setAsking(undefined)}
          />
        </CopilotContext>
      </StoreContext>
    </PanelContext>
  )
}
