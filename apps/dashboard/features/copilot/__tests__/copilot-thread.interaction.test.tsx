// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const copilot = vi.hoisted(() => ({
  active: undefined,
  status: "ready" as const,
  reaction: undefined,
  threads: [],
  loaded: false,
  consents: undefined as Partial<Record<"wappi", boolean>> | undefined,
  consentsFailed: false,
  send: vi.fn(),
  stop: vi.fn(),
  select: vi.fn(),
  loadConsents: vi.fn(),
  askConsent: vi.fn(),
}))

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
  useLocale: () => "en",
}))
vi.mock("@/i18n/navigation", () => ({ usePathname: () => "/dashboard" }))
vi.mock("../components/copilot-provider", () => ({
  NEW: "new:",
  useCopilot: () => copilot,
}))
vi.mock("../components/wappi-avatar", () => ({
  WappiAvatar: () => <div data-testid="wappi-avatar" />,
}))

import { CopilotThread } from "../components/copilot-thread"

describe("CopilotThread interaction", () => {
  beforeEach(() => {
    copilot.consents = undefined
    copilot.consentsFailed = false
    vi.clearAllMocks()
  })
  afterEach(cleanup)

  it("sends the question of a suggestion when it is clicked", async () => {
    copilot.consents = { wappi: true }
    render(<CopilotThread variant="panel" />)
    await userEvent.click(
      screen.getByRole("button", { name: "suggestions.bill" })
    )
    expect(copilot.send).toHaveBeenCalledWith("suggestions.bill")
  })

  it("lets the user type a question into the composer", async () => {
    copilot.consents = { wappi: true }
    render(<CopilotThread variant="page" />)
    const field = screen.getByRole("textbox")
    await userEvent.type(field, "Why is my bill high?")
    expect((field as HTMLTextAreaElement).value).toBe("Why is my bill high?")
  })

  it("opens the consent invite from the required state", async () => {
    copilot.consents = { wappi: false }
    render(<CopilotThread variant="panel" />)
    await userEvent.click(
      screen.getByRole("button", { name: "consent.required.action" })
    )
    expect(copilot.askConsent).toHaveBeenCalledWith("wappi")
  })

  it("reads the consents again from the retry button", async () => {
    copilot.consentsFailed = true
    render(<CopilotThread variant="panel" />)
    copilot.loadConsents.mockClear() // the thread also reads once on mount
    await userEvent.click(
      screen.getByRole("button", { name: "loadFailed.retry" })
    )
    expect(copilot.loadConsents).toHaveBeenCalledTimes(1)
  })
})
