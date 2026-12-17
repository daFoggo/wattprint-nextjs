// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}))

import { clearSettled, settle } from "@/lib/settled-actions"

import { PlanSettled } from "../components/plan-settled"

const done = (kind: string, over = {}) => ({
  id: "a1",
  kind,
  undone: false,
  ref: "plan-1",
  title: "Start a savings plan",
  detail: "Until 31 Dec",
  ...over,
})

afterEach(() => {
  cleanup()
  clearSettled()
})

describe("PlanSettled", () => {
  it("says nothing until Wappi starts or stops a plan", () => {
    const { container } = render(<PlanSettled planId={null} />)
    expect(container.textContent).toBe("")
  })

  it("shows a plan Wappi started while the page still has none, then gives way to it", () => {
    const { container, rerender } = render(<PlanSettled planId={null} />)
    act(() => settle(done("start_plan")))
    expect(screen.getByText("Until 31 Dec")).toBeTruthy()
    rerender(<PlanSettled planId="plan-1" />)
    expect(container.textContent).toBe("")
  })

  it("says a plan Wappi stopped is stopped while the page still lists it running", () => {
    const { container, rerender } = render(<PlanSettled planId="plan-1" />)
    act(() => settle(done("stop_plan", { title: "Stop the savings plan" })))
    expect(screen.getByText("Stop the savings plan")).toBeTruthy()
    rerender(<PlanSettled planId={null} />)
    expect(container.textContent).toBe("")
  })

  it("says nothing about a plan Wappi started and then withdrew", () => {
    const { container } = render(<PlanSettled planId={null} />)
    act(() => settle(done("start_plan", { undone: true })))
    expect(container.textContent).toBe("")
  })
})
