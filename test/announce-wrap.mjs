// QA-59 invariant: every hazard announcement pill ("Burning ground next turn", ...) fits on one line.
// `#announce` is `position: absolute; left: 50%; transform: translateX(-50%)`, so its shrink-to-fit width is
// capped at the space right of center (195px on a 390px phone) and longer pills wrap although the screen
// has room. Fills #announce with the real hazard texts from src/core/sim.js + map labels, at phone and
// desktop sizes, and fails if a pill is taller than one line or wider than the viewport.
// Not a CI gate yet (fails on main until QA-59 lands).
// Usage: python3 -m http.server 8123 & CHROMIUM_PATH=... node test/announce-wrap.mjs

import { chromium } from 'playwright-core';
const base = process.env.BASE_URL || 'http://localhost:8123';
const SIZES = [[390, 844], [360, 640], [844, 390], [1280, 720]];
const TEXTS = [
  ['warn', 'Burning ground next turn'], ['warn', 'Blizzard gust next turn'], ['warn', 'Updraft vent next turn'],
  ['warn', 'Reactor pulse next turn'], ['warn', 'Lava rises next turn'], ['warn', 'Spike mine next turn'],
  ['warn', 'Rescue vent next turn'], ['warn', 'Air strike next turn'], ['warn', 'EMP pulse next turn'],
  ['sudden', 'TURN CAP: SUDDEN DEATH'],
];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] });
const bad = [];
for (const [w, h] of SIZES) {
  const mobile = Math.min(w, h) < 500;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: mobile, isMobile: mobile });
  const page = await ctx.newPage();
  await page.goto(base + '/index.html');
  await page.waitForSelector('#btn-quick');
  const r = await page.evaluate((TEXTS) => {
    const hud = document.getElementById('hud'); if (hud) hud.classList.remove('hidden');
    const box = document.getElementById('announce');
    box.innerHTML = '';
    for (const [type, text] of TEXTS) { const d = document.createElement('div'); d.className = 'ann ' + type; d.textContent = text; box.appendChild(d); }
    const out = [];
    for (const d of box.children) {
      const cs = getComputedStyle(d), rect = d.getBoundingClientRect();
      const line = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.25;
      const inner = rect.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - parseFloat(cs.borderTopWidth) - parseFloat(cs.borderBottomWidth);
      const lines = Math.round(inner / line);
      if (lines > 1 || rect.left < 0 || rect.right > innerWidth) out.push(`"${d.textContent}" ${lines} lines, x ${Math.round(rect.left)}..${Math.round(rect.right)}`);
    }
    return { out, boxW: Math.round(box.getBoundingClientRect().width) };
  }, TEXTS);
  const tag = `${w}x${h}`.padEnd(10);
  if (r.out.length) { bad.push(tag); console.log(`FAIL ${tag} #announce ${r.boxW}px wide: ${r.out.join('; ')}`); }
  else console.log(`ok   ${tag} #announce ${r.boxW}px wide`);
  await ctx.close();
}
await browser.close();
if (bad.length) { console.log(`announce-wrap: FAIL at ${bad.join(', ')}`); process.exit(1); }
console.log('announce-wrap: all hazard pills fit on one line');
