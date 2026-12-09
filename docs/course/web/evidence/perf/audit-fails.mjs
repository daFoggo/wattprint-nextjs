// Liệt kê audit Lighthouse (a11y, best-practices, seo) chưa đạt ở từng trang, kèm phần tử vi phạm.
// usage: node audit-fails.mjs   -> in JSON; cần puppeteer-core và lighthouse@12.8.2; DASH, LAND đổi địa chỉ.
import puppeteer from "puppeteer-core"
import lighthouse from "lighthouse"
const dash = process.env.DASH ?? "http://localhost:11092"
const land = process.env.LAND ?? "http://localhost:11091"
const pages = [
  ["Landing", land + "/vi", false],
  ["Tổng quan", dash + "/vi/dashboard", true],
  ["Thống kê", dash + "/vi/dashboard/statistics", true],
  ["Thiết bị", dash + "/vi/dashboard/devices", true],
  ["Cảnh báo", dash + "/vi/dashboard/alerts", true],
  ["Hóa đơn", dash + "/vi/dashboard/bill", true],
  ["Kế hoạch", dash + "/vi/dashboard/plan", true],
  ["Cài đặt", dash + "/vi/dashboard/settings", true],
  ["Wappi", dash + "/vi/dashboard/copilot", true],
]
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const out = {}
for (const [name, url, auth] of pages) {
  const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new", args: ["--remote-debugging-port=9334"] })
  try {
    const p = await b.newPage()
    if (auth) {
      const click = async (t) => {
        const r = await p.evaluate((t) => { const e = [...document.querySelectorAll("body *")].filter((e) => e.textContent.trim() === t && e.getBoundingClientRect().width > 0).pop(); if (!e) return null; e.scrollIntoView({ block: "center" }); const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 } }, t)
        if (r) await p.mouse.click(r.x, r.y)
      }
      await p.goto(dash + "/vi/sign-in", { waitUntil: "networkidle2", timeout: 90000 })
      await click("Xem nhà demo")
      await p.waitForFunction(() => location.pathname.includes("/dashboard") || document.body.innerText.includes("REFIT House 2"), { timeout: 60000 })
      if (!p.url().includes("/dashboard")) await click("REFIT House 2")
      await p.waitForFunction(() => location.pathname.includes("/dashboard"), { timeout: 60000 })
    }
    await p.goto(url, { waitUntil: "networkidle2", timeout: 90000 }); await sleep(1500)
    await p.goto("about:blank")
    const r = await lighthouse(url, { port: 9334, output: "json", logLevel: "error" }, { extends: "lighthouse:default", settings: { onlyCategories: ["accessibility", "best-practices", "seo"], disableStorageReset: true } })
    const fails = []
    for (const [cat, c] of Object.entries(r.lhr.categories)) {
      for (const ref of c.auditRefs) {
        const a = r.lhr.audits[ref.id]
        if (a.score === null || a.score >= 1 || a.scoreDisplayMode === "notApplicable" || a.scoreDisplayMode === "manual") continue
        const items = (a.details?.items ?? []).slice(0, 4).map((i) => i.node?.snippet ?? i.node?.selector ?? i.url ?? i.source?.url ?? JSON.stringify(i).slice(0, 120))
        fails.push({ cat, id: ref.id, title: a.title, score: a.score, items })
      }
    }
    out[name] = { url, final: r.lhr.finalDisplayedUrl, fails }
  } catch (e) { out[name] = { error: e.message } } finally { await b.close() }
}
console.log(JSON.stringify(out, null, 1))
