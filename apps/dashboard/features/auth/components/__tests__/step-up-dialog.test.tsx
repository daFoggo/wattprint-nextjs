// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("next-intl", () => ({
  useLocale: () => "vi",
  useTranslations: () => (key: string) => key,
}))
vi.mock("next/navigation", () => ({
  unstable_rethrow: () => {},
}))

const sendStepUpAction = vi.fn()
const verifyStepUpAction = vi.fn()
const reauthAction = vi.fn()
vi.mock("../../account-actions", () => ({
  sendStepUpAction: (...a: unknown[]) => sendStepUpAction(...a),
  verifyStepUpAction: (...a: unknown[]) => verifyStepUpAction(...a),
  reauthAction: (...a: unknown[]) => reauthAction(...a),
}))

import { StepUpDialog } from "../step-up-dialog"

afterEach(cleanup)

describe("StepUpDialog", () => {
  beforeEach(() => {
    sendStepUpAction.mockReset()
    verifyStepUpAction.mockReset()
    reauthAction.mockReset()
  })

  it("recovers from a rejected send action and shows a failure message", async () => {
    const user = userEvent.setup()
    sendStepUpAction.mockRejectedValue(new Error("503 down"))

    render(
      <StepUpDialog
        purpose="password"
        totp={false}
        open
        onClose={vi.fn()}
        onVerified={vi.fn()}
      />
    )

    await user.click(screen.getByRole("button", { name: "send" }))

    expect(await screen.findByText("unavailable")).toBeTruthy()
    const retryButton = screen.getByRole("button", { name: "retry" })
    expect(retryButton.hasAttribute("disabled")).toBe(false)
  })

  it("recovers from a rejected verify action and shows a failure message", async () => {
    const user = userEvent.setup()
    sendStepUpAction.mockResolvedValue({ ok: true })
    verifyStepUpAction.mockRejectedValue(new Error("503 down"))

    render(
      <StepUpDialog
        purpose="password"
        totp={false}
        open
        onClose={vi.fn()}
        onVerified={vi.fn()}
      />
    )

    await user.click(screen.getByRole("button", { name: "send" }))
    const input = await screen.findByRole("textbox", { name: "codeLabel" })
    await user.type(input, "123456")

    expect(await screen.findByText("unavailable")).toBeTruthy()
  })

  it("allows retry when starting browser re-authentication fails", async () => {
    const user = userEvent.setup()
    reauthAction.mockRejectedValue(new Error("503 down"))

    render(
      <StepUpDialog
        purpose="password"
        totp
        open
        onClose={vi.fn()}
        onVerified={vi.fn()}
      />
    )

    await user.click(screen.getByRole("button", { name: "reauth" }))

    expect(await screen.findByText("unavailable")).toBeTruthy()
    await user.click(screen.getByRole("button", { name: "reauth" }))
    expect(reauthAction).toHaveBeenCalledTimes(2)
  })
})
