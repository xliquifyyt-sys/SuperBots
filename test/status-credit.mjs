// Damage-over-time credit (QA-57). Spec 01: each bot tracks `dealt` and "the killer gets a kill credited"; spec 03
// says Toxic Cloud ticks are "credited to the owner". But the pre-turn Burn (Magmaw's Ember Spit) and Poison (Toxin
// contact) ticks and Molten Slam's burning patch call applyDamage with no `bot`, so the bot that applied them gets
// no Dealt and no KO, and the patch also ignores teams (it hurts the slammer's teammates with friendly fire off).
// Usage: node test/status-credit.mjs [seeds=1]   (exit 1 on any failure; not a CI gate yet)
import { Match } from '../src/core/match.js';
import { PHYS, BOT_IDS } from '../src/core/defs.js';
import { MAPS, MAP_IDS } from '../src/core/maps.js';

let failed = 0;
const check = (ok, msg) => { if (!ok) failed++; console.log(ok ? 'ok  ' : 'FAIL', msg); };
const base = { map: 'emberpit', hazards: false, powerups: 'off', airStrikes: 'off', planTimer: 15, turnCap: 0 };
const skipAll = (w) => { for (const b of w.bots) w.submit(b.id, { type: 'skip' }); };

// 1. Ember Spit burn: Magmaw's embers set Volt burning; the next pre-turn Burn tick must count as Magmaw's damage.
{
  const players = [{ name: 'M', botId: 'magmaw', team: 0, isAI: true }, { name: 'V', botId: 'volt', team: 1, isAI: true }];
  const m = new Match(players, { ...base, mode: 'ffa' }, 21); m.start();
  const w = m.world, [mg, v] = w.bots;
  // The ember explosion is what applies burn (explode → opts.effect), so drive that path directly.
  w.explode(v.x, v.y, 0.6, 1, mg, { label: 'Ember', effect: { burn: 2 } });
  const dealt0 = mg.stats.dealt, taken0 = v.stats.taken;
  check(w.hasEffect(v, 'burn'), `Volt is burning after Magmaw's ember (effects ${JSON.stringify(v.effects)})`);
  w.startTurn();
  const tick = v.stats.taken - taken0;
  check(tick > 0, `Burn tick hit Volt for ${tick}`);
  check(mg.stats.dealt - dealt0 === tick, `Magmaw credited with the Burn tick (dealt +${mg.stats.dealt - dealt0}, tick ${tick})`);
  // KO by Burn: Volt at 1 HP dies to the next tick; Magmaw should get the KO.
  v.hp = 1; w.addEffect(v, 'burn', 2); const k0 = mg.stats.kills;
  w.startTurn();
  check(!v.alive && mg.stats.kills === k0 + 1, `Burn KO credited to Magmaw (Volt alive=${v.alive}, Magmaw kills ${k0}→${mg.stats.kills})`);
}

// 2. Toxin poison: Volt carries Toxin and bumps Warden; the Poison ticks must count as Volt's damage.
{
  const players = [{ name: 'V', botId: 'volt', team: 0, isAI: true }, { name: 'W', botId: 'warden', team: 1, isAI: true }];
  const m = new Match(players, { ...base, mode: 'ffa' }, 22); m.start();
  const w = m.world, [v, wd] = w.bots;
  v.contact = 'toxin'; v.contactTurns = 3;
  w.transferContact(v, wd);
  const dealt0 = v.stats.dealt, taken0 = wd.stats.taken;
  w.startTurn();
  const tick = wd.stats.taken - taken0;
  check(tick > 0, `Poison tick hit Warden for ${tick}`);
  check(v.stats.dealt - dealt0 === tick, `Volt credited with the Poison tick (dealt +${v.stats.dealt - dealt0}, tick ${tick})`);
}

// 3. Molten Slam patch in Teams (friendly fire off): Magmaw slams; a teammate standing on the patch must not be hurt,
// and an enemy on it must count as Magmaw's damage.
{
  const players = [{ name: 'M', botId: 'magmaw', team: 0, isAI: true }, { name: 'T', botId: 'bulwark', team: 0, isAI: true },
    { name: 'E', botId: 'warden', team: 1, isAI: true }];
  const m = new Match(players, { ...base, mode: 'teams', friendlyFire: false }, 23); m.start();
  const w = m.world, [mg, tm, en] = w.bots;
  // Straight-up slam from Magmaw's pad so it lands back where it took off.
  w.submit(mg.id, { type: 's1', aim: { dx: 0, dy: -1, power: 0.6 } }); w.submit(tm.id, { type: 'skip' }); w.submit(en.id, { type: 'skip' });
  w.resolve(); w.runToEnd(); w.endTurn();
  const patch = w.patches[w.patches.length - 1];
  check(!!patch, `Molten Slam left a burning patch (${w.patches.length} patches)`);
  if (patch) {
    w.startTurn();
    // Stand the teammate and the enemy on the patch, grounded, well clear of each other's hulls.
    for (const [b, dx] of [[tm, -1.2], [en, 1.2]]) { b.x = patch.x + dx; b.y = patch.y - 0.4; b.vx = 0; b.vy = 0; b.grounded = true; }
    w.settle && w.settle();
    const tm0 = tm.stats.taken, en0 = en.stats.taken, d0 = mg.stats.dealt;
    skipAll(w); w.resolve();
    for (let i = 0; i < 30 && !w.step(PHYS.dt); i++) { /* a few ticks: the patch scorches on first contact */ }
    const tmHit = tm.stats.taken - tm0, enHit = en.stats.taken - en0;
    check(tmHit === 0, `teammate not scorched by Magmaw's own patch with friendly fire off (took ${tmHit})`);
    check(enHit === 0 || mg.stats.dealt - d0 >= enHit, `enemy scorch credited to Magmaw (enemy took ${enHit}, Magmaw dealt +${mg.stats.dealt - d0})`);
  }
}

// 4. Sweep: 8-bot FFA headless matches; count eliminations by Burn / Poison / Burning ground that name no killer.
const seeds = Number(process.argv[2] || 1);
const maps = MAP_IDS.filter((id) => MAPS[id].size !== 'small');
let games = 0, dotKos = 0, uncredited = 0, dotDmg = 0;
for (let s = 0; s < seeds; s++) for (const [mi, map] of maps.entries()) {
  const players = BOT_IDS.map((id, i) => ({ name: 'P' + i, botId: id, team: i }));
  const m = new Match(players.map((p) => ({ ...p, isAI: true })), { mode: 'ffa', map, aiDifficulty: 'hard', powerups: 'normal' }, 8300 + s * 97 + mi);
  const elims = [];
  const orig = m.world.kill.bind(m.world);
  m.world.kill = (b, killer, cause, depth) => { elims.push({ cause, killer }); return orig(b, killer, cause, depth); };
  const origDmg = m.world.applyDamage.bind(m.world);
  m.world.applyDamage = (t, amt, src) => { const d = origDmg(t, amt, src); if (!src.bot && ['Burn', 'Poison'].includes(src.label)) dotDmg += d; return d; };
  m.start();
  // Same phase loop as Match.simulateHeadless, which builds its own Match and so cannot be hooked.
  let guard = 0;
  while (m.phase !== 'over' && guard++ < 480) {
    if (m.phase === 'announce') m.beginPlan();
    else if (m.phase === 'plan') m.beginResolve();
    else if (m.phase === 'resolve') { m.world.runToEnd(); m.beginCleanup(); }
    else if (m.phase === 'cleanup') m.beginAnnounce();
  }
  games++;
  for (const e of elims) if (['Burn', 'Poison', 'Burning ground'].includes(e.cause)) { dotKos++; if (!e.killer) uncredited++; }
}
console.log(`sweep: ${games} games, ${dotDmg} Burn/Poison damage credited to nobody, ${dotKos} KOs by Burn/Poison/Burning ground, ${uncredited} with no killer (map hazard patches included)`);
console.log(failed ? `FAIL: ${failed} check(s)` : 'PASS');
process.exit(failed ? 1 : 0);
