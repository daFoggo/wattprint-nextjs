import { describe, expect, it } from "vitest"

import type { Thread } from "../schemas"
import { createCopilotStore } from "../store"

const thread = (id: string): Thread => ({ id, title: id }) as Thread

describe("copilot store", () => {
  it("starts empty and not loaded", () => {
    const s = createCopilotStore().getState()
    expect(s.threads).toEqual([])
    expect(s.loaded).toBe(false)
    expect(s.activeId).toBeUndefined()
    expect(s.consents).toBeUndefined()
  })

  it("setThreads takes a value or an updater", () => {
    const store = createCopilotStore()
    store.getState().setThreads([thread("a")])
    store.getState().setThreads((all) => [...all, thread("b")])
    expect(store.getState().threads.map((t) => t.id)).toEqual(["a", "b"])
  })

  it("setConsents updater sees the held value and may keep it unread", () => {
    const store = createCopilotStore()
    store.getState().setConsents((all) => all && { ...all, wappi: true })
    expect(store.getState().consents).toBeUndefined()
    store.getState().setConsents({ email: false })
    store.getState().setConsents((all) => ({ ...all, wappi: true }))
    expect(store.getState().consents).toEqual({ email: false, wappi: true })
  })

  it("sets the other fields", () => {
    const s = createCopilotStore()
    s.getState().setLoaded("failed")
    s.getState().setActiveId("x")
    s.getState().setReaction("liked")
    s.getState().setConsentsFailed(true)
    s.getState().setAsking({ purpose: "wappi" })
    expect(s.getState()).toMatchObject({
      loaded: "failed",
      activeId: "x",
      reaction: "liked",
      consentsFailed: true,
      asking: { purpose: "wappi" },
    })
  })

  it("adoptUser keeps state for the same user and empties it for another", () => {
    const store = createCopilotStore()
    store.getState().adoptUser("u1")
    store.getState().setThreads([thread("a")])
    store.getState().adoptUser("u1")
    expect(store.getState().threads).toHaveLength(1)
    store.getState().adoptUser("u2")
    expect(store.getState().threads).toEqual([])
    expect(store.getState().userId).toBe("u2")
  })

  it("reset returns to the initial state", () => {
    const store = createCopilotStore()
    store.getState().setThreads([thread("a")])
    store.getState().setActiveId("a")
    store.getState().reset()
    expect(store.getState().threads).toEqual([])
    expect(store.getState().activeId).toBeUndefined()
  })

  // Server-side leak check: a module-level store would share this across requests (docs/client-state.md section 5.1).
  it("two stores for two users do not share state", () => {
    const alice = createCopilotStore()
    const bob = createCopilotStore()
    alice.getState().setThreads([thread("alice-chat")])
    alice.getState().setConsents({ wappi: true })
    expect(bob.getState().threads).toEqual([])
    expect(bob.getState().consents).toBeUndefined()
    bob.getState().setActiveId("b")
    expect(alice.getState().activeId).toBeUndefined()
  })
})
