import { describe, expect, it } from "vitest"

import en from "../../messages/en/legal.json"
import vi from "../../messages/vi/legal.json"

describe("privacy policy recipients", () => {
  it("names AstralX only as a past recipient", () => {
    for (const m of [vi, en]) {
      for (const item of Object.values(m.privacy.sharing.items)) {
        // The recipient is the bold name that opens each item.
        expect(item).not.toMatch(/^<strong>[^<]*AstralX/)
        if (/AstralX/.test(item)) expect(item).toMatch(/2026/)
      }
    }
  })
})
