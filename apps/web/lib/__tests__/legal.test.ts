import { describe, expect, it } from "vitest"

import en from "../../messages/en/legal.json"
import vi from "../../messages/vi/legal.json"

describe("privacy policy recipients", () => {
  it("names OpenRouter as the voice recipient", () => {
    for (const m of [vi, en])
      expect(m.privacy.sharing.items.voice).toMatch(/^<strong>OpenRouter/)
  })

  it("never says voice is suspended", () => {
    for (const m of [vi, en])
      for (const item of Object.values(m.privacy.sharing.items))
        expect(item).not.toMatch(/suspended|tạm ngưng/i)
  })
})
