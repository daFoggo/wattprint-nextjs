// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { DeleteRow } from "../delete-row"

vi.mock("next-intl", () => ({
  useLocale: () => "vi",
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key} ${JSON.stringify(values)}` : key,
}))
afterEach(cleanup)

const row = (onConfirm: () => Promise<string | void>) =>
  render(
    <DeleteRow
      hint="hint"
      open="openRow"
      question="Delete everything?"
      loses={["readings", "bills"]}
      onConfirm={onConfirm}
    />
  )

describe("DeleteRow", () => {
  it("lists what is lost and deletes only after the dialog is confirmed", async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn(async () => {})
    row(onConfirm)

    await user.click(screen.getByRole("button", { name: "openRow" }))
    expect(onConfirm).not.toHaveBeenCalled()
    expect(screen.getByText("Delete everything?")).toBeTruthy()
    expect(screen.getByText("bills")).toBeTruthy()

    await user.click(screen.getByRole("button", { name: "confirm" }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(await screen.findByText("done")).toBeTruthy()
  })

  it("shows the refusal the action returns and stays open", async () => {
    const user = userEvent.setup()
    row(async () => "Not allowed")

    await user.click(screen.getByRole("button", { name: "openRow" }))
    await user.click(screen.getByRole("button", { name: "confirm" }))

    expect(await screen.findByText("Not allowed")).toBeTruthy()
    expect(screen.queryByText("done")).toBeNull()
  })

  it("says it failed when the action throws", async () => {
    const user = userEvent.setup()
    const log = vi.spyOn(console, "error").mockImplementation(() => {})
    row(async () => {
      throw new Error("network")
    })

    await user.click(screen.getByRole("button", { name: "openRow" }))
    await user.click(screen.getByRole("button", { name: "confirm" }))

    expect(await screen.findByText("failed")).toBeTruthy()
    log.mockRestore()
  })
})
