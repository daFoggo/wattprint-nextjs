// Chụp Wappi ở chế độ giọng nói lúc đang ghi âm (nút "Gửi" hiện), khách demo, nhà REFIT House 2.
// Chrome dùng micro giả phát tiếng ồn có nhịp do ffmpeg tạo; không cần giọng đọc (TTS) của Wappi.
// Chạy: node voice.mjs <dashboard> <absolute out dir> [desktop|375]
// Cần Chrome, ffmpeg và puppeteer-core cài ngoài repo (chép script vào thư mục đã cài rồi chạy ở đó, như shot.mjs).
import { execFileSync } from "node:child_process"
import { mkdirSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import puppeteer from "puppeteer-core"

const [base = "http://localhost:11092", out, only = "desktop"] = process.argv.slice(2)
if (!out) throw new Error("usage: node voice.mjs <dashboard> <absolute out dir> [desktop|375]")
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe"
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const vp = only === "375"
  ? { width: 375, height: 812, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
  : { width: 1440, height: 900, deviceScaleFactor: 2 }

async function open(args) {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: "new", args })
  const p = await b.newPage()
  await p.setViewport(vp)
  await p.evaluateOnNewDocument(() => localStorage.setItem("theme", "light"))
  const has = (s) => p.evaluate((s) => document.body.innerText.includes(s), s)
  const click = async (t) => {
    const r = await p.evaluate((t) => {
      // chữ hiển thị (như shot.mjs) hoặc aria-label của nút chỉ có icon
      const m = [...document.querySelectorAll("body *")]
        .filter((e) => ([t, t + t].includes(e.textContent.trim()) || e.getAttribute("aria-label") === t) && e.getBoundingClientRect().width > 0)
      const inDlg = m.filter((e) => e.closest("dialog[open],[role=dialog]"))
      const e = (inDlg.length ? inDlg : m).pop(); if (!e) return null
      e.scrollIntoView({ block: "center" }) // ở khổ 375 nút của sheet đồng ý nằm dưới mép màn hình
      const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
    }, t)
    if (r) await p.mouse.click(r.x, r.y)
    return !!r
  }
  // khách demo vào nhà REFIT House 2
  await p.goto(base + "/vi/sign-in", { waitUntil: "networkidle2", timeout: 90000 })
  await sleep(2000)
  for (let i = 0; i < 4 && !(await p.evaluate(() => document.body.innerText.includes("REFIT House 2") || location.pathname.includes("/dashboard"))); i++) { await click("Xem nhà demo"); await sleep(3000) }
  if (!p.url().includes("/dashboard")) { await p.waitForFunction(() => document.body.innerText.includes("REFIT House 2"), { timeout: 60000 }); await click("REFIT House 2") }
  await p.waitForFunction(() => location.pathname.includes("/dashboard"), { timeout: 60000 })
  await p.goto(base + "/vi/dashboard/copilot", { waitUntil: "networkidle2", timeout: 90000 })
  await p.addStyleTag({ content: "nextjs-portal{display:none!important}" })
  await sleep(2000)
  if (await has("Xem và đồng ý")) {
    for (let i = 0; i < 5 && !(await has("Gửi gì")); i++) { await click("Xem và đồng ý"); await sleep(1500) }
    for (let i = 0; i < 4 && (await has("Gửi gì")); i++) { await click("Đồng ý"); await sleep(2500) }
  }
  return { b, p, has, click }
}

// micro giả: tiếng ồn hồng nhấp nhô 4 lần mỗi giây, lặp liên tục, đủ để thanh mức âm và avatar phản ứng
const tmp = join(tmpdir(), "wattprint-voice")
mkdirSync(tmp, { recursive: true })
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-t", "20", "-i", "anoisesrc=color=pink:amplitude=0.4:r=48000",
  "-af", "tremolo=f=4:d=0.9", "-ac", "1", "-c:a", "pcm_s16le", join(tmp, "mic.wav")])

const { b, p, has, click } = await open([
  "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream",
  `--use-file-for-fake-audio-capture=${join(tmp, "mic.wav")}`, "--autoplay-policy=no-user-gesture-required",
])
await click("Nói chuyện bằng giọng nói")
await sleep(2500)
await click("Nói")
// khi đang ghi âm, nút chính đổi thành "Gửi" (hoặc "Đang nghe" ở chế độ rảnh tay); chụp lúc đó, không gửi
await p.waitForFunction(() => /Đang nghe|Gửi/.test(document.querySelector("main")?.innerText ?? document.body.innerText), { timeout: 60000 })
  .catch(async (e) => { await p.screenshot({ path: `${out}/voice-debug.png` }); throw e })
await sleep(1500)
console.log(only, "listening:", await has("Đang nghe"))
await p.screenshot({ path: `${out}/h6-voice-${only}.png` })
await b.close()