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
    setup(make({ preview: { title: "Alert", after: "Bill > 5", repeat: true } }))
    expect(screen.getByText("repeats")).toBeTruthy()
    cleanup()
    setup(make({ preview: { title: "Alert", after: "Bill > 5", repeat: false } }))
    expect(screen.getByText("firesOnce")).toBeTruthy()
    cleanup()
    setup(make({ preview: { title: "Alert", after: "Bill > 5" } }))
    expect(screen.queryByText("repeats")).toBeNull()
    expect(screen.queryByText("firesOnce")).toBeNull()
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
})
