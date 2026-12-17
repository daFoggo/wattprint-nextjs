// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: { date?: string }) =>
    values?.date ? `${key} ${values.date}` : key,
  useLocale: () => "en",
}))
vi.mock("@/i18n/navigation", () => ({
  Link: ({
    href,
    children,
    className,
  }: {
    href: string
    children: React.ReactNode
    className?: string
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}))

// The real button needs a held pointer; the card's part is what it does when the hold completes.
vi.mock("@workspace/ui/components/hairline/hold-to-confirm", () => ({
  HoldToConfirm: ({
    onConfirm,
    labels,
    disabled,
  }: {
    onConfirm: () => Promise<void>
    labels?: { idle?: string; error?: string }
    disabled?: boolean
  }) => (
    <button
      disabled={disabled}
      data-testid="hold"
      onClick={() => void onConfirm().catch(() => undefined)}
    >
      {labels?.idle}
    </button>
  ),
}))

import { ActionCard } from "../components/action-card"
import type { Action } from "../schemas"

const ID = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"
const make = (over: Partial<Action> = {}): Action => ({
  id: ID,
  kind: "set_notification_preference",
  status: "proposed",
  preview: {
    title: "Anomaly alerts",
    before: "Off",
    after: "On",
    value_now_text: "1.2 million",
  },
  expires_at: Date.now() + 9 * 60_000,
  target: { key: "alerts", params: { watch: ID } },
  ...over,
})

const setup = (
  action: Action,
  settled = true,
  run = vi.fn(async (): Promise<string | null> => null)
) => {
  const askAgain = vi.fn()
  render(
    <ActionCard
      action={action}
      settled={settled}
      onRun={run}
      onAskAgain={askAgain}
    />
  )
  return { run, askAgain }
}

afterEach(cleanup)

describe("ActionCard", () => {
  it("shows the server's preview, and keeps Confirm off until the answer is done", () => {
    setup(make(), false)
    expect(screen.getByText("Anomaly alerts")).toBeTruthy()
    expect(screen.getByText("Off")).toBeTruthy()
    expect(screen.getByText("On")).toBeTruthy()
    expect(screen.getByText("1.2 million")).toBeTruthy()
    const confirm = screen.getByRole("button", { name: "confirm" })
    expect((confirm as HTMLButtonElement).disabled).toBe(true)
  })

  it("keeps Cancel and the stop hold off too until the answer is done", () => {
    // The backend answers 404 action_not_found until the row is committed, just before `done`.
    setup(make(), false)
    expect(
      (screen.getByRole("button", { name: "cancel" }) as HTMLButtonElement)
        .disabled
    ).toBe(true)
    cleanup()
    setup(make({ kind: "stop_plan" }), false)
    expect((screen.getByTestId("hold") as HTMLButtonElement).disabled).toBe(
      true
    )
  })

  it("says until when a watch runs, from the server's last day", () => {
    setup(
      make({
        preview: { title: "Alert", after: "Bill > 5", last_day: "2027-12-18" },
      })
    )
    expect(screen.getByText("until Dec 18, 2027")).toBeTruthy()
    cleanup()
    setup(make({ preview: { title: "Alert", after: "Bill > 5" } }))
    expect(screen.queryByText(/^until/)).toBeNull()
  })

  it("says whether a watch repeats, and stays quiet for a proposal without the field", () => {
    setup(
      make({ preview: { title: "Alert", after: "Bill > 5", repeat: true } })
    )
    expect(screen.getByText("repeats")).toBeTruthy()
    cleanup()
    setup(
      make({ preview: { title: "Alert", after: "Bill > 5", repeat: false } })
    )
    expect(screen.getByText("firesOnce")).toBeTruthy()
    cleanup()
    setup(make({ preview: { title: "Alert", after: "Bill > 5" } }))
    expect(screen.queryByText("repeats")).toBeNull()
    expect(screen.queryByText("firesOnce")).toBeNull()
  })

  it("stops a plan only on a hold, with the final wording from the server", async () => {
    const { run } = setup(
      make({
        kind: "stop_plan",
        preview: {
          title: "Stop the savings plan",
          before: "Running until 31 Dec",
          after: "Stopped",
          note: "This cannot be undone.",
        },
      })
    )
    expect(screen.queryByRole("button", { name: "confirm" })).toBeNull()
    expect(screen.getByText("This cannot be undone.")).toBeTruthy()
    await userEvent.click(screen.getByTestId("hold"))
    expect(run).toHaveBeenCalledWith("confirm")
    expect(screen.queryByRole("button", { name: "undo" })).toBeNull()
  })

  it("says why a held stop did not go through", async () => {
    setup(
      make({ kind: "stop_plan", preview: { title: "Stop", after: "Stopped" } }),
      true,
      vi.fn(async () => "not_found")
    )
    await userEvent.click(screen.getByTestId("hold"))
    expect((await screen.findByRole("alert")).textContent).toBe(
      "errors.not_found"
    )
  })

  it("says something went wrong when the held stop throws", async () => {
    setup(
      make({ kind: "stop_plan", preview: { title: "Stop" } }),
      true,
      vi.fn(async () => {
        throw new Error("network")
      })
    )
    await userEvent.click(screen.getByTestId("hold"))
    expect((await screen.findByRole("alert")).textContent).toBe("errors.other")
  })

  it("keeps the hold off until the answer is done", () => {
    setup(make({ kind: "stop_plan", preview: { title: "Stop" } }), false)
    expect((screen.getByTestId("hold") as HTMLButtonElement).disabled).toBe(
      true
    )
  })

  it("marks an alert as fine with a tap, and says it reaches the whole home", async () => {
    const { run } = setup(
      make({
        kind: "alert_feedback",
        preview: {
          title: "This alert was not a problem",
          after: "Alerts of this kind become less sensitive for the whole home",
          note: "This cannot be undone.",
        },
      })
    )
    expect(screen.getByText(/whole home/)).toBeTruthy()
    expect(screen.getByText("This cannot be undone.")).toBeTruthy()
    expect(screen.queryByTestId("hold")).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "confirm" }))
    expect(run).toHaveBeenCalledWith("confirm")
  })

  it("offers undo for a started plan while the window is open", () => {
    setup(
      make({
        kind: "start_plan",
        status: "succeeded",
        preview: { title: "Start a savings plan", after: "Until 31 Dec" },
        undo: { until: "2026-12-18T10:00:00+00:00" },
        target: { key: "plan.record", params: { id: ID } },
      })
    )
    expect(screen.getByRole("button", { name: "undo" })).toBeTruthy()
    expect(screen.getByRole("link").getAttribute("href")).toBe(
      `/dashboard/plan/${ID}`
    )
  })

  it("confirms and cancels through onRun", async () => {
    const { run } = setup(make())
    await userEvent.click(screen.getByRole("button", { name: "confirm" }))
    expect(run).toHaveBeenCalledWith("confirm")
    await userEvent.click(screen.getByRole("button", { name: "cancel" }))
    expect(run).toHaveBeenCalledWith("cancel")
  })

  it("is busy and locked while a call runs", async () => {
    let finish: (v: null) => void = () => {}
    const run = vi.fn(() => new Promise<null>((r) => (finish = r)))
    setup(make(), true, run)
    await userEvent.click(screen.getByRole("button", { name: "confirm" }))
    expect(screen.getByRole("group").getAttribute("aria-busy")).toBe("true")
    expect(
      (screen.getByRole("button", { name: "cancel" }) as HTMLButtonElement)
        .disabled
    ).toBe(true)
    await act(async () => finish(null))
    expect(screen.getByRole("group").getAttribute("aria-busy")).toBe("false")
  })

  it("links a done action to where its result lives, with Undo only when the server allows", async () => {
    const { run } = setup(make({ status: "succeeded", undo: { op: "x" } }))
    expect(screen.getByRole("link").getAttribute("href")).toBe(
      `/dashboard/alerts#watch-${ID}`
    )
    await userEvent.click(screen.getByRole("button", { name: "undo" }))
    expect(run).toHaveBeenCalledWith("undo")
    cleanup()
    setup(make({ status: "succeeded", undo: null }))
    expect(screen.queryByRole("button", { name: "undo" })).toBeNull()
  })

  it("says why it failed by the error code, and offers the page to adjust it", () => {
    setup(make({ status: "failed", error: "already_crossed" }))
    expect(screen.getByText("errors.already_crossed")).toBeTruthy()
    expect(screen.getByRole("link").getAttribute("href")).toBe(
      `/dashboard/alerts#watch-${ID}`
    )
    expect(screen.queryByRole("button", { name: "confirm" })).toBeNull()
  })

  it("lets a call that did not reach the service be confirmed again, even past its time", () => {
    setup(make({ error: "upstream", expires_at: Date.now() - 1000 }))
    expect(screen.getByText("errors.upstream")).toBeTruthy()
    expect(
      (screen.getByRole("button", { name: "confirm" }) as HTMLButtonElement)
        .disabled
    ).toBe(false)
  })

  it("treats a proposal past its time as expired, and asks Wappi again on request", async () => {
    const { askAgain } = setup(make({ expires_at: Date.now() - 1000 }))
    expect(screen.queryByRole("button", { name: "confirm" })).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "askAgain" }))
    expect(askAgain).toHaveBeenCalledOnce()
  })

  it("shows a dim line for cancelled and undone", () => {
    setup(make({ status: "cancelled" }))
    expect(screen.getByText("status.cancelled")).toBeTruthy()
    expect(screen.queryByRole("button")).toBeNull()
    cleanup()
    setup(make({ status: "undone" }))
    expect(screen.getByText("status.undone")).toBeTruthy()
  })

  it("shows the backend's refusal of a call, by code", async () => {
    const run = vi.fn(async () => "undo_expired")
    setup(make({ status: "succeeded", undo: {} }), true, run)
    await userEvent.click(screen.getByRole("button", { name: "undo" }))
    expect((await screen.findByRole("alert")).textContent).toBe(
      "errors.undo_expired"
    )
  })

  it("shows a suggested-by-Wappi provenance label and hours left for a system proposal", () => {
    setup(
      make({
        provenance: { source: "system", alert: ID },
        expires_at: Date.now() + 24 * 60 * 60_000,
      })
    )
    expect(screen.getByText("suggestedByWappi")).toBeTruthy()
    expect(screen.getByText("timeLeftHours")).toBeTruthy()
    cleanup()
    setup(make({ provenance: { source: "chat" } }))
    expect(screen.queryByText("suggestedByWappi")).toBeNull()
  })

  it("shows clear expired text and disables confirmation when a system proposal expires", () => {
    setup(
      make({
        provenance: { source: "system", alert: ID },
        expires_at: Date.now() - 1000,
      })
    )
    expect(screen.getByText("suggestedByWappi")).toBeTruthy()
    expect(screen.getByText("status.expired")).toBeTruthy()
    expect(screen.getByText("expiredHint")).toBeTruthy()
    expect(screen.queryByRole("button", { name: "confirm" })).toBeNull()
  })
})
