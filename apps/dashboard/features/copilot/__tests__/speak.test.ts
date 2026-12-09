import { describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))
const { apiResponse } = vi.hoisted(() => ({ apiResponse: vi.fn() }))
vi.mock("@/lib/http", () => ({ apiFetch: vi.fn(), apiResponse }))

import { speak } from "../server"

describe("speak", () => {
  it("posts the text and language to the backend voice route, stoppable", async () => {
    const signal = new AbortController().signal
    await speak("t", { text: "Chào bạn.", lang: "vi" }, signal)
    const [path, init] = apiResponse.mock.calls.at(-1)!
    expect(path).toBe("/copilot/voice/speak")
    expect(init.method).toBe("POST")
    expect(JSON.parse(init.body)).toEqual({ text: "Chào bạn.", lang: "vi" })
    expect(init.signal).toBe(signal)
  })
})
