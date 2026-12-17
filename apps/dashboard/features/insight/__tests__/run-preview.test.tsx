// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, v?: { count?: number }) =>
    v?.count === undefined ? key : `${key} ${v.count}`,
  useLocale: () => "en",
}))

import { RunPreview } from "../components/add-alert"

afterEach(cleanup)

describe("RunPreview", () => {
  it("reads the device's runs only when shown, once, and then counts them", async () => {
    const read = vi.fn(async () => [30, 90, 120])
    render(<RunPreview deviceId="d1" read={read} value={60} />)
    expect(read).toHaveBeenCalledTimes(1)
    expect(read).toHaveBeenCalledWith("d1")
    await waitFor(() => expect(screen.getByText("preview 2")).toBeTruthy())
  })

  it("shows no preview, not a broken sheet, when the read fails", async () => {
    const read = vi.fn(async () => {
      throw new Error("backend down")
    })
    render(<RunPreview deviceId="d1" read={read} value={60} />)
    await waitFor(() => expect(screen.getByText("noPreview")).toBeTruthy())
  })
})
