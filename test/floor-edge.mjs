// QA-54: the kill floor (lava / water / neon) must be filled all the way to the right edge of the screen.
// Runs paintFloor() against a recording canvas context and checks the filled wave path, so no browser is needed.
// Usage: node test/floor-edge.mjs
import { THEMES } from '../src/core/maps.js';
import { paintFloor } from '../src/render/themes.js';

const WIDTHS = [[360, 640], [375, 812], [390, 844], [393, 852], [412, 915], [430, 932], [844, 390], [1280, 720], [1366, 768], [1920, 1080]];
let fails = 0, checks = 0;
for (const T of Object.values(THEMES)) {
  if (T.floor === 'void') continue; // painted with a full-width fillRect
  for (const [w, h] of WIDTHS) {
    const y0 = h * 0.8, z = 20;
    let path = [], wave = null;
    const ops = {
      beginPath() { path = []; },
      moveTo(x, y) { path.push([x, y]); },
      lineTo(x, y) { path.push([x, y]); },
      // the wave is the first filled path that starts in the bottom-left corner
      fill() { if (!wave && path.length > 4 && path[0][0] === 0 && path[0][1] === h) wave = path; },
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
    };
    const ctx = new Proxy({}, { get: (t, k) => (k in ops ? ops[k] : k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
    paintFloor(ctx, T, y0, { w, h }, z, 1.5, (sx) => sx / z);
    checks++;
    if (!wave) { fails++; console.log(`FAIL ${T.id} ${w}x${h}: no floor wave path was filled`); continue; }
    // Right-most vertex on the surface line; everything right of it slants down to the bottom corner.
    const surface = wave.filter(([, y]) => Math.abs(y - y0) < z);
    const reach = Math.max(...surface.map(([x]) => x));
    if (reach < w) { fails++; console.log(`FAIL ${T.id} ${w}x${h}: floor surface stops at x=${reach}, ${w - reach}px short of the edge`); }
  }
}
console.log(fails ? `FLOOR EDGE: ${fails}/${checks} FAILED` : `FLOOR EDGE: ${checks} checks passed`);
process.exit(fails ? 1 : 0);
