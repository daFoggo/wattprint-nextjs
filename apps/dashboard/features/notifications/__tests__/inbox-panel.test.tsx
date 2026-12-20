// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}))
vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}))
const toastError = vi.fn()
vi.mock("@workspace/ui/components/hairline/toast-stack", () => ({
  toast: { error: (...a: unknown[]) => toastError(...a) },
}))

import { InboxPanel, type InboxEntry } from "../components/inbox-panel"

afterEach(cleanup)

const entry = (id: string): InboxEntry => ({
  row: {
    id,
    kind: "weekly",
    title: `title ${id}`,
    body: "body",
    target: null,
    created_at: "2026-12-20T03:00:00Z",
    read_at: null,
  },
  group: "today",
  time: "10:00",
})
const ids = [
  "00000000-0000-7000-8000-000000000001",
  "00000000-0000-7000-8000-000000000002",
]

describe("InboxPanel", () => {
  it("puts a row back to unread and says so when marking it read fails", async () => {
    const markRead = vi.fn().mockRejectedValue(new Error("503"))
    render(
      <InboxPanel
        entries={ids.map(entry)}
        markRead={markRead}
        markAllRead={vi.fn()}
      />
    )
    await userEvent.click(
      screen.getAllByRole("button", { name: "markRead" })[0]!
    )
    await waitFor(() => expect(toastError).toHaveBeenCalledWith("readFailed"))
    expect(screen.getAllByRole("button", { name: "markRead" })).toHaveLength(2)
  })

  it("puts every row back when mark all read fails", async () => {
    toastError.mockClear()
    const markAllRead = vi.fn().mockRejectedValue(new Error("503"))
    render(
      <InboxPanel
        entries={ids.map(entry)}
        markRead={vi.fn()}
        markAllRead={markAllRead}
      />
    )
    await userEvent.click(screen.getByRole("button", { name: "readAll" }))
    await waitFor(() => expect(toastError).toHaveBeenCalledWith("readFailed"))
    expect(screen.getAllByRole("button", { name: "markRead" })).toHaveLength(2)
  })

  it("shows only the empty state when there are no notifications", () => {
    render(<InboxPanel entries={[]} markRead={vi.fn()} markAllRead={vi.fn()} />)
    expect(screen.getByText("emptyTitle")).toBeTruthy()
    expect(screen.queryByText("tabs.all")).toBeNull()
  })
})
