import { describe, expect, it } from "vitest"

import { afterSignInHref, isActionStatus, isGuest } from "../account"

describe("afterSignInHref", () => {
  it("returns to the account tab with the outcome of an account action", () => {
    expect(afterSignInHref("success")).toBe(
      "/dashboard/settings/account?action=success"
    )
    expect(afterSignInHref("cancelled")).toBe(
      "/dashboard/settings/account?action=cancelled"
    )
  })
  it("uses the reauth cookie only when kc_action_status is null", () => {
    expect(afterSignInHref(null, "reauth")).toBe(
      "/dashboard/settings/account?action=reauth"
    )
    expect(afterSignInHref("success", "reauth")).toBe(
      "/dashboard/settings/account?action=success"
    )
    expect(afterSignInHref("cancelled", "reauth")).toBe(
      "/dashboard/settings/account?action=cancelled"
    )
    expect(afterSignInHref("x", "reauth")).toBe("/dashboard")
    expect(isActionStatus("reauth")).toBe(true)
  })
  it("goes to the dashboard otherwise, never to a value from the URL", () => {
    expect(afterSignInHref(null)).toBe("/dashboard")
    expect(afterSignInHref("https://evil.example")).toBe("/dashboard")
  })
})

describe("isGuest", () => {
  it("knows a demo guest by its address", () => {
    expect(isGuest("guest-0a1b@guest.wattprint.local")).toBe(true)
    expect(isGuest("an@example.com")).toBe(false)
    expect(isGuest(undefined)).toBe(false)
  })
})
