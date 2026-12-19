// QA-55: the painted map background must not show a tile seam. The art is not tileable (its left and right edges do not
// match), so when the camera moves far enough off-centre for drawBackground() to start a second copy, a hard vertical
// line appears behind the fight. Plays AI-only matches, frames every 6th playback tick with the real
// Renderer.frameAction (as src/ui/game.js does), runs the real drawBackground() on a recording context and fails if a
// boundary between two copies lands inside the screen. No browser needed. Not in CI (fails on main until QA-55 lands).
// Usage: node test/backdrop-seam.mjs [matchesPerMap=2]
import { readFileSync } from 'fs';
import { PHYS, BOT_IDS } from '../src/core/defs.js';
import { MAP_IDS } from '../src/core/maps.js';
import { Match } from '../src/core/match.js';
import { Renderer } from '../src/render/renderer.js';
import { drawBackground } from '../src/render/backgrounds.js';

const per = Number(process.argv[2] || 2);
const VIEWS = [[390, 844], [768, 1024], [844, 390], [1280, 720], [1920, 1080]];
const manifest = JSON.parse(readFileSync(new URL('../art/maps/bg/manifest.json', import.meta.url)));
// Pixel size of the art, from the JPEG start-of-frame marker.
function jpegSize(buf) {
  for (let i = 2; i < buf.length;) {
    const mark = buf[i + 1];
    if (mark >= 0xc0 && mark <= 0xc3) return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    i += 2 + buf.readUInt16BE(i + 2);
  }
  throw new Error('no JPEG size');
}
const stat = {}; let bad = 0, frames = 0;
for (const mapId of MAP_IDS) {
  if (!manifest[mapId]) continue;
  // backgrounds.js has no manifest in Node and falls back to these values, so a map tuned differently would be checked wrongly.
  if ((manifest[mapId].parallax ?? 0.25) !== 0.25 || (manifest[mapId].anchor ?? 'bottom') !== 'bottom') throw new Error(`${mapId}: manifest tuning differs from the default this test uses`);
  const img = jpegSize(readFileSync(new URL('../art/maps/bg/' + manifest[mapId].file, import.meta.url)));
  for (let k = 0; k < per; k++) {
    const seed = 5500 + k * 13 + mapId.length;
    const players = Array.from({ length: 2 + (k % 3) }, (_, i) => ({ name: 'P' + i, botId: BOT_IDS[(k * 5 + i * 3 + mapId.length) % BOT_IDS.length], team: i, isAI: true }));
    const m = new Match(players, { mode: 'ffa', map: mapId, aiDifficulty: 'normal' }, seed);
    m.start();
    for (let guard = 0; m.phase !== 'over' && guard < 400; guard++) {
      if (m.phase === 'announce') m.beginPlan();
      else if (m.phase === 'plan') m.beginResolve();
      else if (m.phase === 'cleanup') m.beginAnnounce();
      else if (m.phase === 'resolve') {
        const w = m.world;
        for (let tick = 0, done = false; !done; tick++) {
          done = w.step(PHYS.dt);
          if (tick % 6) continue;
          const pts = [...w.bots.filter((b) => b.alive), ...w.projectiles].map((o) => [o.x, o.y]);
          if (!pts.length) continue;
          for (const [W, H] of VIEWS) {
            const fake = Object.setPrototypeOf({ w: W, h: H, world: w, userZoom: 1, userPan: { x: 0, y: 0 } }, Renderer.prototype);
            fake.frameAction(pts);
            const seams = [];
            drawBackground({ drawImage: (_i, x, _y, iw) => seams.push(x + iw) }, img, mapId, { w: W, h: H }, fake.camTarget, w.map);
            const s = (stat[`${mapId} ${W}x${H}`] ??= { n: 0, bad: 0, first: '' });
            s.n++; frames++;
            const hit = seams.find((x) => x > 1 && x < W - 1);
            if (hit !== undefined) { bad++; s.bad++; s.first ||= `seed ${seed} turn ${m.turn} tick ${tick}: seam at x=${Math.round(hit)}`; }
          }
        }
        m.beginCleanup();
      }
    }
  }
}
for (const [key, s] of Object.entries(stat)) if (s.bad) console.log(`FAIL ${key}: seam on screen in ${s.bad}/${s.n} frames (${(100 * s.bad / s.n).toFixed(0)}%), first ${s.first}`);
console.log(`BACKDROP SEAM: ${bad}/${frames} frames show a seam${bad ? ' — FAILED' : ''}`);
process.exit(bad || !frames ? 1 : 0);
