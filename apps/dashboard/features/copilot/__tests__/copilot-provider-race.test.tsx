// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

const refresh = vi.fn()
vi.mock("@/i18n/navigation", () => ({ useRouter: () => ({ refresh }) }))
vi.mock("next-intl", () => ({ useLocale: () => "en" }))
vi.mock("../actions", () => ({
  deleteConversationsAction: vi.fn(),
  rateAnswerAction: vi.fn(),
  runWappiAction: vi.fn(),
  setConsentAction: vi.fn(),
  updateConversationAction: vi.fn(),
}))
vi.mock("../components/consent-dialog", () => ({ ConsentDialog: () => null }))

import { clearSettled, settle, useSettled } from "@/lib/settled-actions"

import { runWappiAction } from "../actions"
import {
  CopilotProvider,
  CopilotUser,
  useCopilot,
} from "../components/copilot-provider"

const cid = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"
const aid = "7f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"

const messages = (status: string) => [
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
        status,
        preview: { title: "Start plan" },
        expires_at: Date.now() + 60_000,
      },
    ],
  },
]

let outcome: string | null = "unset"
function Runner() {
  const { select, runAction } = useCopilot()
  return (
    <>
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

/** Another tab holds the action: the confirm answers 409, the stream says `events`, the conversation reads `later`. */
async function race(events: Response, later: string) {
  outcome = "unset"
  vi.mocked(runWappiAction).mockResolvedValueOnce({
    ok: false,
    code: "action_running",
  })
  let reads = 0
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) =>
      url.endsWith(`/actions/${aid}/events`)
        ? events
        : Response.json(messages(++reads === 1 ? "proposed" : later))
    )
  )
  render(
    <CopilotProvider>
      <Runner />
    </CopilotProvider>
  )
  await userEvent.click(screen.getByTestId("open"))
  await waitFor(() => expect(fetch).toHaveBeenCalled())
  await userEvent.click(screen.getByTestId("confirm"))
  await waitFor(() => expect(outcome).not.toBe("unset"))
}

afterEach(() => {
  cleanup()
  clearSettled()
  refresh.mockClear()
  vi.unstubAllGlobals()
})

describe("a card another tab is running", () => {
  it("re-reads the page once the awaited result arrives", async () => {
    const sse = `event: action_result\ndata: ${JSON.stringify({ id: aid, status: "succeeded" })}\n\n`
    await race(
      new Response(sse, { headers: { "Content-Type": "text/event-stream" } }),
      "succeeded"
    )
    expect(outcome).toBeNull()
    expect(refresh).toHaveBeenCalledTimes(1)
  })

  it("re-reads the page after falling back to the conversation", async () => {
    await race(new Response(null, { status: 502 }), "succeeded")
    expect(outcome).toBeNull()
    expect(refresh).toHaveBeenCalledTimes(1)
  })

  it("says it is still running when the conversation still shows it executing", async () => {
    await race(new Response(null, { status: 502 }), "executing")
    expect(outcome).toBe("action_running")
  })
})

describe("settled actions across users", () => {
  it("are emptied when another user signs in", async () => {
    function Seen() {
      return <p data-testid="n">{useSettled().length}</p>
    }
    const tree = (userId: string) => (
      <CopilotProvider>
        <CopilotUser userId={userId} />
        <Seen />
      </CopilotProvider>
    )
    const { rerender } = render(tree("u1"))
    act(() =>
      settle({
        id: "a",
        kind: "create_watch",
        undone: false,
        ref: "w",
        title: "t",
        detail: null,
      })
    )
    expect(screen.getByTestId("n").textContent).toBe("1")
    await act(async () => rerender(tree("u2")))
    expect(screen.getByTestId("n").textContent).toBe("0")
  })
})
