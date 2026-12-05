import { renderToStaticMarkup } from "react-dom/server"
import { beforeEach, describe, expect, it, vi } from "vitest"

const copilotState = vi.hoisted(() => ({
  active: undefined,
  status: "ready" as const,
  reaction: undefined,
  threads: [],
  loaded: false,
  consents: undefined as
    Partial<Record<"wappi" | "voice", boolean>> | undefined,
  consentsFailed: false,
  send: vi.fn(),
  stop: vi.fn(),
  select: vi.fn(),
  loadThreads: vi.fn(),
  rename: vi.fn(),
  remove: vi.fn(),
  pin: vi.fn(),
  rate: vi.fn(),
  loadConsents: vi.fn(),
  askConsent: vi.fn(),
  saveConsent: vi.fn(),
  deleteAll: vi.fn(),
  react: vi.fn(),
}))

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
  useLocale: () => "en",
}))

vi.mock("@/i18n/navigation", () => ({
  usePathname: () => "/dashboard",
}))

vi.mock("../components/copilot-provider", () => ({
  NEW: "new:",
  useCopilot: () => copilotState,
}))

vi.mock("../components/wappi-avatar", () => ({
  WappiAvatar: () => <div data-testid="wappi-avatar" />,
}))

import { CopilotThread } from "../components/copilot-thread"

describe("CopilotThread consent gating", () => {
  beforeEach(() => {
    copilotState.consents = undefined
    copilotState.consentsFailed = false
  })

  it.each(["panel", "page"] as const)(
    "renders a skeleton instead of the start screen or composer while consents are unread (%s)",
    (variant) => {
      const html = renderToStaticMarkup(<CopilotThread variant={variant} />)
      expect(html).toContain('aria-busy="true"')
      expect(html).toContain('aria-hidden="true"')
      expect(html).not.toContain("empty.title")
      expect(html).not.toContain("placeholder")
      expect(html).not.toContain("<textarea")
    }
  )

  it("keeps the consentsFailed alert when consents could not be read", () => {
    copilotState.consentsFailed = true
    const html = renderToStaticMarkup(<CopilotThread variant="panel" />)
    expect(html).toContain("consent.unread.title")
    expect(html).not.toContain("empty.title")
  })

  it("renders the consent-required state when wappi consent is not granted", () => {
    copilotState.consents = { wappi: false }
    const html = renderToStaticMarkup(<CopilotThread variant="panel" />)
    expect(html).toContain("consent.required.title")
    expect(html).not.toContain("empty.title")
    expect(html).not.toContain("<textarea")
  })

  it("renders the start screen and composer once wappi consent is granted", () => {
    copilotState.consents = { wappi: true }
    const html = renderToStaticMarkup(<CopilotThread variant="panel" />)
    expect(html).toContain("empty.title")
    expect(html).toContain("<textarea")
  })
})
