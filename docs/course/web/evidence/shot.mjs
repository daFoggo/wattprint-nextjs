// Chụp 4 màn hình chính ở 1440 px và 375 px trên bản production, nhà demo REFIT House 2.
// Wappi: khách demo đồng ý dùng AI ngoài, hỏi một câu, đợi trả lời xong rồi mới chụp.
// Chạy: node shot.mjs [base]   (mặc định https://wattprint-dashboard.vercel.app)
import puppeteer from "puppeteer-core"
const base = process.argv[2] ?? "https://wattprint-dashboard.vercel.app"
const out = "D:/Dev_Projects/project-wattprint/wattprint-nextjs/docs/course/web/report/img"
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const views = [
  ["desktop", { width: 1440, height: 1000, deviceScaleFactor: 1 }],
  ["375", { width: 375, height: 812, deviceScaleFactor: 2, isMobile: true, hasTouch: true }],
]
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new" })
for (const [name, vp] of views) {
  const ctx = await b.createBrowserContext()
  const p = await ctx.newPage()
  await p.setViewport(vp)
  // click bằng chuột thật vào tâm phần tử nhỏ nhất có đúng chữ đó
  const click = async (t, btn = false) => {
    const r = await p.evaluate((t, btn) => {
      const m = [...document.querySelectorAll(btn ? "button,[role=button],a" : "body *")].filter((e) => [t, t + t].includes(e.textContent.trim()) && e.getBoundingClientRect().width > 0)
      // hộp thoại đang mở thì ưu tiên phần tử trong đó (trang phía sau có thể có chữ trùng)
      const inDlg = m.filter((e) => e.closest("dialog[open],[role=dialog]"))
      const e = (inDlg.length ? inDlg : m).pop(); if (!e) return null
      e.scrollIntoView({ block: "center" }); const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
    }, t, btn)
    if (r) await p.mouse.click(r.x, r.y)
    return !!r
  }
  await p.goto(base + "/vi/sign-in", { waitUntil: "networkidle2", timeout: 90000 })
  // chờ hydrate rồi bấm; bấm lại nếu danh sách nhà demo chưa hiện
  await sleep(2000)
  for (let i = 0; i < 4 && !(await p.evaluate(() => document.body.innerText.includes("REFIT House 2") || location.pathname.includes("/dashboard"))); i++) { await click("Xem nhà demo"); await sleep(3000) }
  await p.waitForFunction(() => location.pathname.includes("/dashboard") || document.body.innerText.includes("REFIT House 2"), { timeout: 60000 })
  if (!p.url().includes("/dashboard")) await click("REFIT House 2")
  await p.waitForFunction(() => location.pathname.includes("/dashboard"), { timeout: 60000 })
  const shots = async (id, path, prep) => {
    await p.goto(base + path, { waitUntil: "networkidle2", timeout: 90000 })
    await sleep(2500)
    if (prep) await prep()
    const [iw, sw] = await p.evaluate(() => [innerWidth, document.documentElement.scrollWidth])
    console.log(name, id, "innerWidth/scrollWidth", iw, sw)
    await p.screenshot({ path: `${out}/h6-${id}-${name}.png` })
  }
  // Tổng quan: ở điện thoại cuộn tới thẻ điện năng theo thiết bị để thấy nội dung chính
  await shots("tong-quan", "/vi/dashboard", async () => {
    if (name === "375") { await p.evaluate(() => [...document.querySelectorAll("h2,h3,div")].find((e) => e.children.length < 3 && e.textContent.trim() === "Điện năng theo thiết bị")?.scrollIntoView()); await sleep(800) }
  })
  await shots("canh-bao", "/vi/dashboard/alerts")
  await shots("thiet-bi", "/vi/dashboard/devices")
  await shots("wappi", "/vi/dashboard/copilot", async () => {
    const has = (s) => p.evaluate((s) => document.body.innerText.includes(s), s)
    if (await has("Xem và đồng ý")) {
      // bấm lại nếu trang chưa hydrate xong và hộp thoại chưa mở
      for (let i = 0; i < 5 && !(await has("Gửi gì")); i++) { await click("Xem và đồng ý", true); await sleep(1500) }
      for (let i = 0; i < 4 && (await has("Gửi gì")); i++) { await click("Đồng ý", true); await sleep(2500) }
    }
    await click("Thiết bị nào tốn điện nhất?")
    await p.waitForFunction(() => document.body.innerText.includes("Hỏi tiếp"), { timeout: 120000 })
    await sleep(3000)
    // đưa câu hỏi và đầu câu trả lời lên đầu khung chat
    await p.evaluate(() => { for (const e of document.querySelectorAll("*")) if (e.scrollHeight > e.clientHeight + 100 && /auto|scroll/.test(getComputedStyle(e).overflowY)) e.scrollTop = 0 })
    await sleep(500)
  })
  await ctx.close()
}
await b.close()
