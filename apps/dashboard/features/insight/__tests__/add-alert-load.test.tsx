// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
  useLocale: () => "en",
}))

import { AddAlert } from "../components/add-alert"

afterEach(cleanup)

const props = (
  loadSources: () => Promise<{ sources: never[]; price: number | null }>
) =>
  ({
    loadSources,
    devices: [],
    save: vi.fn(),
    setEvent: vi.fn(),
    readLongest: vi.fn(),
  }) as unknown as Parameters<typeof AddAlert>[0]

describe("AddAlert", () => {
  it("reads the sources only when the sheet opens, once", async () => {
    const loadSources = vi.fn(async () => ({ sources: [], price: 3000 }))
    render(<AddAlert {...props(loadSources)} />)
    expect(loadSources).not.toHaveBeenCalled()
    fireEvent.click(screen.getByText("button"))
    await waitFor(() => expect(loadSources).toHaveBeenCalledTimes(1))
    fireEvent.keyDown(document, { key: "Escape" })
    fireEvent.click(screen.getByText("button"))
    expect(loadSources).toHaveBeenCalledTimes(1)
  })

  it("says so when the sources cannot be read", async () => {
    const loadSources = vi.fn(async () => {
      throw new Error("down")
    })
    render(<AddAlert {...props(loadSources)} />)
    fireEvent.click(screen.getByText("button"))
    await waitFor(() => expect(screen.getByText("loadFailed")).toBeTruthy())
  })

  it("reads again when the sheet is reopened after a failed read", async () => {
    const loadSources = vi
      .fn()
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValue({ sources: [], price: 3000 })
    render(<AddAlert {...props(loadSources)} />)
    fireEvent.click(screen.getByText("button"))
    await waitFor(() => expect(screen.getByText("loadFailed")).toBeTruthy())
    fireEvent.keyDown(document, { key: "Escape" })
    fireEvent.click(screen.getByText("button"))
    await waitFor(() => expect(loadSources).toHaveBeenCalledTimes(2))
    await waitFor(() => expect(screen.queryByText("loadFailed")).toBeNull())
  })
})
