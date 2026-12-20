// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import type { Action } from "../schemas"

type Turn = (audio: Blob, ctx: { signal: AbortSignal }) => Promise<unknown>
const session = vi.hoisted(() => ({ onTurn: undefined as Turn | undefined }))
const copilot = vi.hoisted(() => ({
  send: vi.fn(),
  askConsent: vi.fn(),
  runAction: vi.fn(),
  actionsOf: vi.fn(),
  active: undefined as unknown,
}))
const voice = vi.hoisted(() => ({
  transcribeAudio: vi.fn(),
  classifyReply: vi.fn(),
  speakPart: vi.fn(),
}))

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: object) =>
    values ? `${key} ${JSON.stringify(values)}` : key,
  useLocale: () => "vi",
}))
vi.mock("@workspace/ui/components/hairline/voice-session", () => ({
  useVoiceSession: (opts: { onTurn: Turn }) => {
    session.onTurn = opts.onTurn
    return {
      phase: "idle",
      state: "idle",
      getLevel: () => 0,
      getSpectrum: () => [],
    }
  },
}))
vi.mock("@workspace/ui/components/hairline/voice-talk", () => ({
  VoiceTalk: () => null,
}))
vi.mock("@workspace/ui/components/hairline/dither-horizon", () => ({
  DitherHorizon: () => null,
}))
vi.mock("@workspace/ui/components/hairline/motion", async (original) => ({
  ...(await original<object>()),
  useInteractionReducedMotion: () => true,
}))
vi.mock("../components/wappi-avatar", () => ({
  WappiAvatar: () => null,
  useWappiState: () => "idle",
}))
vi.mock("../components/action-card", () => ({
  ActionCard: ({ action }: { action: Action }) => (
    <div data-testid="card">{action.kind}</div>
  ),
}))
vi.mock("../components/copilot-provider", () => ({
  useCopilot: () => copilot,
}))
vi.mock("../live-speech", () => ({
  canPlayLive: () => false,
  liveSpeech: vi.fn(),
}))
vi.mock("../voice", async (original) => ({
  ...(await original<typeof import("../voice")>()),
  ...voice,
}))

import { VoiceMode } from "../components/voice-mode"

const proposal = (
  status: Action["status"] = "proposed",
  kind = "create_watch"
) =>
  ({
    id: "a1",
    kind,
    status,
    preview: { title: "Báo khi vượt 500.000 đ" },
    expires_at: Date.now() + 600_000,
  }) as Action
const signal = new AbortController().signal
const turn = (heard: string) => {
  voice.transcribeAudio.mockResolvedValueOnce(heard)
  return act(() => session.onTurn!(new Blob(["x"]), { signal }))
}
const spoken = () => voice.speakPart.mock.calls.map(([text]) => String(text))
/** The key of the last sentence Wappi said. */
const said = () => spoken().at(-1)?.split(" ")[0]

beforeEach(() => {
  vi.resetAllMocks()
  voice.speakPart.mockImplementation(async () => new Response("mp3"))
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("stored"))
  )
  copilot.send.mockResolvedValue("m1")
  copilot.runAction.mockResolvedValue(null)
  copilot.actionsOf.mockReturnValue([proposal()])
  copilot.active = {
    id: "t",
    messages: [{ id: "m1", role: "assistant", actions: [proposal()] }],
  }
  render(<VoiceMode size={180} onBack={() => {}} />)
})
afterEach(cleanup)

/** A question whose answer proposes the card, read out after the answer. */
async function proposed() {
  const reply = await turn("Báo tôi khi tiền điện vượt 500 nghìn")
  expect(reply).toBeInstanceOf(Blob)
  expect(spoken().at(-1)).toMatch(/^voice\.confirm\.ask /)
}

describe("VoiceMode: a spoken answer to Wappi's card", () => {
  it("reads the card after the answer, shows it, and runs a clear yes", async () => {
    await proposed()
    expect(screen.getByTestId("card").textContent).toBe("create_watch")
    voice.classifyReply.mockResolvedValueOnce({
      label: "confirm",
      confidence: 0.95,
    })
    // still open when the reply comes in, then confirmed
    copilot.actionsOf
      .mockReturnValueOnce([proposal()])
      .mockReturnValue([proposal("succeeded")])
    await turn("ừ, xác nhận")
    expect(voice.classifyReply).toHaveBeenCalledWith(
      "ừ, xác nhận",
      "a1",
      "vi",
      signal
    )
    expect(copilot.runAction).toHaveBeenCalledWith("m1", "a1", "confirm")
    expect(said()).toBe("voice.confirm.done")
    expect(copilot.send).toHaveBeenCalledTimes(1)
  })

  it("says it failed when the confirm is refused", async () => {
    await proposed()
    voice.classifyReply.mockResolvedValueOnce({
      label: "confirm",
      confidence: 0.95,
    })
    copilot.runAction.mockResolvedValueOnce("action_conflict")
    await turn("ừ")
    expect(said()).toBe("voice.confirm.failed")
  })

  it("asks once more on an unclear reply, then leaves the card for a tap", async () => {
    await proposed()
    voice.classifyReply.mockResolvedValue({ label: "unclear", confidence: 0.4 })
    await turn("hả")
    expect(said()).toBe("voice.confirm.askAgain")
    await turn("gì cơ")
    expect(said()).toBe("voice.confirm.leave")
    expect(copilot.runAction).not.toHaveBeenCalled()
    // the card no longer waits: the next words are a question
    await turn("Hôm nay dùng bao nhiêu điện?")
    expect(copilot.send).toHaveBeenLastCalledWith(
      "Hôm nay dùng bao nhiêu điện?",
      expect.any(Function)
    )
  })

  it("on a change of mind, cancels the card and asks the new request", async () => {
    await proposed()
    voice.classifyReply.mockResolvedValueOnce({
      label: "modify",
      confidence: 0.9,
    })
    await turn("thôi, để 400 nghìn")
    expect(copilot.runAction).toHaveBeenCalledWith("m1", "a1", "cancel")
    expect(copilot.send).toHaveBeenLastCalledWith(
      "thôi, để 400 nghìn",
      expect.any(Function)
    )
  })

  it("treats the next words as a question once the card was tapped", async () => {
    await proposed()
    copilot.actionsOf.mockReturnValue([proposal("succeeded")])
    await turn("Còn tuần này thì sao?")
    expect(voice.classifyReply).not.toHaveBeenCalled()
    expect(copilot.send).toHaveBeenLastCalledWith(
      "Còn tuần này thì sao?",
      expect.any(Function)
    )
  })

  it("only points at the card for what cannot be undone, and does not listen for a yes", async () => {
    copilot.actionsOf.mockReturnValue([proposal("proposed", "delete_watch")])
    await turn("Xoá cảnh báo tiền điện")
    expect(spoken().at(-1)).toMatch(/^voice\.confirm\.tapAsk /)
    await turn("ừ")
    expect(voice.classifyReply).not.toHaveBeenCalled()
    expect(copilot.send).toHaveBeenCalledTimes(2)
  })

  it("treats the next words as a question once the card has expired", async () => {
    await proposed()
    copilot.actionsOf.mockReturnValue([
      { ...proposal(), expires_at: Date.now() - 1 },
    ])
    await turn("Hôm nay dùng bao nhiêu điện?")
    expect(voice.classifyReply).not.toHaveBeenCalled()
    expect(copilot.send).toHaveBeenLastCalledWith(
      "Hôm nay dùng bao nhiêu điện?",
      expect.any(Function)
    )
  })

  it("does not read out a card that is already expired", async () => {
    copilot.actionsOf.mockReturnValue([
      { ...proposal(), expires_at: Date.now() - 1 },
    ])
    expect(await turn("Báo tôi khi vượt 500 nghìn")).toBe(
      "/api/copilot/voice/speech?message=m1&lang=vi"
    )
    expect(voice.speakPart).not.toHaveBeenCalled()
  })

  it("sends at most 500 characters of a long reply to classify", async () => {
    await proposed()
    voice.classifyReply.mockResolvedValueOnce({
      label: "unclear",
      confidence: 0.3,
    })
    await turn("à ".repeat(400))
    expect(voice.classifyReply.mock.calls[0]![0].length).toBeLessThanOrEqual(
      500
    )
  })

  it("asks a long change of mind whole, though classify reads only its start", async () => {
    await proposed()
    voice.classifyReply.mockResolvedValueOnce({
      label: "modify",
      confidence: 0.9,
    })
    const change = "thôi đổi thành 400 nghìn ".repeat(30).trim()
    await turn(change)
    expect(copilot.send).toHaveBeenLastCalledWith(change, expect.any(Function))
  })

  it("keeps a done action done when its spoken line cannot be fetched", async () => {
    await proposed()
    voice.classifyReply.mockResolvedValueOnce({
      label: "confirm",
      confidence: 0.95,
    })
    voice.speakPart.mockRejectedValueOnce(new TypeError("network"))
    await expect(turn("ừ")).resolves.toBeUndefined()
    expect(copilot.runAction).toHaveBeenCalledWith("m1", "a1", "confirm")
  })

  it("masks personal details in the reply before classifying it", async () => {
    await proposed()
    voice.classifyReply.mockResolvedValueOnce({
      label: "cancel",
      confidence: 0.9,
    })
    await turn("huỷ đi, gửi về a@b.vn")
    expect(voice.classifyReply.mock.calls[0]![0]).not.toContain("a@b.vn")
    expect(copilot.runAction).toHaveBeenCalledWith("m1", "a1", "cancel")
    expect(said()).toBe("voice.confirm.cancelled")
  })
})
