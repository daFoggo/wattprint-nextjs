import { beforeEach, describe, expect, it, vi } from "vitest"

import { DashboardCrumbs } from "../[locale]/(dashboard)/_components/crumbs"

const reads = vi.hoisted(() => ({
  device: vi.fn(),
  devices: vi.fn(),
  plan: vi.fn(),
  history: vi.fn(),
}))

vi.mock("@/components/layout/header/dashboard-breadcrumb", () => ({
  DashboardBreadcrumb: () => null,
}))
vi.mock("@/features/energy/queries", () => ({
  getDevice: reads.device,
  getDevices: reads.devices,
}))
vi.mock("@/features/plan/queries", () => ({
  getPlanById: reads.plan,
  getPlanHistory: reads.history,
}))
vi.mock("next-intl/server", () => ({
  getLocale: async () => "en-GB",
  getTranslations: async () => (key: string) => key,
}))

describe("dashboard breadcrumb", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    reads.devices.mockResolvedValue([])
    reads.history.mockResolvedValue([])
  })

  it.each([
    [[]],
    [["statistics"]],
    [["plan", "history"]],
    [["settings", "privacy"]],
  ])("uses translations without backend reads for %j", async (segments) => {
    await DashboardCrumbs(segments)
    for (const read of Object.values(reads)) expect(read).not.toHaveBeenCalled()
  })

  it("loads only the requested device name", async () => {
    reads.device.mockResolvedValue({ name: "Kettle" })
    const crumb = await DashboardCrumbs(["devices", "device-id"])
    expect(crumb.props.names).toMatchObject({ "device-id": "Kettle" })
    expect(reads.device).toHaveBeenCalledWith("device-id")
    expect(reads.devices).not.toHaveBeenCalled()
    expect(reads.history).not.toHaveBeenCalled()
  })

  it("loads only the requested plan, leaves its raw id when it is missing, and lets a failure through", async () => {
    reads.plan
      .mockResolvedValueOnce({
        start_on: "2026-10-15",
        end_on: "2026-11-14",
      })
      .mockResolvedValueOnce(null)
      .mockRejectedValueOnce(new Error("offline"))
    const load = () => DashboardCrumbs(["plan", "plan-id"])
    expect((await load()).props.names).toMatchObject({
      "plan-id": "15/10 – 14/11/2026",
    })
    expect((await load()).props.names).not.toHaveProperty("plan-id")
    await expect(load()).rejects.toThrow("offline")
    expect(reads.plan).toHaveBeenCalledWith("plan-id")
    expect(reads.history).not.toHaveBeenCalled()
    expect(reads.devices).not.toHaveBeenCalled()
  })
})
