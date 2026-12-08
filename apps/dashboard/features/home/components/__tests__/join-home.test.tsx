// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { JoinHome } from "../join-home"

vi.mock("next-intl", () => ({
  useLocale: () => "vi",
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key} ${JSON.stringify(values)}` : key,
}))
afterEach(cleanup)

describe("JoinHome", () => {
  it("keeps the join button off until a code is typed", async () => {
    const user = userEvent.setup()
    render(<JoinHome action={vi.fn()} />)
    const button = screen.getByRole("button", { name: "submit" })
    expect((button as HTMLButtonElement).disabled).toBe(true)

    await user.type(screen.getByRole("textbox"), "  ")
    expect((button as HTMLButtonElement).disabled).toBe(true)

    await user.type(screen.getByRole("textbox"), "ABC123")
    expect((button as HTMLButtonElement).disabled).toBe(false)
  })

  it("sends the typed code and shows the refusal the action returns", async () => {
    const user = userEvent.setup()
    const action = vi.fn(async () => ({ error: "Code expired" }))
    render(<JoinHome action={action} />)

    await user.type(screen.getByRole("textbox"), "ABC123")
    await user.click(screen.getByRole("button", { name: "submit" }))

    expect(action).toHaveBeenCalledWith("ABC123")
    expect(await screen.findByText("Code expired")).toBeTruthy()
  })

  it("shows no error when the action succeeds", async () => {
    const user = userEvent.setup()
    const action = vi.fn(async () => {})
    render(<JoinHome action={action} />)

    await user.type(screen.getByRole("textbox"), "OK")
    await user.click(screen.getByRole("button", { name: "submit" }))

    expect(action).toHaveBeenCalledTimes(1)
    expect(screen.queryByText("Code expired")).toBeNull()
  })
})
