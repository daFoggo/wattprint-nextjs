// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("next-intl", () => ({
  useLocale: () => "vi",
  useTranslations: () => (key: string) => key,
}))
vi.mock("next/navigation", () => ({
  unstable_rethrow: () => {},
}))
vi.mock("@workspace/ui/components/hairline/code-input", async (importOriginal) => {
  const { CodeInput } =
    await importOriginal<typeof import("@workspace/ui/components/hairline/code-input")>()
  return {
    CodeInput: (props: React.ComponentProps<typeof CodeInput>) => (
      <CodeInput {...props} resendAfter={0} />
    ),
  }
})
vi.mock("@/i18n/navigation", () => ({
  Link: ({
    href,
    children,
  }: {
    href: string
    children: React.ReactNode
  }) => <a href={href}>{children}</a>,
}))

const changePasswordAction = vi.fn()
const requestEmailChangeAction = vi.fn()
const confirmEmailChangeAction = vi.fn()
const sendStepUpAction = vi.fn()
const verifyStepUpAction = vi.fn()
const reauthAction = vi.fn()
vi.mock("@/features/auth/account-actions", () => ({
  changePasswordAction: (...a: unknown[]) => changePasswordAction(...a),
  requestEmailChangeAction: (...a: unknown[]) => requestEmailChangeAction(...a),
  confirmEmailChangeAction: (...a: unknown[]) => confirmEmailChangeAction(...a),
  sendStepUpAction: (...a: unknown[]) => sendStepUpAction(...a),
  verifyStepUpAction: (...a: unknown[]) => verifyStepUpAction(...a),
  reauthAction: (...a: unknown[]) => reauthAction(...a),
}))

import { DeleteAccountRow } from "../delete-account-row"
import { EmailRow } from "../email-row"
import { PasswordRow } from "../password-row"

afterEach(cleanup)

describe("account settings rows error handling", () => {
  beforeEach(() => {
    for (const fn of [
      changePasswordAction,
      requestEmailChangeAction,
      confirmEmailChangeAction,
      sendStepUpAction,
      verifyStepUpAction,
    ]) {
      fn.mockReset()
    }
  })

  it("PasswordRow recovers from a rejected action and resets pending", async () => {
    const user = userEvent.setup()
    changePasswordAction.mockRejectedValue(new Error("503 down"))

    render(
      <ul>
        <PasswordRow hasPassword totp={false} />
      </ul>
    )

    await user.click(screen.getByRole("button", { name: "change" }))
    await user.type(screen.getByLabelText("newLabel"), "StrongPass123!")
    await user.click(screen.getByRole("button", { name: "save" }))

    expect(await screen.findByText("unavailable")).toBeTruthy()
    const retryButton = screen.getByRole("button", { name: "retry" })
    expect(retryButton.hasAttribute("disabled")).toBe(false)
  })

  it("PasswordRow reports success and links to sessions when revocation fails", async () => {
    const user = userEvent.setup()
    changePasswordAction.mockResolvedValue({ ok: true, sessionsRevoked: false })
    render(
      <ul>
        <PasswordRow hasPassword totp={false} />
      </ul>
    )

    await user.click(screen.getByRole("button", { name: "change" }))
    await user.type(screen.getByLabelText("newLabel"), "StrongPass123!")
    await user.click(screen.getByRole("button", { name: "save" }))

    expect(await screen.findByText("saved")).toBeTruthy()
    expect(screen.getByText("revocationIncomplete")).toBeTruthy()
    expect(screen.getByRole("link", { name: "view" }).getAttribute("href")).toBe(
      "#sessions"
    )
  })

  it("EmailRow reports success and links to sessions when revocation fails", async () => {
    const user = userEvent.setup()
    requestEmailChangeAction.mockResolvedValue({ ok: true })
    confirmEmailChangeAction.mockResolvedValue({ ok: true, sessionsRevoked: false })
    render(
      <ul>
        <EmailRow email="old@example.com" totp={false} />
      </ul>
    )

    await user.click(screen.getByRole("button", { name: "open" }))
    await user.type(screen.getByLabelText("newLabel"), "new@example.com")
    await user.click(screen.getByRole("button", { name: "sendCode" }))
    await user.type(
      await screen.findByRole("textbox", { name: "codeLabel" }),
      "123456"
    )

    expect(await screen.findByText("saved")).toBeTruthy()
    expect(screen.getByText("revocationIncomplete")).toBeTruthy()
    expect(screen.getByRole("link", { name: "view" }).getAttribute("href")).toBe(
      "#sessions"
    )
  })

  it("EmailRow can resend a locked code without retyping the address", async () => {
    const user = userEvent.setup()
    requestEmailChangeAction.mockResolvedValue({ ok: true })
    confirmEmailChangeAction.mockResolvedValue({ ok: false, error: "codeLocked" })

    render(
      <ul>
        <EmailRow email="old@example.com" totp={false} />
      </ul>
    )

    await user.click(screen.getByRole("button", { name: "open" }))
    await user.type(screen.getByLabelText("newLabel"), "new@example.com")
    await user.click(screen.getByRole("button", { name: "sendCode" }))

    await user.type(await screen.findByRole("textbox", { name: "codeLabel" }), "123456")
    expect(await screen.findByText("codeLocked")).toBeTruthy()
    await user.click(screen.getByRole("button", { name: "Resend code" }))

    expect(requestEmailChangeAction).toHaveBeenCalledTimes(2)
    expect(requestEmailChangeAction).toHaveBeenLastCalledWith("new@example.com", null)
  })

  it("DeleteAccountRow does not keep stale stepUpRequired error next to a later error", async () => {
    const user = userEvent.setup()
    sendStepUpAction.mockResolvedValue({ ok: true })
    verifyStepUpAction.mockResolvedValue({ ok: true, token: "su-del" })
    const action = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        error: "stepUpRequired",
        stepUp: true,
      })
      .mockResolvedValueOnce({
        ok: false,
        error: "homeHasMembers",
        household: true,
      })

    render(<DeleteAccountRow action={action} totp={false} />)

    await user.click(screen.getByRole("button", { name: "open" }))
    await user.click(screen.getByRole("button", { name: "confirm" }))

    await user.click(await screen.findByRole("button", { name: "send" }))
    await user.type(
      await screen.findByRole("textbox", { name: "codeLabel" }),
      "123456"
    )

    expect(await screen.findByText("homeHasMembers")).toBeTruthy()
    expect(screen.queryByText("stepUpRequired")).toBeNull()
    expect(screen.queryByText("done")).toBeNull()
  })
})
