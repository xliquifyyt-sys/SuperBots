---
id: QA-1
milestone: M0
role: gameplay
status: todo
depends: []
severity: P0
---
# QA-1: Online desync: AI Phantom's Blink planning draws from the world RNG on the server only

Found by the 2026-10-14 nightly QA run. **Every online match with a server-AI Phantom can desync.**

## Root cause

`src/ai/planner.js` (blinkStrike branch, ~line 256) samples retreat spots with
`w.randomGroundSpot()`. That is a `World` method that draws from `world.rng`
(`src/core/sim.js` ~line 644). The server plans AI in `Match.beginPlan()`, so it advances the
shared sim RNG. Clients run `clock = 'client'`, skip AI planning and only replay the server's
action list, so their `world.rng` is behind. Every later RNG use (spike mines, burning-ground
patches, power-up and air-strike rolls) then differs, and the bot positions/HP diverge.

`test/determinism.mjs` cannot see this: it runs the same server-style pipeline twice. `online.mjs`
has no AI seats.

## Repro

- `node test/net-parity.mjs 2` (new): replays server-style vs client-style for 2 seeds on every
  map. **On main: 10/20 desync**, all of them the matches with an AI Phantom, e.g.
  `DESYNC nimbus seed 31700 after turn 5 (AI: skyla,phantom,ricochet,gravitas)`.
- `node test/online-8p.mjs` (new): a real server with 4 ws clients and 4 server AI on Nimbus.
  On main, all 4 clients log `client … server …` digest mismatches from turn 4 (whenever the
  random AI roster includes Phantom). Ran twice: nimbus (15 turns) and skylinegrid (13 turns), both failed.

Expected: client digest == server digest every turn. Actual: diverges 2–5 turns in.

## Fix (verified locally, not committed by QA)

Let the planner use its own RNG: `randomGroundSpot(tries = 30, rng = this.rng)` in sim.js and
`w.randomGroundSpot(30, this.rng)` in planner.js. With that patch, `net-parity.mjs 2` gave
0/20 desyncs (4 of 8 extra Nimbus seeds desynced before the patch, 0 after). Also check the planner for any
other `w.<method>()` call that draws from `w.rng` or writes to the world.

## Acceptance

- [ ] `node test/net-parity.mjs 3` exits 0 (0 desynced).
- [ ] `node test/online-8p.mjs` passes 3 runs in a row.
- [ ] `node test/determinism.mjs 6` and all CLAUDE.md gates are green.
- [ ] `test/net-parity.mjs 2` is added to `.github/workflows/ci.yml` (additions only).

## Log
- 2026-10-19 nightly QA (main deaafb4): still open. `node test/net-parity.mjs` 14/30 desynced (e.g. `DESYNC
  skylinegrid seed 31900 after turn 3 (AI: skyla,phantom,ricochet,gravitas)`). `node test/online-8p.mjs` (Nimbus, real
  server, 4 ws clients + 4 random server AI) FAILED tonight: all 4 clients diverge from the server digest from turn 5
  (it passed last night, so it depends on the random AI roster, as this task predicts).
- 2026-10-23 nightly QA (main 35e681b): still open. `node test/net-parity.mjs` 14/30 desynced (same seeds). `node
  test/online-8p.mjs` (Nimbus) FAILED again: all 4 clients diverge from the server digest from turn 7 (bot 2 alive
  with 15 HP on the clients, dead on the server); it passed on 2026-10-22, consistent with the random AI roster.
- 2026-10-24 nightly QA (main 068a8b9): still open. `node test/net-parity.mjs` 14/30 desynced (same seeds, e.g.
  `DESYNC skylinegrid seed 31900 after turn 3`). `node test/online-8p.mjs` (Nimbus) FAILED: all 4 clients diverge from
  the server digest from turn 4 (9-turn match); the 4 clients still agree with each other.
- 2026-10-25 nightly QA (main 08b537b, code identical to ec11524): still open. `node test/net-parity.mjs` 14/30
  desynced (same seeds). `node test/online-8p.mjs` (Nimbus) FAILED: all 4 clients diverge from the server digest from
  turn 4 (match ran 30 turns on the server); the 4 clients still agree with each other.
- 2026-10-26 nightly QA (main edeeb0f, code identical to ec11524): still open. `node test/net-parity.mjs` 14/30
  desynced (same seeds, e.g. `DESYNC skylinegrid seed 31900 after turn 3`). `node test/online-8p.mjs` (Nimbus)
  FAILED: all 4 clients diverge from the server digest from turn 4 (12-turn match); the 4 clients still agree with
  each other.
- 2026-10-27 nightly QA (main e8a5813, no code change since ec11524): unchanged. `node test/net-parity.mjs` 14/30
  desynced. `node test/online-8p.mjs` (Nimbus) FAILED: all 4 clients diverge from the server digest from turn 4
  (17-turn match); the 4 clients still agree with each other. Fix still on held PR #16 (H-05).
- 2026-10-28 nightly QA (main d82628c, no code change since ec11524): unchanged. `node test/net-parity.mjs` 14/30
  desynced. `node test/online-8p.mjs` (Nimbus) passed this time — a 9-turn match, all 4 clients digest-identical to
  the server. The 8p match is not seeded, so a short game can end before the AI Phantom plans a Blink; one pass is
  not evidence of a fix. Fix still on held PR #16 (H-05).
- 2026-10-29 (qa nightly): unchanged on main d2d9df1 — `node test/net-parity.mjs` 14/30 server/client matches
  desynced; `node test/online-8p.mjs` (Nimbus, 11 turns, unseeded) passed. Fix still on held PR #16 (H-05).
- 2026-10-30 (qa nightly): unchanged on main 51ffdbd — `node test/net-parity.mjs` 14/30 server/client matches
  desynced. `node test/online-8p.mjs` (Nimbus, 18 turns, unseeded) **FAILED**: all 4 clients diverge from the server
  digest from turn 4 (bot 4 HP 57 on clients vs 70 on server), yet the 4 clients agree with each other — the
  server-only RNG draw pattern this task describes. Fix still on held PR #16 (H-05).
- 2026-10-31 (qa nightly): unchanged on main f1787ee — `node test/net-parity.mjs` 14/30 server/client matches
  desynced (e.g. bot 7 HP 85 on server vs 125 on client). `node test/online-8p.mjs` (Nimbus, 9 turns, unseeded)
  passed tonight — it is timing-dependent, so a pass is not evidence of a fix. Fix still on held PR #16 (H-05).
- 2026-11-02 (qa nightly): unchanged on main 125bb33 — `node test/net-parity.mjs` 14/30 matches desynced (same
  seeds, e.g. bot 7 HP 85 server vs 125 client). `node test/online-8p.mjs` (Nimbus, 15 turns, unseeded) FAILED
  tonight: all 4 clients diverge from the server digest from turn 4 (bot 0 x 749 server vs 1936 client) while
  agreeing with each other. Fix still on held PR #16 (H-05).
- 2026-11-03 (qa nightly): unchanged on main 073bc82 — `node test/net-parity.mjs` 14/30 matches desynced (same
  seeds, e.g. bot 7 HP 85 server vs 125 client). `node test/online-8p.mjs` (Nimbus, 14 turns) FAILED again: all 4
  clients leave the server digest at turn 5 (bot 0 x 1573 client vs 1578 server) and agree with each other. Fix
  still on held PR #16 (H-05).
- 2026-11-04 (qa nightly): unchanged on main 4ed409c — `node test/net-parity.mjs` 14/30 matches desynced (same
  seeds as last night, e.g. skylinegrid seed 31900 bot 7 HP 85 server vs 125 client after turn 3).
  `node test/online-8p.mjs` PASSED tonight, but the Nimbus match ended in 8 turns (14 last night, same code), before
  the turn-5+ divergence seen before had room to show — online-8p length depends on live timing, so a pass there is
  not evidence of a fix. Fix still on held PR #16 (H-05).
- 2026-11-05 (qa nightly): unchanged on main d78cdfc — `node test/net-parity.mjs` 14/30 matches desynced (same
  seeds, e.g. seed 31900 bot 7 HP 85 server vs 125 client). `node test/online-8p.mjs` passed, Nimbus 14 turns.
  Fix still on held PR #16 (H-05).
- 2026-11-06 (qa nightly): unchanged on main ad3060b — `node test/net-parity.mjs` 14/30 matches desynced (same
  seeds, e.g. skylinegrid seed 31900 bot 7 HP 85 server vs 125 client after turn 3). `node test/online-8p.mjs`
  passed, Nimbus 12 turns. Fix still on held PR #16 (H-05).
- 2026-11-08 nightly QA (main 6a0aea0, no code change since 11-07): unchanged. `node test/net-parity.mjs` 14/30
  desynced. `node test/online-8p.mjs` (Nimbus) FAILED this time (passed 11-07; the AI roster is random): all 4
  clients diverge from the server digest from turn 4 (13-turn match); the 4 clients still agree with each other.
  Fix still on held PR #16 (H-05).
- 2026-11-09 nightly QA (main 07a6942, no code change since 11-08): unchanged. `node test/net-parity.mjs` 14/30
  desynced (e.g. Skyline Grid seed 31900 after turn 3: bot 7 HP 85 on the server, 125 on the client).
  `node test/online-8p.mjs` passed this time (random AI roster). Fix still on held PR #16 (H-05).
- 2026-11-10 nightly QA (main ec2c004, no `src/`/`server/` change since 11-08): unchanged. `node test/net-parity.mjs`
  14/30 desynced (same Skyline Grid seed 31900 after turn 3, bot 7 HP 85 server / 125 client). `online-8p` passed.
  Fix still on held PR #16 (H-05).
- 2026-11-11 nightly QA (main b76427e, no `src/`/`server/` change): unchanged. `node test/net-parity.mjs` 14/30
  desynced (same Skyline Grid seed 31900 after turn 3). `online-8p` passed. Fix still on held PR #16 (H-05).
- 2026-12-18 nightly QA (main 26ed5d5): still open. `node test/net-parity.mjs` 14/30 desynced (same seeds). `node
  test/online-8p.mjs` (Nimbus, 13 turns) FAILED tonight after passing on 12-17: all 4 clients diverge from the server
  digest from turn 4 (bot 6 dead on the clients, alive with 90 HP on the server), while the 4 clients still agree
  with each other. That fits the random server-AI roster this task predicts. The fix is still on held PR #16 (H-05).
- 2026-12-19 nightly QA (main 6ec5f8b, no `src/`/`server/` change): still open. `node test/net-parity.mjs` 14/30
  desynced. `online-8p` passed tonight on its random roster. The fix is still on held PR #16 (H-05).
- 2026-12-20 nightly QA (main 3a83a3a, no `src/`/`server/` change): still open. `node test/net-parity.mjs` 14/30
  desynced. `online-8p` passed tonight on its random roster. The fix is still on held PR #16 (H-05).
