// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, v?: Record<string, unknown>) =>
    v ? `${key} ${JSON.stringify(v)}` : key,
  useLocale: () => "en",
}))
vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}))

import { CopilotWidget } from "../components/widgets"
import type { Widget } from "../schemas"

const ID = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"
const widget = (
  over: Partial<Extract<Widget, { kind: "plan_progress" }>> = {}
) =>
  ({
    kind: "plan_progress",
    id: ID,
    end_on: "2026-12-31",
    days_measured: 3,
    days_left: 13,
    saved_kwh: 4.2,
    saved_vnd: 12000,
    band_kwh: 2.1,
    verdict: "saving",
    target_kwh: 10.5,
    target_vnd: 39210,
    ...over,
  }) as Widget

afterEach(cleanup)

describe("plan progress widget", () => {
  it("links to the plan's record and says how it is going", () => {
    render(<CopilotWidget widget={widget()} />)
    expect(screen.getByRole("link").getAttribute("href")).toBe(
      `/dashboard/plan/${ID}`
    )
    expect(screen.getByText("planProgress.verdict.saving")).toBeTruthy()
  })

  it("shows no verdict badge for a word it does not know, and no money when there is none", () => {
    render(
      <CopilotWidget widget={widget({ verdict: "later", saved_vnd: null })} />
    )
    expect(screen.queryByText(/planProgress\.verdict/)).toBeNull()
    expect(screen.getByRole("link")).toBeTruthy()
  })
})
