// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("next-intl", () => ({ useLocale: () => "en" }))
vi.mock("../actions", () => ({
  deleteConversationsAction: vi.fn(),
  rateAnswerAction: vi.fn(),
  runWappiAction: vi.fn(),
  setConsentAction: vi.fn(),
  updateConversationAction: vi.fn(),
}))
vi.mock("../components/consent-dialog", () => ({ ConsentDialog: () => null }))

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
})
