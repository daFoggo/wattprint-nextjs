// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { AlertFeedback } from "../alert-feedback"

vi.mock("next-intl", () => ({
  useLocale: () => "vi",
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key} ${JSON.stringify(values)}` : key,
}))
afterEach(cleanup)

describe("AlertFeedback", () => {
  it("reports the verdict and then thanks the viewer", async () => {
    const user = userEvent.setup()
    const onFeedback = vi.fn(async () => {})
    render(<AlertFeedback id="a1" given={null} onFeedback={onFeedback} />)

    await user.click(screen.getByRole("button", { name: "useful" }))

    expect(onFeedback).toHaveBeenCalledWith("a1", "useful")
    expect(await screen.findByText("thanks")).toBeTruthy()
    expect(screen.queryByRole("button")).toBeNull()
  })

  it("sends not_anomaly and notes it", async () => {
    const user = userEvent.setup()
    const onFeedback = vi.fn(async () => {})
    render(<AlertFeedback id="a2" given={null} onFeedback={onFeedback} />)

    await user.click(screen.getByRole("button", { name: "notAnomaly" }))

    expect(onFeedback).toHaveBeenCalledWith("a2", "not_anomaly")
    expect(await screen.findByText("noted")).toBeTruthy()
  })

  it("does not ask again for an alert already answered", () => {
    render(<AlertFeedback id="a3" given="useful" onFeedback={vi.fn()} />)
    expect(screen.getByText("thanks")).toBeTruthy()
    expect(screen.queryByRole("button")).toBeNull()
  })
})
