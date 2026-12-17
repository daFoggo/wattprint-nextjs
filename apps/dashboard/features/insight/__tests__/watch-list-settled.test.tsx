// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
  useLocale: () => "en",
}))
vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}))

import { clearSettled, settle } from "@/lib/settled-actions"

import { WatchList } from "../components/watch-list"
import type { Watch } from "../schemas"

const watch = (id: string, label: string) =>
  ({
    id,
    label,
    status: "active",
    metric: "bill_vnd",
    op: "gt",
    unit: "vnd",
    threshold: 100,
    last_value: null,
    last_checked_at: null,
    created_at: new Date(0),
    fired_at: null,
    device_id: null,
    repeat: false,
    kind: "threshold",
  }) as unknown as Watch

const props = (watches: Watch[]) => ({
  watches,
  devices: [],
  price: null,
  cancel: vi.fn(),
})
const done = (over = {}) => ({
  id: "act1",
  kind: "create_watch",
  undone: false,
  ref: "w-new",
  title: "New bill alert",
  detail: "Bill > 5",
  ...over,
})

afterEach(() => {
  cleanup()
  clearSettled()
})

describe("WatchList with what Wappi just did", () => {
  it("shows an alert Wappi saved before the page has re-read it, and not twice after", () => {
    const { rerender } = render(<WatchList {...props([watch("w1", "Old")])} />)
    act(() => settle(done()))
    expect(screen.getByText("New bill alert")).toBeTruthy()
    rerender(
      <WatchList
        {...props([watch("w1", "Old"), watch("w-new", "New bill alert")])}
      />
    )
    expect(screen.getAllByText("New bill alert")).toHaveLength(1)
  })

  it("does not bring the row back when the page later stops listing the alert", () => {
    const { rerender } = render(<WatchList {...props([])} />)
    act(() => settle(done()))
    rerender(<WatchList {...props([watch("w-new", "New bill alert")])} />)
    rerender(<WatchList {...props([])} />)
    expect(screen.queryByText("New bill alert")).toBeNull()
  })

  it("drops the row of an alert Wappi saved and then undid", () => {
    render(<WatchList {...props([watch("w1", "Old"), watch("w2", "Gone")])} />)
    act(() => settle(done({ ref: "w2", undone: true })))
    expect(screen.queryByText("Gone")).toBeNull()
    expect(screen.getByText("Old")).toBeTruthy()
  })

  it("drops the row of an alert Wappi cancelled", () => {
    render(<WatchList {...props([watch("w1", "Old")])} />)
    act(() => settle(done({ kind: "cancel_watch", ref: "w1" })))
    expect(screen.queryByText("Old")).toBeNull()
  })
})
