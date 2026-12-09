// usage: node chat.mjs <label> <port> [runs]; Chrome profile C:/w/prof (guest already signed in, 240-message conversation seeded)
import puppeteer from "puppeteer-core"; import fs from "node:fs";
const [label, port, runs = "3"] = process.argv.slice(2); const base = `http://localhost:${port}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 1; i <= +runs; i++) {
  const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new", userDataDir: "C:/w/prof" });
  try {
    const p = await b.newPage(); await p.setViewport({ width: 412, height: 823, deviceScaleFactor: 1.75, isMobile: true });
    const c = await p.createCDPSession(); await c.send("Emulation.setCPUThrottlingRate", { rate: 4 }); await c.send("Performance.enable");
    await p.goto(base + "/dashboard/copilot", { waitUntil: "load" }); await sleep(4000);
    await p.evaluate(() => { window.__lt = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push(e.duration))).observe({ type: "longtask", buffered: true }); });
    // phone: the history is behind a button; open it by the conversation title wherever it is
    const t0 = Date.now();
    const clicked = await p.evaluate(() => { const el = [...document.querySelectorAll("button,a,[role=button],[role=option]")].find((e) => /hôm nay \(1\)/.test(e.textContent)); el?.click(); return !!el; });
    if (!clicked) throw new Error("conversation not found");
    await p.waitForFunction(() => document.body.innerText.includes("Cho mình hỏi về điện"), { timeout: 60000 }).catch(() => {});
    const openMs = Date.now() - t0; await sleep(1500);
    // scroll up 10 steps and time each frame's main thread via long tasks
    const scroller = await p.evaluateHandle(() => { let best = null; for (const e of document.querySelectorAll("*")) if (e.scrollHeight > e.clientHeight + 200 && /auto|scroll/.test(getComputedStyle(e).overflowY) && (!best || e.scrollHeight > best.scrollHeight)) best = e; return best; });
    for (let s = 0; s < 10; s++) { await scroller.evaluate((e) => { e.scrollTop -= 1200; }); await sleep(150); }
    await c.send("HeapProfiler.collectGarbage"); await sleep(300);
    const m = Object.fromEntries((await c.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
    const lt = await p.evaluate(() => window.__lt);
    const row = { label, run: i, openMs, nodes: m.Nodes, heapMB: +(m.JSHeapUsedSize / 1048576).toFixed(1),
      longTasks: lt.length, longTaskTotalMs: Math.round(lt.reduce((a, x) => a + x, 0)), longestMs: Math.round(Math.max(0, ...lt)),
      msgRows: await p.evaluate(() => document.querySelectorAll('[aria-posinset],[data-index]').length) };
    console.log(JSON.stringify(row)); fs.appendFileSync("chat-runs.jsonl", JSON.stringify(row) + "\n");
  } catch (e) { console.log("ERR", e.message); } finally { await b.close(); }
}


