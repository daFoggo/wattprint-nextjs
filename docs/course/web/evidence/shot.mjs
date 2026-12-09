import puppeteer from "puppeteer-core"
const base = "http://localhost:11092"
const out = "D:/Dev_Projects/project-wattprint/wattprint-nextjs/docs/course/web/report/img"
const pages = [["tong-quan", "/vi/dashboard"], ["canh-bao", "/vi/dashboard/alerts"], ["thiet-bi", "/vi/dashboard/devices"], ["wappi", "/vi/dashboard/copilot"]]
const views = [["desktop", { width: 1440, height: 900, deviceScaleFactor: 1 }], ["375", { width: 375, height: 812, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new" })
for (const [name, vp] of views) {
  const ctx = await b.createBrowserContext()
  const p = await ctx.newPage()
  await p.setViewport(vp)
  await p.goto(base + "/vi/sign-in", { waitUntil: "networkidle0" })
  const click = (t) => p.evaluate((t) => [...document.querySelectorAll("button")].find((e) => e.textContent.includes(t))?.click(), t)
  await click("Xem nhà demo")
  await p.waitForFunction(() => [...document.querySelectorAll("button")].some((e) => e.textContent.includes("REFIT House 2")))
  await click("REFIT House 2")
  await p.waitForFunction(() => location.pathname.includes("/dashboard"), { timeout: 60000 })
  for (const [id, path] of pages) {
    await p.goto(base + path, { waitUntil: "networkidle0" })
    await new Promise((r) => setTimeout(r, 2500))
    const sw = await p.evaluate(() => [innerWidth, document.documentElement.scrollWidth])
    console.log(name, id, "innerWidth/scrollWidth", sw.join("/"))
    await p.screenshot({ path: `${out}/h6-${id}-${name}.png` })
  }
  await ctx.close()
}
await b.close()
