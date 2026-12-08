// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import type { Watch } from "../../schemas"
import { WatchList } from "../watch-list"

vi.mock("next-intl", () => ({
  useLocale: () => "vi",
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key} ${JSON.stringify(values)}` : key,
}))
vi.mock("@/components/shared/nav-links", () => ({
  PillLink: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
  DeviceChip: ({ name }: { name: string }) => <span>{name}</span>,
}))

const at = Date.parse("2026-12-01T03:00:00Z")
const watch = (over: Partial<Watch>): Watch => ({
  id: "w1",
  label: "Tien dien hom nay",
  metric: "today_kwh",
  device_id: null,
  op: "gt",
  threshold: 5,
  unit: "kwh",
  status: "active",
  repeat: false,
  last_value: 2,
  last_checked_at: at,
  fired_at: null,
  ends_at: at,
  created_at: at,
  ...over,
})

afterEach(cleanup)
// jsdom has no matchMedia, Element.animate or observers; Hairline's motion needs them.
Element.prototype.animate ??= (() => ({
  cancel() {},
  finished: Promise.resolve(),
})) as unknown as typeof Element.prototype.animate
class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal("ResizeObserver", Observer)
vi.stubGlobal("IntersectionObserver", Observer)
window.matchMedia ??= ((query: string) => ({
  matches: false,
  media: query,
  addEventListener: () => {},
  removeEventListener: () => {},
})) as unknown as typeof window.matchMedia

describe("WatchList", () => {
  it("shows the empty state when nothing is watched", () => {
    render(
      <WatchList
        watches={[watch({ status: "cancelled" })]}
        devices={[]}
        price={null}
        cancel={vi.fn()}
      />
    )
    expect(screen.getByText("emptyTitle")).toBeTruthy()
    expect(screen.queryByText("Tien dien hom nay")).toBeNull()
  })

  it("cancels a watch only after the user confirms", async () => {
    const user = userEvent.setup()
    const cancel = vi.fn(async () => {})
    render(
      <WatchList
        watches={[watch({}), watch({ id: "w2", status: "expired" })]}
        devices={[]}
        price={null}
        cancel={cancel}
      />
    )
    expect(screen.getAllByRole("listitem")).toHaveLength(1)

    await user.click(
      screen.getByRole("button", { name: /cancel .*Tien dien hom nay/ })
    )
    expect(cancel).not.toHaveBeenCalled()

    await user.click(screen.getByRole("button", { name: /confirm/ }))
    expect(cancel).toHaveBeenCalledWith("w1")
    expect(cancel).toHaveBeenCalledTimes(1)
  })
})
