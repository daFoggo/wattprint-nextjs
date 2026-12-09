// Chụp các màn hình chính ở đúng khổ viewport (desktop 1440x900, điện thoại 375x812, ảnh @2x), theme sáng,
// nhà demo REFIT House 2. Wappi: khách demo đồng ý dùng AI ngoài, hỏi một câu, đợi trả lời xong rồi mới chụp.
// Chạy: node shot.mjs <dashboard> <landing> <outDir> [id,id]
//   ví dụ: node shot.mjs http://localhost:11092 http://localhost:11091 D:/.../docs/course/web/slides/img
// Cần Chrome và puppeteer-core cài ngoài repo; ESM bỏ qua NODE_PATH nên chép script vào thư mục đã cài rồi chạy ở đó.
import puppeteer from "puppeteer-core"
const [base = "http://localhost:11092", landing = "http://localhost:11091", out, only = ""] = process.argv.slice(2)
// out is required: the script runs from wherever puppeteer is installed, so a relative default would land outside the repo
if (!out) throw new Error("usage: node shot.mjs <dashboard> <landing> <absolute out dir> [only]")
// tham số thứ tư (tùy chọn): danh sách trang cần chụp, ví dụ "wappi" hoặc "tong-quan,canh-bao"
const want = (id) => !only || only.split(",").includes(id)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const views = [
  ["desktop", { width: 1440, height: 900, deviceScaleFactor: 2 }],
  ["375", { width: 375, height: 812, deviceScaleFactor: 2, isMobile: true, hasTouch: true }],
]
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new" })
for (const [name, vp] of views) {
  const ctx = await b.createBrowserContext()
  const p = await ctx.newPage()
  await p.setViewport(vp)
  await p.evaluateOnNewDocument(() => localStorage.setItem("theme", "light"))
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
  // chờ hết skeleton để không chụp lúc ô dữ liệu còn đang tải
  const settle = async () => {
    // còn skeleton sau 60 s thì dừng hẳn, không chụp trang tải dở
    await p.waitForFunction(() => !document.querySelector('[data-slot="skeleton"],.animate-pulse'), { timeout: 60000 })
    await sleep(1500)
  }
  const shot = async (id, url, prep) => {
    if (!want(id)) return
    await p.goto(url, { waitUntil: "networkidle2", timeout: 90000 })
    // ẩn nút Next dev (chỉ có ở next dev, không phải giao diện sản phẩm)
    await p.addStyleTag({ content: "nextjs-portal{display:none!important}" })
    await settle()
    if (prep) await prep()
    const [iw, sw] = await p.evaluate(() => [innerWidth, document.documentElement.scrollWidth])
    console.log(name, id, "innerWidth/scrollWidth", iw, sw)
    await p.screenshot({ path: `${out}/h6-${id}-${name}.png` })
  }
  if (name === "desktop") await shot("landing", landing + "/vi")
  await p.goto(base + "/vi/sign-in", { waitUntil: "networkidle2", timeout: 90000 })
  // chờ hydrate rồi bấm; bấm lại nếu danh sách nhà demo chưa hiện
  await sleep(2000)
  for (let i = 0; i < 4 && !(await p.evaluate(() => document.body.innerText.includes("REFIT House 2") || location.pathname.includes("/dashboard"))); i++) { await click("Xem nhà demo"); await sleep(3000) }
  await p.waitForFunction(() => location.pathname.includes("/dashboard") || document.body.innerText.includes("REFIT House 2"), { timeout: 60000 })
  if (!p.url().includes("/dashboard")) await click("REFIT House 2")
  await p.waitForFunction(() => location.pathname.includes("/dashboard"), { timeout: 60000 })
  // Tổng quan: ở điện thoại cuộn tới thẻ điện năng theo thiết bị, chừa 72 px trên cùng cho Dynamic Island của khung;
  // phần thẻ phía trên lộ ra trong 72 px đó bị ẩn để không thấy nửa thẻ cụt dưới Island
  await shot("tong-quan", base + "/vi/dashboard", async () => {
    if (name === "375") { await p.evaluate(() => { const e = [...document.querySelectorAll("body *")].filter((e) => e.textContent.trim() === "Điện năng theo thiết bị").pop(); if (!e) return; e.style.scrollMarginTop = "72px"; e.scrollIntoView({ block: "start" }); const top = e.getBoundingClientRect().top - 24; for (const x of document.querySelectorAll("main *")) { const r = x.getBoundingClientRect(); if (r.height && r.bottom <= top && !x.contains(e)) x.style.visibility = "hidden" } }); await sleep(800) }
  })
  await shot("canh-bao", base + "/vi/dashboard/alerts")
  await shot("thiet-bi", base + "/vi/dashboard/devices")
  if (name === "desktop") await shot("hoa-don", base + "/vi/dashboard/bill")
  if (name === "desktop") await shot("ke-hoach", base + "/vi/dashboard/plan")
  if (name === "desktop") await shot("rieng-tu", base + "/vi/dashboard/settings/privacy")
  await shot("wappi", base + "/vi/dashboard/copilot", async () => {
    const has = (s) => p.evaluate((s) => document.body.innerText.includes(s), s)
    if (await has("Xem và đồng ý")) {
      // bấm lại nếu trang chưa hydrate xong và hộp thoại chưa mở
      for (let i = 0; i < 5 && !(await has("Gửi gì")); i++) { await click("Xem và đồng ý"); await sleep(1500) }
      for (let i = 0; i < 4 && (await has("Gửi gì")); i++) { await click("Đồng ý"); await sleep(2500) }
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
