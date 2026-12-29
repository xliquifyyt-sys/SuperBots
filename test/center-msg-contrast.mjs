// QA-60 invariant: the plain centre banner (#center-msg without .comic: "TURN n", "SUDDEN DEATH",
// "ELIMINATED · SPECTATING") stays readable over every map's backdrop.
// The plain style is near-white text with only a cyan glow and a 3px drop shadow, no stroke or backing,
// so on the bright ice and sky maps it sits on near-white pixels. For each map this starts a 1v1 through
// the real lobby at 390x844 and 1280x720, waits for the first plan phase, lays out the banner text, then
// hides the text and samples the pixels behind its box. Fails if the WCAG contrast of the text colour
// against the mean backdrop is below 3:1 (the AA floor for large text).
// Not a CI gate yet (fails on main until QA-60 lands).
// Usage: python3 -m http.server 8123 & CHROMIUM_PATH=... node test/center-msg-contrast.mjs

import { chromium } from 'playwright-core';
import { MAPS } from '../src/core/maps.js';
const base = process.env.BASE_URL || 'http://localhost:8123';
const SIZES = [[390, 844], [1280, 720]];
const TEXT = 'ELIMINATED · SPECTATING';
const MIN = 3;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] });
const bad = [];
const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
for (const [w, h] of SIZES) {
  for (const id of Object.keys(MAPS)) {
    const mobile = w < 500;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: mobile, isMobile: mobile });
    const page = await ctx.newPage();
    await page.goto(base + '/index.html');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForSelector('#btn-quick');
    await page.click('[data-go="menu-lobby"]');
    await page.evaluate(() => { window.__superbots.slots.splice(1); });
    await page.click('[data-go="menu-main"]'); await page.click('[data-go="menu-lobby"]');
    await page.click('#btn-add-ai');
    await page.locator('#map-list button', { hasText: MAPS[id].name }).click();
    await page.click('#btn-start');
    const t0 = Date.now();
    while (Date.now() - t0 < 30000 && (await page.evaluate(() => window.__superbots.match?.phase)) !== 'plan') await page.waitForTimeout(150);
    await page.waitForTimeout(2500); // let BATTLE START! clear and the camera settle
    const box = await page.evaluate((TEXT) => {
      const c = document.getElementById('center-msg');
      c.className = ''; c.style.animation = 'none'; c.textContent = TEXT; c.classList.remove('hidden');
      const r = c.getBoundingClientRect(); const col = getComputedStyle(c).color.match(/\d+/g).map(Number);
      c.style.visibility = 'hidden';
      return { x: Math.max(0, r.left), y: Math.max(0, r.top), w: Math.min(innerWidth, r.right) - Math.max(0, r.left), h: r.height, col };
    }, TEXT);
    const png = await page.screenshot({ clip: { x: box.x, y: box.y, width: box.w, height: box.h } });
    const mean = await page.evaluate(async (b64) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
      const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
      const g = cv.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, cv.width, cv.height).data; let r = 0, gg = 0, bb = 0; const n = d.length / 4;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; bb += d[i + 2]; }
      return [r / n, gg / n, bb / n];
    }, png.toString('base64'));
    const L1 = lum(box.col), L2 = lum(mean);
    const cr = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const tag = `${id.padEnd(15)} ${w}x${h}`;
    const line = `${tag}  backdrop rgb(${mean.map((v) => Math.round(v)).join(',')}) contrast ${cr.toFixed(2)}:1`;
    if (cr < MIN) { bad.push(`${id}@${w}x${h} ${cr.toFixed(2)}`); console.log('FAIL ' + line); } else console.log('ok   ' + line);
    await ctx.close();
  }
}
await browser.close();
if (bad.length) { console.log(`center-msg-contrast: FAIL (< ${MIN}:1) ${bad.join(', ')}`); process.exit(1); }
console.log(`center-msg-contrast: banner text >= ${MIN}:1 on every map`);
