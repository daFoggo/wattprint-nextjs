// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const push = vi.fn()
const setTheme = vi.fn()
const switchLocale = vi.fn()
let theme = "system"
vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
  useLocale: () => "vi",
}))
vi.mock("next-themes", () => ({ useTheme: () => ({ theme, setTheme }) }))
vi.mock("@/i18n/switch-locale", () => ({
  switchLocale: (...a: unknown[]) => switchLocale(...a),
}))
vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => "/dashboard/alerts",
  Link: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}))

import { UiCommands } from "../components/ui-commands"
import type { UiCommand } from "../schemas"

let n = 0
const cmd = (over: Partial<UiCommand>): UiCommand => ({
  id: `c-${n++}`,
  kind: "navigate",
  auto: false,
  ...over,
})
const nav = (auto = false) =>
  cmd({ kind: "navigate", auto, target: { key: "bill", params: {} } })

beforeEach(() => {
  theme = "system"
  vi.clearAllMocks()
})
afterEach(cleanup)

describe("UiCommands", () => {
  it("shows a navigate as a chip and goes there by itself only for a fresh, finished, single auto navigate", () => {
    render(<UiCommands commands={[nav(true)]} settled fresh />)
    expect(screen.getByRole("link").getAttribute("href")).toBe(
      "/dashboard/bill"
    )
    expect(push).toHaveBeenCalledExactlyOnceWith("/dashboard/bill")
  })

  it("never navigates by itself while streaming, from history, or with more than one command", () => {
    const a = nav(true)
    render(<UiCommands commands={[a]} settled={false} fresh />)
    cleanup()
    render(<UiCommands commands={[nav(true)]} settled fresh={false} />)
    cleanup()
    render(
      <UiCommands
        commands={[nav(true), cmd({ kind: "set_theme", value: "dark" })]}
        settled
        fresh
      />
    )
    expect(push).not.toHaveBeenCalled()
  })

  it("does not open a page by itself unless the backend said auto", () => {
    render(<UiCommands commands={[nav(false)]} settled fresh />)
    expect(screen.getByRole("link")).toBeTruthy()
    expect(push).not.toHaveBeenCalled()
  })

  it("ignores a navigate whose target is not in the allowlist", () => {
    const bad = cmd({
      kind: "navigate",
      auto: true,
      target: { key: "admin", params: {} },
    })
    render(<UiCommands commands={[bad]} settled fresh />)
    expect(screen.queryByRole("link")).toBeNull()
    expect(push).not.toHaveBeenCalled()
  })

  it("applies a theme once the answer is done, and undoes it to the one before", async () => {
    const c = cmd({ kind: "set_theme", value: "dark" })
    const { rerender } = render(
      <UiCommands commands={[c]} settled={false} fresh />
    )
    expect(setTheme).not.toHaveBeenCalled()
    rerender(<UiCommands commands={[c]} settled fresh />)
    expect(setTheme).toHaveBeenCalledExactlyOnceWith("dark")
    theme = "dark"
    rerender(<UiCommands commands={[c]} settled fresh />)
    await userEvent.click(screen.getByRole("button", { name: "undo" }))
    expect(setTheme).toHaveBeenLastCalledWith("system")
  })

  it("does not apply a theme from a stored chat, but lets the user tap it", async () => {
    render(
      <UiCommands
        commands={[cmd({ kind: "set_theme", value: "light" })]}
        settled
        fresh={false}
      />
    )
    expect(setTheme).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole("button", { name: "theme.light" }))
    expect(setTheme).toHaveBeenCalledWith("light")
  })

  it("switches the language only after done and only on a tap", async () => {
    const c = cmd({ kind: "set_language", value: "en" })
    const { rerender } = render(
      <UiCommands commands={[c]} settled={false} fresh />
    )
    expect(screen.queryByRole("button")).toBeNull()
    rerender(<UiCommands commands={[c]} settled fresh />)
    expect(switchLocale).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole("button", { name: "language.en" }))
    expect(switchLocale).toHaveBeenCalledExactlyOnceWith(
      "/dashboard/alerts",
      "en"
    )
  })

  it("drops a value it does not know", () => {
    render(
      <UiCommands
        commands={[
          cmd({ kind: "set_theme", value: "neon" }),
          cmd({ kind: "set_language", value: "fr" }),
        ]}
        settled
        fresh
      />
    )
    expect(screen.queryByRole("button")).toBeNull()
    expect(setTheme).not.toHaveBeenCalled()
  })
})
