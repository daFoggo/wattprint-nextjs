import { createStore } from "zustand/vanilla"

import type { Mood } from "./moods"
import type { Purpose, Thread } from "./schemas"

/** A short reaction of Wappi's avatar to something that just happened. */
export type Reaction = Extract<
  Mood,
  "answered" | "liked" | "disliked" | "celebrating"
>

export type Consents = Partial<Record<Purpose, boolean>>

/** The consent invite being shown; `then` runs once the user agrees. */
export type Asking = { purpose: Purpose; then?: () => void }

type Update<T> = T | ((held: T) => T)

export type CopilotData = {
  /** Whose data the store holds; see adoptUser. */
  userId?: string
  threads: Thread[]
  /** False until the history has been fetched; "failed" when it could not be. */
  loaded: boolean | "failed"
  activeId?: string
  reaction?: Reaction
  /** What the user has agreed to; undefined until read. */
  consents?: Consents
  consentsFailed: boolean
  asking?: Asking
}

/** Plain setters only: fetching, streaming and Server Actions stay in the provider, the store never does I/O. */
export type CopilotActions = {
  setThreads: (next: Update<Thread[]>) => void
  setLoaded: (loaded: CopilotData["loaded"]) => void
  setActiveId: (next: Update<string | undefined>) => void
  setReaction: (reaction?: Reaction) => void
  setConsents: (next: Update<Consents | undefined>) => void
  setConsentsFailed: (failed: boolean) => void
  setAsking: (asking?: Asking) => void
  /** The signed-in user: a different one than before empties the store (no chat of one account shows for the next). */
  adoptUser: (userId: string) => void
  reset: () => void
}

export type CopilotStore = CopilotData & CopilotActions

// Every key is listed, undefined ones too: reset() merges, so an absent key would keep its old value.
export const defaultCopilotData: CopilotData = {
  userId: undefined,
  activeId: undefined,
  reaction: undefined,
  consents: undefined,
  asking: undefined,
  threads: [],
  loaded: false,
  consentsFailed: false,
}

const resolve = <T>(next: Update<T>, held: T): T =>
  typeof next === "function" ? (next as (held: T) => T)(held) : next

/** One store per provider (never a module-level store: it would be shared by every request on the server). */
export const createCopilotStore = (init: Partial<CopilotData> = {}) =>
  createStore<CopilotStore>()((set, _get, store) => ({
    ...defaultCopilotData,
    ...init,
    setThreads: (next) => set((s) => ({ threads: resolve(next, s.threads) })),
    setLoaded: (loaded) => set({ loaded }),
    setActiveId: (next) =>
      set((s) => ({ activeId: resolve(next, s.activeId) })),
    setReaction: (reaction) => set({ reaction }),
    setConsents: (next) =>
      set((s) => ({ consents: resolve(next, s.consents) })),
    setConsentsFailed: (consentsFailed) => set({ consentsFailed }),
    setAsking: (asking) => set({ asking }),
    adoptUser: (userId) =>
      set((s) =>
        s.userId === undefined || s.userId === userId
          ? { userId }
          : { ...store.getInitialState(), userId }
      ),
    reset: () => set(store.getInitialState()),
  }))

export type CopilotStoreApi = ReturnType<typeof createCopilotStore>
