import { describe, expect, it } from "vitest"

import { inboxGroups, notificationHref } from "../inbox"
import { NotificationSchema, type Notification } from "../schemas"

const row = (over: Partial<Notification>): Notification => ({
  id: "01a1eadb-8578-707d-9d47-51f1374e3153",
  kind: "alert",
  title: "t",
  body: "b",
  target: null,
  conversation_id: null,
  created_at: "2026-12-20T03:00:00+00:00",
  read_at: null,
  ...over,
})

describe("inboxGroups", () => {
  // 2026-12-20 08:00 in Vietnam (01:00Z); Vietnam days start at 17:00Z.
  const now = Date.parse("2026-12-20T01:00:00Z")

  it("cuts days at Vietnam midnight, not UTC midnight, and keeps the order", () => {
    const a = row({ id: "a", created_at: "2026-12-19T17:30:00+00:00" }) // 00:30 on the 20th in Vietnam
    const b = row({ id: "b", created_at: "2026-12-19T16:30:00+00:00" }) // 23:30 on the 19th
    const c = row({ id: "c", created_at: "2026-12-18T10:00:00+00:00" })
    const d = row({ id: "d", created_at: "2026-12-01T10:00:00+00:00" })
    expect(inboxGroups([a, b, c, d], now)).toEqual([
      { group: "today", items: [a] },
      { group: "yesterday", items: [b] },
      { group: "older", items: [c, d] },
    ])
  })

  it("leaves empty groups out", () => {
    expect(inboxGroups([], now)).toEqual([])
  })
})

describe("notificationHref", () => {
  const CONV = "0193b3f4-1c2d-7e3f-8a9b-0c1d2e3f4a5b"

  it("maps every known target to its page", () => {
    expect(notificationHref(row({ target: "alerts" }))).toBe(
      "/dashboard/alerts"
    )
    expect(notificationHref(row({ target: "bill" }))).toBe("/dashboard/bill")
    expect(notificationHref(row({ target: "plan" }))).toBe("/dashboard/plan")
    expect(notificationHref(row({ target: "stats" }))).toBe(
      "/dashboard/statistics"
    )
  })

  it("opens Wappi's prepared conversation, or Wappi when there is none", () => {
    expect(
      notificationHref(row({ target: "wappi", conversation_id: CONV }))
    ).toBe(`/dashboard/copilot?conversation=${CONV}`)
    expect(notificationHref(row({ target: "wappi" }))).toBe(
      "/dashboard/copilot"
    )
  })

  it("has nowhere to go without a known target", () => {
    expect(notificationHref(row({ target: null }))).toBeNull()
    expect(notificationHref(row({ target: "toString" }))).toBeNull()
  })
})

describe("NotificationSchema", () => {
  it("reads the backend's row and drops what the UI does not use", () => {
    const parsed = NotificationSchema.parse({
      id: "01a1eadb-8578-707d-9d47-51f1374e3153",
      kind: "plan_checkin",
      channel: "push",
      status: "sent",
      title: "Halfway",
      body: "On track",
      target: "plan",
      created_at: "2026-12-20T03:00:00.123456Z",
      sent_at: null,
      read_at: null,
    })
    expect(parsed).not.toHaveProperty("channel")
    expect(parsed.conversation_id).toBeUndefined()
  })
})

describe("sameYear", () => {
  it("compares the Vietnam calendar year", async () => {
    const { sameYear } = await import("../inbox")
    const now = Date.parse("2027-01-05T10:00:00Z")
    expect(sameYear("2026-12-31T18:00:00Z", now)).toBe(true) // 01:00 on 1 Jan 2027 in Vietnam
    expect(sameYear("2026-12-31T16:00:00Z", now)).toBe(false)
  })
})
