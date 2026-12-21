// FFA same-turn-wipe credit when the last deaths come from a pre-turn status tick (QA-56).
// Match.checkWin only runs in beginAnnounce, after world.startTurn() has already incremented world.turn and
// applied Poison/Burn. A bot killed by that tick gets diedTurn === world.turn, but the `standing === 0` branch
// credits only bots with diedTurn === world.turn - 1. So the last bot standing can lose to a bot that died the
// turn before, or the shared win can name nobody.
// Invariant checked: a shared win names at least one bot, and no bot outside winner.ids died later than a
// credited bot.
// Usage: node test/status-tick-win.mjs [rounds]   (report; STRICT=1 exits 1 on any violation)
import { Match } from '../src/core/match.js';
import { BOT_IDS } from '../src/core/defs.js';
import { MAP_IDS } from '../src/core/maps.js';

const R = Number(process.argv[2] || 1);
const t0 = Date.now();
let games = 0, draws = 0, empty = 0, outlived = 0; const examples = [];
// Seeds 77027 (empty shared win) and 77036 (sole survivor of T10 loses to a bot that fell on T10) reproduce on main.
const cases = [27, 36];
for (let r = 0; r < R; r++) for (let i = 0; i < 40; i++) cases.push(100 * (r + 1) + i);
for (const i of cases) {
  const n = [2, 3, 4, 5, 6][i % 5];
  const players = Array.from({ length: n }, (_, k) => ({ name: 'P' + k, botId: BOT_IDS[(i * 3 + k * 5) % BOT_IDS.length], isAI: true }));
  const settings = { mode: 'ffa', map: MAP_IDS[i % MAP_IDS.length], aiDifficulty: 'normal', powerups: 'normal' };
  const seed = 77000 + i;
  const res = Match.simulateHeadless(players, settings, seed);
  games++;
  if (!res.winner || res.winner.type !== 'draw' || !res.winner.shared) continue;
  draws++;
  const ids = res.winner.ids;
  const latest = ids.length ? Math.max(...ids.map((id) => res.bots[id].diedTurn)) : -1;
  const later = res.bots.map((b, id) => ({ ...b, id })).filter((b) => !ids.includes(b.id) && !b.alive && b.diedTurn > latest);
  if (!ids.length) empty++;
  if (ids.length && later.length) outlived++;
  if ((!ids.length || later.length) && examples.length < 8) {
    examples.push(`seed ${seed} ${n}p ${res.map}: shared win ids [${ids.map((id) => `P${id}(T${res.bots[id].diedTurn})`).join(', ')}]; died later but not credited: ${later.map((b) => `P${b.id}/${b.botId}(T${b.diedTurn})`).join(', ') || 'none'}`);
  }
}
for (const e of examples) console.log(e);
console.log(`${games} FFA matches in ${Date.now() - t0}ms; ${draws} shared wins, ${empty} with no winner, ${outlived} where an uncredited bot outlived the credited ones`);
if (process.env.STRICT && (empty || outlived)) process.exit(1);
