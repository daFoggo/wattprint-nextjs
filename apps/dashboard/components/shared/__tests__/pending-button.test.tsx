import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import { PendingButton } from "../pending-button"

const form = vi.hoisted(() => ({ pending: false }))
vi.mock("react-dom", async (original) => ({
  ...(await original<typeof import("react-dom")>()),
  useFormStatus: () => form,
}))

const busy = (button: React.ReactElement) =>
  renderToStaticMarkup(button).includes('aria-busy="true"')

describe("PendingButton", () => {
  it("is busy for a submit button while its form runs, not for other buttons", () => {
    form.pending = true
    expect(busy(<PendingButton type="submit">Go</PendingButton>)).toBe(true)
    expect(busy(<PendingButton>Go</PendingButton>)).toBe(false)
    form.pending = false
    expect(busy(<PendingButton type="submit">Go</PendingButton>)).toBe(false)
  })

  it("is busy when loading, and keeps its label", () => {
    const html = renderToStaticMarkup(<PendingButton loading>Go</PendingButton>)
    expect(html).toContain('aria-busy="true"')
    expect(html).not.toContain("Saving")
  })
})
