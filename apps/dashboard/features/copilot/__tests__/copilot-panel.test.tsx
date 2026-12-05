import { renderToStaticMarkup } from "react-dom/server"
import { beforeEach, describe, expect, it, vi } from "vitest"

const panelState = vi.hoisted(() => ({
  panelOpen: false,
  setPanelOpen: vi.fn(),
  returnToRef: { current: "/dashboard" },
  toggleRef: { current: null },
}))

const dynamicCalls = vi.hoisted(() => ({ renderLoading: false }))

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}))

vi.mock("@/i18n/navigation", () => ({
  usePathname: () => "/dashboard",
  useRouter: () => ({ push: vi.fn() }),
}))

vi.mock("@/hooks/use-media-query", () => ({
  useMediaQuery: () => false,
}))

vi.mock("../components/copilot-provider", () => ({
  usePanel: () => panelState,
  useCopilot: () => ({ select: vi.fn() }),
}))

vi.mock("next/dynamic", () => ({
  default: (
    _loader: () => Promise<unknown>,
    opts?: { loading?: () => React.ReactNode }
  ) => {
    return function MockDynamic() {
      return dynamicCalls.renderLoading && opts?.loading ? (
        <>{opts.loading()}</>
      ) : (
        <div data-testid="dynamic-panel-body" />
      )
    }
  },
}))

import { CopilotPanel } from "../components/copilot-panel"

describe("CopilotPanel lazy loading", () => {
  beforeEach(() => {
    panelState.panelOpen = false
    dynamicCalls.renderLoading = false
  })

  it("keeps the heavy panel body unmounted while closed", () => {
    const html = renderToStaticMarkup(<CopilotPanel />)
    expect(html).toContain('data-state="closed"')
    expect(html).not.toContain('data-testid="dynamic-panel-body"')
    expect(html).not.toContain('aria-busy="true"')
  })

  it("mounts the dynamic body when open and renders a sized skeleton while loading", () => {
    panelState.panelOpen = true
    dynamicCalls.renderLoading = true
    const html = renderToStaticMarkup(<CopilotPanel />)
    expect(html).toContain('data-state="open"')
    expect(html).toContain('aria-busy="true"')
    expect(html).toContain('aria-hidden="true"')
    expect(html).not.toContain("<textarea")
  })
})
