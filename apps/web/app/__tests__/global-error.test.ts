import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import GlobalError from "../global-error"

describe("global error", () => {
  it("renders its own html shell with a retry button", () => {
    const html = renderToStaticMarkup(
      createElement(GlobalError, { error: new Error("boom"), retry: () => {} })
    )
    expect(html).toContain('<html lang="vi">')
    expect(html).toContain("Đã có lỗi xảy ra")
    expect(html).toContain("Thử lại")
  })
})