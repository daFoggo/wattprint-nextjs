// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import type { Alert } from "../../schemas"
import { AlertList } from "../alert-list"

vi.mock("next-intl", () => ({
  useLocale: () => "vi",
  useTranslations: () => (key: string) => key,
}))
vi.mock("@/components/shared/nav-links", () => ({
  CardLink: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
  PillLink: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
  DeviceChip: ({ name }: { name: string }) => <span>{name}</span>,
}))
afterEach(cleanup)

const now = Date.parse("2026-12-01T03:00:00Z")
const alert = (over: Partial<Alert>): Alert => ({
  id: "a1",
  kind: "standby_high",
  severity: "warning",
  status: "open",
  ts: now - 2 * 3_600_000,
  device: null,
  payload: {},
  feedback: null,
  ...over,
})

describe("AlertList", () => {
  it("shows the empty state, and the way to set alerts only to a viewer who can", () => {
    const { rerender } = render(<AlertList alerts={[]} now={now} brief />)
    expect(screen.getByText("emptyTitle")).toBeTruthy()
    expect(screen.queryByText("emptyAction")).toBeNull()

    rerender(<AlertList alerts={[]} now={now} brief onSeen={vi.fn()} />)
    expect(screen.getByText("emptyAction")).toBeTruthy()
  })

  it("keeps to open alerts in brief and shows them all otherwise", () => {
    const alerts = [
      alert({ id: "a1", device: { id: "d1", name: "Kettle", type: "kettle" } }),
      alert({ id: "a2", status: "resolved" }),
    ]
    const { rerender } = render(<AlertList alerts={alerts} now={now} brief />)
    expect(screen.getByText("Kettle")).toBeTruthy()
    expect(screen.queryByText(/resolved/)).toBeNull()
    expect(screen.getByText("allAlerts")).toBeTruthy()

    rerender(<AlertList alerts={alerts} now={now} />)
    expect(screen.getByText(/resolved/)).toBeTruthy()
    expect(screen.queryByText("allAlerts")).toBeNull()
  })

  it("asks for feedback only on model alerts", () => {
    render(
      <AlertList
        alerts={[
          alert({ id: "a1", kind: "usage_anomaly" }),
          alert({ id: "a2", kind: "standby_high" }),
        ]}
        now={now}
        onFeedback={vi.fn()}
      />
    )
    expect(screen.getAllByRole("button", { name: "useful" })).toHaveLength(1)
  })
})
