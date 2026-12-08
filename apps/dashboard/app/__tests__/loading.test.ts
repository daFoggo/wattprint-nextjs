import { createElement, type ComponentType } from "react"
import { NextIntlClientProvider } from "next-intl"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import messages from "@/messages/vi"

const base = "../[locale]/(dashboard)/(pages)/dashboard"
const loaders = {
  overview: () => import(`${base}/loading`),
  alerts: () => import(`${base}/alerts/loading`),
  bill: () => import(`${base}/bill/loading`),
  devices: () => import(`${base}/devices/loading`),
  device: () => import(`${base}/devices/[id]/loading`),
  plan: () => import(`${base}/plan/loading`),
  statistics: () => import(`${base}/statistics/loading`),
  settings: () => import(`${base}/settings/loading`),
  wappi: () =>
    import("../[locale]/(dashboard)/(chat)/dashboard/copilot/loading"),
} as const

describe("loading.tsx", () => {
  it.each(Object.entries(loaders))(
    "%s shows sized skeletons",
    async (_name, load) => {
      const Loading = (await load()).default as ComponentType
      const html = renderToStaticMarkup(
        createElement(NextIntlClientProvider, {
          locale: "vi",
          messages,
          children: createElement(Loading),
        })
      )
      expect(html).toMatch(/height:\d+px/)
    }
  )
})
