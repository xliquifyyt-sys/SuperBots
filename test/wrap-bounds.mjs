// Wrap-map bounds invariant (added by the 2026-12-01 nightly QA run, QA-50). On maps with
// teleporters (screen-edge wrap), a living bot must sit inside [0, map.width] at every turn
// boundary. World.step wraps x right after integration, but separateBots() (bot-bot push and
// its resolveBotTerrain pass) runs after the wrap and can leave a bot at x < 0 or x > width.
// Wraps World.prototype.startTurn/endTurn from the test side (src untouched).
// Usage: node test/wrap-bounds.mjs [seeds=20]   (exit 1 on any violation)
import { Match } from '../src/core/match.js';
import { World } from '../src/core/sim.js';
import { BOT_IDS } from '../src/core/defs.js';
import { MAPS, MAP_IDS } from '../src/core/maps.js';

const bad = []; let checks = 0; let ctx = '';
const check = (w, phase) => {
  for (const b of w.bots) {
    if (!b.alive) continue;
    checks++;
    if (!(b.x >= 0 && b.x <= w.map.width)) bad.push(`${ctx} ${phase} turn ${w.turn}: ${b.def.id} x=${b.x.toFixed(3)} (map width ${w.map.width})`);
  }
};
for (const fn of ['startTurn', 'endTurn']) {
  const orig = World.prototype[fn];
  World.prototype[fn] = function (...a) { const r = orig.apply(this, a); check(this, fn); return r; };
}

// Known repro first: Temple Crossing, 6-bot Teams, seed 787 -> Magmaw ends turn 2 at x=-0.323.
const six = ['warden', 'volt', 'magmaw', 'skyla', 'phantom', 'gravitas'];
ctx = 'templecrossing teams seed 787';
Match.simulateHeadless(six.map((id, i) => ({ name: 'P' + i, botId: id, team: i % 2 })),
  { mode: 'teams', map: 'templecrossing', aiDifficulty: 'normal', powerups: 'normal', turnCap: 20 }, 787);

const seeds = Number(process.argv[2] || 20);
let games = 1;
const wrapMaps = MAP_IDS.filter((id) => MAPS[id].teleporters);
for (let s = 0; s < seeds; s++) for (const [mi, map] of wrapMaps.entries()) {
  const n = Math.min(MAPS[map].maxPlayers || 8, 6);
  const seed = 5000 + s * 31 + mi; ctx = `${map} teams seed ${seed}`;
  const players = Array.from({ length: n }, (_, i) => ({ name: 'P' + i, botId: BOT_IDS[(i + s) % BOT_IDS.length], team: i % 2 }));
  Match.simulateHeadless(players, { mode: 'teams', map, aiDifficulty: 'normal', powerups: 'normal', turnCap: 20 }, seed);
  games++;
}
console.log(`${games} wrap-map games, ${checks} living-bot turn-boundary checks`);
if (bad.length) console.log(bad.slice(0, 20).join('\n'));
console.log(bad.length ? `FAIL ${bad.length} living bot(s) outside [0, width] on a wrap map` : 'ok   living bots stay inside [0, width] on wrap maps');
process.exit(bad.length ? 1 : 0);
