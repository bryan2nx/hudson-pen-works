import { chromium } from "playwright";
import { mkdirSync, rmSync } from "node:fs";

const URL = "https://hudsonpen.vercel.app";
const OUT = "/tmp/hudson-thumb-capture";
const W = 1920;
const H = 1080;

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: W, height: H },
  deviceScaleFactor: 1,
  recordVideo: { dir: OUT, size: { width: W, height: H } },
  // Force desktop hover so InkCanvas treats us as mouse, not touch.
  hasTouch: false,
});

const page = await context.newPage();
await page.goto(URL, { waitUntil: "networkidle" });

// Settle: hydration + sim.ready transition
await page.waitForTimeout(2000);

// Hide chrome that competes with the hero ink moment in a 8s loop:
//  - the "move the cursor" hint at the bottom (we won't see a cursor anyway)
//  - any debug overlays (none in prod, but be safe)
await page.evaluate(() => {
  const kill = (sel) =>
    document.querySelectorAll(sel).forEach((n) =>
      n.style.setProperty("display", "none", "important"),
    );
  // Footer cursor hint sits in motion.div absolute bottom-8 in Hero
  document.querySelectorAll("section").forEach((s, i) => {
    if (i !== 0) return; // only Hero
    s.querySelectorAll("div").forEach((d) => {
      const c = typeof d.className === "string" ? d.className : "";
      if (c.includes("bottom-8")) {
        d.style.setProperty("display", "none", "important");
      }
    });
  });
});

// Generate a flowing cursor path that draws ink without crossing the wordmark.
// Path: enter from left, arc up over the wordmark and down to the right edge,
// pause, sweep back-left lower, settle near center.
const trace = async () => {
  const cy = H / 2;
  // Enter left, low arc above wordmark
  await page.mouse.move(40, cy + 220);
  for (let t = 0; t <= 1; t += 0.02) {
    const x = 40 + (W - 80) * t;
    // sine-arc that goes up over the wordmark, peaks at t=0.5, returns down
    const y = cy + 220 - Math.sin(t * Math.PI) * 380;
    await page.mouse.move(x, y);
    await page.waitForTimeout(8);
  }
  // Pause for ink to advect under its own momentum
  await page.waitForTimeout(800);
  // Sweep back diagonally lower-left
  for (let t = 0; t <= 1; t += 0.025) {
    const x = (W - 40) - (W - 80) * t;
    const y = cy + 220 - Math.cos(t * Math.PI * 1.2) * 60 + t * 60;
    await page.mouse.move(x, y);
    await page.waitForTimeout(10);
  }
  // Final flourish: small loop near center
  for (let t = 0; t <= 1; t += 0.04) {
    const ang = t * Math.PI * 2;
    const x = W / 2 + Math.cos(ang) * 280;
    const y = cy + Math.sin(ang) * 160 + 240;
    await page.mouse.move(x, y);
    await page.waitForTimeout(12);
  }
  await page.waitForTimeout(400);
};

console.log("[capture] start trace");
const startTime = Date.now();
await trace();
const traced = (Date.now() - startTime) / 1000;
console.log(`[capture] traced in ${traced.toFixed(2)}s`);

// Pad to ~9.5s of post-load activity so the ffmpeg trim has room
const padNeeded = Math.max(0, 9500 - (Date.now() - startTime));
await page.waitForTimeout(padNeeded);

await context.close();
await browser.close();
console.log("[capture] done");
