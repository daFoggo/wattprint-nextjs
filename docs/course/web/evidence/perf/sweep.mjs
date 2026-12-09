// Quét Lighthouse mobile (3 lần/trang, lấy trung vị) cho các trang chính; mặc định chạy bản production build ở localhost (DASH, LAND đổi địa chỉ).
// usage: node sweep.mjs [runs]   -> ghi sweep-runs.jsonl; cần puppeteer-core và lighthouse@12.8.2
import puppeteer from "puppeteer-core"
import lighthouse from "lighthouse"
import fs from "node:fs"
const runs = Number(process.argv[2] ?? 3)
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
for (const [name, url, auth] of pages) {
  const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new", args: ["--remote-debugging-port=9333"] })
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
    // làm nóng: một lượt tải đầy đủ trước khi đo, để lần đầu không dính cache lạnh của server
    await p.goto(url, { waitUntil: "networkidle2", timeout: 90000 }); await sleep(1500)
    await p.goto(url, { waitUntil: "networkidle2", timeout: 90000 }); await sleep(1500)
    await p.goto("about:blank")
    for (let i = 1; i <= runs; i++) {
      const r = await lighthouse(url, { port: 9333, output: "json", logLevel: "error" }, { extends: "lighthouse:default", settings: { onlyCategories: ["performance", "accessibility", "best-practices", "seo"], disableStorageReset: true } })
      const a = r.lhr.audits, c = r.lhr.categories
      const row = { page: name, url, run: i, final: r.lhr.finalDisplayedUrl,
        perf: Math.round(c.performance.score * 100), a11y: Math.round(c.accessibility.score * 100), bp: Math.round(c["best-practices"].score * 100), seo: Math.round(c.seo.score * 100),
        fcp: Math.round(a["first-contentful-paint"].numericValue), lcp: Math.round(a["largest-contentful-paint"].numericValue),
        tbt: Math.round(a["total-blocking-time"].numericValue), cls: +a["cumulative-layout-shift"].numericValue.toFixed(3) }
      console.log(JSON.stringify(row)); fs.appendFileSync("sweep-runs.jsonl", JSON.stringify(row) + "\n")
    }
  } catch (e) { console.log("ERR", name, e.message) } finally { await b.close() }
}