// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("@/i18n/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }))
vi.mock("next-intl", () => ({ useLocale: () => "en" }))
vi.mock("../actions", () => ({
  deleteConversationsAction: vi.fn(),
  rateAnswerAction: vi.fn(),
  runWappiAction: vi.fn(),
  setConsentAction: vi.fn(),
  updateConversationAction: vi.fn(),
}))
vi.mock("../components/consent-dialog", () => ({ ConsentDialog: () => null }))

import { runWappiAction } from "../actions"
import {
  CopilotProvider,
  CopilotUser,
  useCopilot,
} from "../components/copilot-provider"

function Probe() {
  const { threads, loaded, loadThreads } = useCopilot()
  return (
    <>
      <p data-testid="state">
        {String(loaded)}:{threads.map((t) => t.id).join(",")}
      </p>
      <button data-testid="load" onClick={loadThreads} />
    </>
  )
}

const state = () => screen.getByTestId("state").textContent

describe("CopilotProvider on the store", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json([{ id: "a", title: "A" }]))
    )
  })
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it("loads the history into the store", async () => {
    render(
      <CopilotProvider>
        <Probe />
      </CopilotProvider>
    )
    expect(state()).toBe("false:")
    await userEvent.click(screen.getByTestId("load"))
    await waitFor(() => expect(state()).toBe("true:a"))
  })

  it("empties what one user held when another signs in", async () => {
    const tree = (userId: string) => (
      <CopilotProvider>
        <CopilotUser userId={userId} />
        <Probe />
      </CopilotProvider>
    )
    const { rerender } = render(tree("u1"))
    await userEvent.click(screen.getByTestId("load"))
    await waitFor(() => expect(state()).toBe("true:a"))
    rerender(tree("u1"))
    expect(state()).toBe("true:a")
    await act(async () => rerender(tree("u2")))
    expect(state()).toBe("false:")
  })

  it("reports an expired session when the chat answers 401", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) =>
        url.includes("consents")
          ? Response.json([{ purpose: "wappi", granted: true }])
          : Response.json({ code: "unauthorized" }, { status: 401 })
      )
    )
    function Asker() {
      const { active, consents, loadConsents, send } = useCopilot()
      const last = active?.messages?.at(-1)
      return (
        <>
          <p data-testid="err">
            {last?.role === "assistant" ? last.error : ""}
          </p>
          <button data-testid="consents" onClick={loadConsents} />
          <button
            data-testid="ask"
            disabled={!consents?.wappi}
            onClick={() => send("hi")}
          />
        </>
      )
    }
    render(
      <CopilotProvider>
        <Asker />
      </CopilotProvider>
    )
    await userEvent.click(screen.getByTestId("consents"))
    await waitFor(() =>
      expect((screen.getByTestId("ask") as HTMLButtonElement).disabled).toBe(
        false
      )
    )
    await userEvent.click(screen.getByTestId("ask"))
    await waitFor(() =>
      expect(screen.getByTestId("err").textContent).toBe("session")
    )
  })

  it("drops a late answer of the previous user and aborts its request", async () => {
    let late!: (r: Response) => void
    let signal: AbortSignal | undefined | null
    vi.stubGlobal(
      "fetch",
      vi.fn(
        (_url: string, init?: RequestInit) =>
          new Promise<Response>((resolve) => {
            signal = init?.signal
            late = resolve
          })
      )
    )
    const tree = (userId: string) => (
      <CopilotProvider>
        <CopilotUser userId={userId} />
        <Probe />
      </CopilotProvider>
    )
    const { rerender } = render(tree("u1"))
    await userEvent.click(screen.getByTestId("load")) // A is loading
    await act(async () => rerender(tree("u2"))) // B signs in
    expect(signal?.aborted).toBe(true)
    await act(async () => late(Response.json([{ id: "a", title: "A" }])))
    expect(state()).toBe("false:") // A's answer never reaches B's store
  })

  it("orders loaded conversations pinned first, then newest first", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json([
          { id: "old", title: "Old", updatedAt: 100, pinned: false },
          { id: "new", title: "Proactive", updatedAt: 300, pinned: false },
          { id: "pin", title: "Pinned", updatedAt: 50, pinned: true },
        ])
      )
    )
    render(
      <CopilotProvider>
        <Probe />
      </CopilotProvider>
    )
    await userEvent.click(screen.getByTestId("load"))
    await waitFor(() => expect(state()).toBe("true:pin,new,old"))
  })

  it("opens a conversation by id even before the list has loaded", async () => {
    const cid = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) =>
        url.endsWith(`/conversations/${cid}`)
          ? Response.json([
              {
                id: "m1",
                role: "assistant",
                phase: "done",
                steps: [],
                text: "Prepared for you",
                feedback: null,
              },
            ])
          : Response.json([])
      )
    )
    function Opener() {
      const { active, select } = useCopilot()
      return (
        <>
          <p data-testid="active">
            {active?.id}:{active?.messages?.[0]?.text ?? ""}
          </p>
          <button data-testid="open" onClick={() => select(cid)} />
        </>
      )
    }
    render(
      <CopilotProvider>
        <Opener />
      </CopilotProvider>
    )
    await userEvent.click(screen.getByTestId("open"))
    await waitFor(() =>
      expect(screen.getByTestId("active").textContent).toBe(
        `${cid}:Prepared for you`
      )
    )
  })

  it("waits on action_result SSE after 409 action_running, and applies the final state", async () => {
    const cid = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"
    const aid = "7f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"
    const sse = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(new TextEncoder().encode(": waiting\n\n"))
        c.enqueue(
          new TextEncoder().encode(
            `event: action_result\ndata: ${JSON.stringify({
              id: aid,
              status: "succeeded",
              result: { plan_id: aid },
            })}\n\n`
          )
        )
        c.close()
      },
    })
    vi.mocked(runWappiAction).mockResolvedValueOnce({
      ok: false,
      code: "action_running",
    })
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.endsWith(`/actions/${aid}/events`)) {
          return new Response(sse, {
            headers: { "Content-Type": "text/event-stream" },
          })
        }
        return Response.json([
          {
            id: "m1",
            role: "assistant",
            phase: "done",
            steps: [],
            text: "Proposal",
            feedback: null,
            actions: [
              {
                id: aid,
                kind: "start_plan",
                status: "proposed",
                preview: { title: "Start plan" },
                expires_at: Date.now() + 60_000,
              },
            ],
          },
        ])
      })
    )
    let outcome: string | null = "unset"
    function Runner() {
      const { active, select, runAction } = useCopilot()
      const first = active?.messages?.[0]
      const status =
        first?.role === "assistant" ? first.actions?.[0]?.status : ""
      return (
        <>
          <p data-testid="status">{status}</p>
          <button data-testid="open" onClick={() => select(cid)} />
          <button
            data-testid="confirm"
            onClick={async () => {
              outcome = await runAction("m1", aid, "confirm")
            }}
          />
        </>
      )
    }
    render(
      <CopilotProvider>
        <Runner />
      </CopilotProvider>
    )
    await userEvent.click(screen.getByTestId("open"))
    await waitFor(() =>
      expect(screen.getByTestId("status").textContent).toBe("proposed")
    )
    await userEvent.click(screen.getByTestId("confirm"))
    await waitFor(() =>
      expect(screen.getByTestId("status").textContent).toBe("succeeded")
    )
    expect(outcome).toBeNull()
  })

  it("falls back to refetching the conversation when the action_result stream fails", async () => {
    const cid = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"
    const aid = "7f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"
    let convCalls = 0
    vi.mocked(runWappiAction).mockResolvedValueOnce({
      ok: false,
      code: "action_running",
    })
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.endsWith(`/actions/${aid}/events`)) {
          return new Response(null, { status: 502 })
        }
        convCalls += 1
        return Response.json([
          {
            id: "m1",
            role: "assistant",
            phase: "done",
            steps: [],
            text: "Proposal",
            feedback: null,
            actions: [
              {
                id: aid,
                kind: "start_plan",
                status: convCalls === 1 ? "proposed" : "succeeded",
                preview: { title: "Start plan" },
                expires_at: Date.now() + 60_000,
              },
            ],
          },
        ])
      })
    )
    let outcome: string | null = "unset"
    function Runner() {
      const { active, select, runAction } = useCopilot()
      const first = active?.messages?.[0]
      const status =
        first?.role === "assistant" ? first.actions?.[0]?.status : ""
      return (
        <>
          <p data-testid="status">{status}</p>
          <button data-testid="open" onClick={() => select(cid)} />
          <button
            data-testid="confirm"
            onClick={async () => {
              outcome = await runAction("m1", aid, "confirm")
            }}
          />
        </>
      )
    }
    render(
      <CopilotProvider>
        <Runner />
      </CopilotProvider>
    )
    await userEvent.click(screen.getByTestId("open"))
    await waitFor(() =>
      expect(screen.getByTestId("status").textContent).toBe("proposed")
    )
    await userEvent.click(screen.getByTestId("confirm"))
    await waitFor(() =>
      expect(screen.getByTestId("status").textContent).toBe("succeeded")
    )
    expect(outcome).toBeNull()
  })

  it("returns action_running when both the stream and fallback refetch fail", async () => {
    const cid = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"
    const aid = "7f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"
    let convCalls = 0
    vi.mocked(runWappiAction).mockResolvedValueOnce({
      ok: false,
      code: "action_running",
    })
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {})
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.endsWith(`/actions/${aid}/events`)) {
          return new Response(null, { status: 502 })
        }
        convCalls += 1
        if (convCalls > 1) return new Response(null, { status: 503 })
        return Response.json([
          {
            id: "m1",
            role: "assistant",
            phase: "done",
            steps: [],
            text: "Proposal",
            feedback: null,
            actions: [
              {
                id: aid,
                kind: "start_plan",
                status: "proposed",
                preview: { title: "Start plan" },
                expires_at: Date.now() + 60_000,
              },
            ],
          },
        ])
      })
    )
    let outcome: string | null = "unset"
    function Runner() {
      const { active, select, runAction } = useCopilot()
      const first = active?.messages?.[0]
      const status =
        first?.role === "assistant" ? first.actions?.[0]?.status : ""
      return (
        <>
          <p data-testid="status">{status}</p>
          <button data-testid="open" onClick={() => select(cid)} />
          <button
            data-testid="confirm"
            onClick={async () => {
              outcome = await runAction("m1", aid, "confirm")
            }}
          />
        </>
      )
    }
    render(
      <CopilotProvider>
        <Runner />
      </CopilotProvider>
    )
    await userEvent.click(screen.getByTestId("open"))
    await waitFor(() =>
      expect(screen.getByTestId("status").textContent).toBe("proposed")
    )
    await userEvent.click(screen.getByTestId("confirm"))
    await waitFor(() => expect(outcome).toBe("action_running"))
    errSpy.mockRestore()
  })
})
