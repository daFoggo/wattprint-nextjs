// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { AlertPager } from "../alert-pager"

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, v?: Record<string, number>) =>
    v ? `${key} ${v.page}/${v.count}` : key,
}))
vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: React.ComponentProps<"a">) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))
afterEach(cleanup)

describe("AlertPager", () => {
  it("renders nothing for a single page", () => {
    const { container } = render(<AlertPager page={1} pageCount={1} />)
    expect(container.firstChild).toBeNull()
  })

  it("links to the neighbours, with page 1 as the bare path", () => {
    render(<AlertPager page={2} pageCount={3} />)
    expect(screen.getByText("prev").closest("a")?.getAttribute("href")).toBe(
      "/dashboard/alerts"
    )
    expect(screen.getByText("next").closest("a")?.getAttribute("href")).toBe(
      "/dashboard/alerts?page=3"
    )
    expect(screen.getByText("of 2/3")).toBeTruthy()
  })

  it("turns the missing neighbour at either end into a disabled mark, not a link", () => {
    const { rerender } = render(<AlertPager page={1} pageCount={3} />)
    expect(screen.getByText("prev").closest("a")).toBeNull()
    expect(screen.getByText("prev").getAttribute("aria-disabled")).toBe("true")
    rerender(<AlertPager page={3} pageCount={3} />)
    expect(screen.getByText("next").closest("a")).toBeNull()
  })
})
