import { beforeEach, describe, expect, it, vi } from "vitest"

import { ApiError } from "@/lib/errors"

vi.mock("server-only", () => ({}))
vi.mock("next/server", () => ({ connection: async () => {} }))
const requireApiPermission = vi.hoisted(() => vi.fn())
vi.mock("@/lib/dal", () => ({ requireApiPermission }))

const fetchConversations = vi.fn()
const fetchConsents = vi.fn()
const fetchConversation = vi.fn()
const fetchWatchStatuses = vi.fn()

vi.mock("@/features/copilot/server", () => ({
  fetchConversations: (...a: unknown[]) => fetchConversations(...a),
  fetchConsents: (...a: unknown[]) => fetchConsents(...a),
  fetchConversation: (...a: unknown[]) => fetchConversation(...a),
  fetchWatchStatuses: (...a: unknown[]) => fetchWatchStatuses(...a),
  deleteConversation: vi.fn(),
}))

const { GET: getConversations } = await import("../conversations/route")
const { GET: getConsents } = await import("../consents/route")
const { GET: getConversation } = await import("../conversations/[id]/route")

const ID = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"
const watch = {
  kind: "watch",
  id: "w1",
  label: "Tiền điện",
  op: "gt",
  threshold: 1,
  unit: "vnd",
  value: null,
  ends_at: "2026-11-30T17:00:00Z",
}
const conversation = (widgets: unknown[]) => ({
  id: ID,
  messages: [
    {
      id: "m",
      role: "assistant",
      content: "",
      feedback: null,
      reply: {
        intent: "x",
        tier: "measured",
        steps: [],
        sql: null,
        text: "",
        sources: [],
        widgets,
        followUps: [],
      },
    },
  ],
})

const callGetConversation = (id: string) =>
  getConversation(new Request("http://x", { method: "GET" }), {
    params: Promise.resolve({ id }),
  })

describe("GET /api/copilot/conversations", () => {
  beforeEach(() => {
    fetchConversations.mockReset()
    requireApiPermission.mockReset()
    requireApiPermission.mockResolvedValue({ accessToken: "token" })
  })

  it("answers 401 JSON, not a redirect, when the session has expired", async () => {
    requireApiPermission.mockResolvedValue(
      Response.json(
        { code: "unauthorized", detail: "Session expired" },
        { status: 401 }
      )
    )
    const res = await getConversations()
    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({
      code: "unauthorized",
      detail: "Session expired",
    })
    expect(fetchConversations).not.toHaveBeenCalled()
  })

  it("maps conversation summaries for the authenticated caller", async () => {
    fetchConversations.mockResolvedValue([
      {
        id: ID,
        title: null,
        pinned: true,
        updated_at: "2026-11-01T00:00:00Z",
      },
    ])
    const res = await getConversations()
    expect(res.status).toBe(200)
    expect(fetchConversations).toHaveBeenCalledWith("token")
    expect(await res.json()).toEqual([
      {
        id: ID,
        pinned: true,
        updatedAt: "2026-11-01T00:00:00Z",
      },
    ])
  })

  it("passes backend ApiError status and body through", async () => {
    fetchConversations.mockRejectedValue(
      new ApiError(503, "Down", { code: "unavailable", detail: "Try later" })
    )
    const res = await getConversations()
    expect(res.status).toBe(503)
    expect(await res.json()).toEqual({
      code: "unavailable",
      detail: "Try later",
    })
  })
})

describe("GET /api/copilot/consents", () => {
  beforeEach(() => {
    fetchConsents.mockReset()
    requireApiPermission.mockResolvedValue({ accessToken: "token" })
  })

  it("returns the caller's consent records", async () => {
    fetchConsents.mockResolvedValue([{ purpose: "wappi", granted: true }])
    const res = await getConsents()
    expect(res.status).toBe(200)
    expect(fetchConsents).toHaveBeenCalledWith("token")
    expect(await res.json()).toEqual([{ purpose: "wappi", granted: true }])
  })
})

describe("GET /api/copilot/conversations/[id]", () => {
  beforeEach(() => {
    requireApiPermission.mockResolvedValue({ accessToken: "token" })
    fetchConversation.mockReset()
    fetchWatchStatuses.mockReset()
  })

  it("refuses a non-UUID id without calling the backend", async () => {
    const res = await callGetConversation("../users/me")
    expect(res.status).toBe(422)
    expect(fetchConversation).not.toHaveBeenCalled()
  })

  it("reads watch statuses only when the chat holds a watch widget", async () => {
    fetchConversation.mockResolvedValue(conversation([]))
    const res = await callGetConversation(ID)
    expect(res.status).toBe(200)
    expect(fetchWatchStatuses).not.toHaveBeenCalled()
  })

  it("marks a watch widget whose watch has ended", async () => {
    fetchConversation.mockResolvedValue(conversation([watch]))
    fetchWatchStatuses.mockResolvedValue([{ id: "w1", status: "expired" }])
    const res = await callGetConversation(ID)
    expect(res.status).toBe(200)
    expect(fetchWatchStatuses).toHaveBeenCalledWith("token")
    const messages = (await res.json()) as Array<{
      role: string
      reply?: { widgets: unknown[] }
    }>
    expect(messages[0]?.reply?.widgets).toEqual([{ ...watch, ended: true }])
  })

  it("still opens the chat when the watch statuses cannot be read", async () => {
    fetchConversation.mockResolvedValue(conversation([watch]))
    fetchWatchStatuses.mockRejectedValue(new Error("alerts down"))
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    const res = await callGetConversation(ID)
    expect(res.status).toBe(200)
    const messages = (await res.json()) as Array<{
      role: string
      reply?: { widgets: unknown[] }
    }>
    expect(messages[0]?.reply?.widgets).toEqual([watch])
    expect(error).toHaveBeenCalled()
    error.mockRestore()
  })
})
