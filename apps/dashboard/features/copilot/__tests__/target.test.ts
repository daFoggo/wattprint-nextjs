import { describe, expect, it } from "vitest"

import { targetPath } from "../target"

const ID = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"
const ID2 = "7a1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4c"

describe("targetPath", () => {
  it("maps the semantic keys to dashboard paths", () => {
    expect(targetPath({ key: "alerts", params: {} })).toBe("/dashboard/alerts")
    expect(targetPath({ key: "alerts", params: { watch: ID } })).toBe(
      `/dashboard/alerts#watch-${ID}`
    )
    expect(targetPath({ key: "device", params: { id: ID } })).toBe(
      `/dashboard/devices/${ID}`
    )
    expect(targetPath({ key: "bill.forecast", params: {} })).toBe(
      "/dashboard/bill"
    )
    expect(targetPath({ key: "plan.record", params: { id: ID } })).toBe(
      `/dashboard/plan/${ID}`
    )
    expect(targetPath({ key: "settings.privacy", params: {} })).toBe(
      "/dashboard/settings/privacy"
    )
    expect(targetPath({ key: "wappi", params: {} })).toBe("/dashboard/copilot")
    expect(targetPath({ key: "wappi", params: { conversation_id: ID } })).toBe(
      `/dashboard/copilot?conversation=${ID}`
    )
  })

  it("falls back where the web has no page of its own", () => {
    expect(targetPath({ key: "notifications", params: {} })).toBe(
      "/dashboard/settings/notifications"
    )
    expect(targetPath({ key: "stats.standby", params: {} })).toBe(
      "/dashboard/statistics"
    )
    expect(targetPath({ key: "stats.peers", params: {} })).toBe(
      "/dashboard/statistics"
    )
  })

  it("carries the plan actions to add as ?add=", () => {
    expect(targetPath({ key: "plan.new", params: { add: [ID, ID2] } })).toBe(
      `/dashboard/plan?add=${ID}&add=${ID2}`
    )
    expect(targetPath({ key: "plan.new", params: {} })).toBe("/dashboard/plan")
  })

  it("ignores an unknown key, a bad id or a stray param", () => {
    expect(targetPath({ key: "admin", params: {} })).toBeNull()
    expect(targetPath({ key: "device", params: { id: "../x" } })).toBeNull()
    expect(targetPath({ key: "device", params: {} })).toBeNull()
    expect(targetPath({ key: "alerts", params: { watch: "x" } })).toBeNull()
    expect(targetPath({ key: "plan.new", params: { add: ["x"] } })).toBeNull()
    expect(targetPath({ key: "devices", params: { id: ID } })).toBeNull()
    expect(
      targetPath({ key: "alerts", params: { watch: ID, id: ID } })
    ).toBeNull()
    expect(
      targetPath({ key: "device", params: { id: ID, watch: ID } })
    ).toBeNull()
    expect(
      targetPath({ key: "plan.new", params: { add: [ID], id: ID } })
    ).toBeNull()
    expect(
      targetPath({ key: "wappi", params: { conversation_id: "bad" } })
    ).toBeNull()
    expect(
      targetPath({ key: "wappi", params: { conversation_id: ID, extra: 1 } })
    ).toBeNull()
    expect(targetPath(null)).toBeNull()
  })
})
