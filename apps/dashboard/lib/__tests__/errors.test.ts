import { describe, expect, it } from "vitest"

import {
  ApiError,
  errorCode,
  getErrorMessage,
  isExpectedDataError,
  isNoHome,
  ruleOf,
} from "../errors"

describe("errors", () => {
  it("treats only backend 4xx as an expected, returnable error", () => {
    expect(isExpectedDataError(new ApiError(422, "bad"))).toBe(true)
    expect(isExpectedDataError(new ApiError(500, "boom"))).toBe(false)
    expect(isExpectedDataError(new Error("plain"))).toBe(false)
  })

  it("reads the refusing rule from the body, else from the message prefix", () => {
    expect(ruleOf(new ApiError(409, "x", { rule: "TM-2" }))).toBe("TM-2")
    expect(ruleOf(new ApiError(409, "PL-7: too late"))).toBe("PL-7")
    expect(ruleOf(new ApiError(409, "no rule here"))).toBeUndefined()
  })

  it("uses the error message, else the fallback", () => {
    expect(getErrorMessage(new Error("down"), "fallback")).toBe("down")
    expect(getErrorMessage(new Error(""), "fallback")).toBe("fallback")
    expect(getErrorMessage("string", "fallback")).toBe("fallback")
  })

  it("tells a missing home from any other 404", () => {
    expect(isNoHome(new ApiError(404, "x", { code: "home_not_found" }))).toBe(
      true
    )
    expect(isNoHome(new ApiError(404, "x", { code: "other" }))).toBe(false)
    expect(isNoHome(new ApiError(500, "x", { code: "home_not_found" }))).toBe(
      false
    )
  })
})

describe("errorCode", () => {
  it("reads a string code from the body and nothing else", () => {
    expect(errorCode(new ApiError(403, "x", { code: "home_read_only" }))).toBe(
      "home_read_only"
    )
    for (const body of [undefined, null, "text", {}, { code: 5 }, []]) {
      expect(errorCode(new ApiError(400, "x", body))).toBeUndefined()
    }
  })
})
