// usage: node measure.mjs <label> <port> <path> [runs]  -> appends JSON lines to runs.jsonl
import puppeteer from "puppeteer-core";
import lighthouse from "lighthouse";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const [label, port, urlPath, runs = "3"] = process.argv.slice(2);
const base = `http://localhost:${port}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 1; i <= Number(runs); i++) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lh-"));
  const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new", userDataDir: process.env.PROFILE || dir, args: ["--remote-debugging-port=9333"] });
  try {
    const p = await b.newPage();
    if (!process.env.PROFILE) {
    await p.goto(base + "/vi/sign-in", { waitUntil: "networkidle0" });
    const click = (t) => p.evaluate((t) => [...document.querySelectorAll("button")].find((e) => e.textContent.includes(t))?.click(), t);
    await click("Xem nhà demo");
    await p.waitForFunction(() => [...document.querySelectorAll("button")].some((e) => e.textContent.includes("REFIT House 2")));
    await click("REFIT House 2");
    await p.waitForFunction(() => location.pathname.includes("/dashboard"), { timeout: 60000 });
    }
    await p.goto("about:blank");
    const r = await lighthouse(base + urlPath, { port: 9333, output: "json", logLevel: "error" }, {
      extends: "lighthouse:default",
      settings: { onlyCategories: ["performance"], disableStorageReset: true },
    });
    const a = r.lhr.audits;
    // heap + DOM of the same page, after load settles (separate load, same cookies)
    const q = await b.newPage();
    await q.goto(base + urlPath, { waitUntil: "networkidle0" }); await sleep(2000);
    const c = await q.createCDPSession(); await c.send("HeapProfiler.collectGarbage"); await c.send("Performance.enable");
    const m = Object.fromEntries((await c.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
    const row = { label, path: urlPath, run: i, final: r.lhr.finalDisplayedUrl,
      perf: Math.round(r.lhr.categories.performance.score * 100),
      lcp: Math.round(a["largest-contentful-paint"].numericValue), tbt: Math.round(a["total-blocking-time"].numericValue),
      cls: +a["cumulative-layout-shift"].numericValue.toFixed(3), domNodes: a["dom-size"].numericValue,
      pageNodes: m.Nodes, heapMB: +(m.JSHeapUsedSize / 1048576).toFixed(1) };
    console.log(JSON.stringify(row)); fs.appendFileSync("runs.jsonl", JSON.stringify(row) + "\n");
  } catch (e) { console.log("ERR", e.message); } finally { await b.close(); if (!process.env.PROFILE) if (!process.env.PROFILE) fs.rmSync(dir, { recursive: true, force: true }); }
}

