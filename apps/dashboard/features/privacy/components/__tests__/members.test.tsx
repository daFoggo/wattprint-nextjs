// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import type { Member } from "../../schemas"
import { Members } from "../members"

vi.mock("next-intl", () => ({
  useLocale: () => "vi",
  useTranslations: () => (key: string) => key,
}))
vi.mock("../../actions", () => ({
  inviteAction: vi.fn(),
  leaveHomeAction: vi.fn(),
  removeMemberAction: vi.fn(),
  setMemberDetailAction: vi.fn(),
}))
afterEach(cleanup)

const people = (n: number): Member[] =>
  Array.from({ length: n }, (_, i) => ({
    user_id: `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`,
    name: `Person${i}`,
    email: `p${i}@example.com`,
    role: i === 0 ? "owner" : "member",
    detail: "full",
  }))

describe("Members search", () => {
  it("has no search field for a small household", () => {
    render(<Members members={people(3)} role="owner" />)
    expect(screen.queryByRole("searchbox")).toBeNull()
  })

  it("filters a large household after typing, and says when no one matches", async () => {
    const user = userEvent.setup()
    render(<Members members={people(9)} role="owner" />)
    expect(screen.getAllByRole("listitem")).toHaveLength(9)

    const field = screen.getByRole("searchbox")
    await user.type(field, "person7")
    expect(await screen.findByText("Person7")).toBeTruthy()
    await vi.waitFor(() => expect(screen.getAllByRole("listitem")).toHaveLength(1))

    await user.clear(field)
    await user.type(field, "zzz")
    expect(await screen.findByText("noMatchTitle")).toBeTruthy()
  })
})
