// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import type { PastBill } from "../../schemas"
import { PastBills } from "../past-bills"

vi.mock("next-intl", () => ({
  useLocale: () => "vi",
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key} ${JSON.stringify(values)}` : key,
}))
vi.mock("@/components/shared/nav-links", () => ({
  CardLink: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}))
afterEach(cleanup)

const bill = (start: string, amount: number, coverage = 1): PastBill => ({
  period_start: start,
  period_end: start,
  kwh: 100,
  amount,
  coverage,
  tariff_straddle: false,
  month: start.slice(0, 7),
})

describe("PastBills", () => {
  it("lists bills newest first and compares each with the cycle before", () => {
    render(
      <PastBills
        bills={[
          bill("2026-09-01", 1000),
          bill("2026-10-01", 1500),
          bill("2026-11-01", 1200),
        ]}
      />
    )
    const rows = screen.getAllByRole("row").slice(1)
    expect(rows).toHaveLength(3)
    // 1200 against 1500 is -20%, 1500 against 1000 is +50%, the oldest has nothing before it.
    expect(within(rows[0]!).getByText(/20%/)).toBeTruthy()
    expect(within(rows[1]!).getByText(/50%/)).toBeTruthy()
    expect(within(rows[2]!).queryByText(/%/)).toBeNull()
  })

  it("keeps only the last six bills and flags a partial one", () => {
    const bills = Array.from({ length: 8 }, (_, i) =>
      bill(`2026-0${i + 1}-01`, 1000, i === 7 ? 0.8 : 1)
    )
    render(<PastBills bills={bills} />)
    expect(screen.getAllByRole("row")).toHaveLength(1 + 6)
    expect(screen.getByText(/^missing/)).toBeTruthy()
  })
})

it("omits a percentage when the previous bill is zero", () => {
  render(
    <PastBills bills={[bill("2026-09-01", 0), bill("2026-10-01", 1500)]} />
  )
  expect(screen.queryAllByText(/∞|NaN/)).toHaveLength(0)
})
