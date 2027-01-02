# Run log

Builder, QA and producer runs append here.

## 2026-10-14 — builder run (producer)
- **Main at start:** 06ac459, all CLAUDE.md gates green (determinism 53s, rules 1s, headless 20 64s,
  features 447s, bughunt 2 88s, balance-gate 2 450s, online 52s, online-browser 128s, browser 55s; one
  console 404 `/api/config` on the static build — fixed by M0-01).
- **Attempted:** M0-01 (client-ui), M0-02 (qa), M0-03 (gameplay). M0-04 skipped this run: it edits
  `src/core/sim.js` like M0-03.
- **Reviews:** M0-01 APPROVE; M0-02 REJECT (unfiled follow-up, stale spec/11 claim) → fixed → APPROVE;
  M0-03 APPROVE.
- **PRs:** #5 M0-01, #6 M0-02, #7 M0-03 (scope narrowed to Chain Arc + Bulwark) — all three CI-green and
  auto-merged on first push (~7–10 min CI each). #8 M0-06 open with `hold`.
- **Blocked:** M0-06 turn-cap tie → draw (split from M0-03) — changes one protected assertion, needs
  `human-approved` (HUMAN_QUEUE H-04). PR #8 (`hold`; guard red until approved).
- **New tasks:** M0-05 (bughunt 4+ glacierfort embed), M0-07 (online map labels), M0-08 (unknown map id),
  M0-09 (server records draws), M0-10 (AI Chain Arc outline), M0-11 (card text ≥12px), M5-05 (server base
  URL for native builds).
- **Notes:** features.mjs takes ~20 min when three worktrees run gates at once on this 2-core sandbox;
  workers must use their own ports, scratch folders, and never `pkill -f` by pattern.

## 2026-10-14 (evening) — builder run (producer)
- **Main at start:** 8432a39. determinism 6 + rules green locally (50 s); every other gate was green
  in CI on the PRs merged earlier today. PR #8 (M0-06) still has `hold`, no `human-approved` →
  M0-06 and M0-09 stay blocked (H-04).
- **Attempted:** M0-04 (gameplay, owns sim.js this run), M0-05 (qa, told not to edit sim.js),
  M0-07 (client-ui).
- **Reviews:** M0-04 APPROVE, M0-07 APPROVE (both re-ran every gate independently). M0-05 not
  sent to review: the worker found it cannot be finished without a sim fix.
- **PRs:** #10 M0-04 and #11 M0-07 — CI green on first push, auto-merged (~9 min CI).
- **Blocked:** M0-05. The glacierfort hit is a false positive (helper step rect; real hull depth
  0.000, screenshots), but `bughunt 5` has a second, real sink: Volt ends a turn 0.35 inside the
  Nimbus pillar after a rescue-vent teleport onto an occupied exit (seed 9402, T9). Filed as
  M0-12 (gameplay, P1). The invariant fix + `test/terrain-embed.mjs` + evidence are parked on
  pushed branch `agent/M0-05-bughunt-glacierfort-step` (98f7047), not on main.
- **New tasks:** M0-12 (rescue-vent sink), M0-13 (online host-settings grid overflows at 390 wide /
  1280x720, 46px buttons, 11px labels — in #11), M0-14 (AI discounts expiring power-ups),
  M0-15 (run `test/online-maps.mjs` in CI).
- **Gate times (worker, 3 worktrees on 2 cores):** determinism 91–138 s, headless 62–142 s,
  features 437–542 s, bughunt 2 81–126 s, balance-gate 111–150 s, online ~50 s, online-browser
  91–125 s, browser 43–55 s. `bughunt 5` ≈ 333–368 s.
- **Note:** two workers picked the same new task id (M0-12) in parallel; producer renumbered one
  to M0-13. Future runs: producer assigns follow-up ids up front.

## 2026-10-14 (night) — nightly QA run (qa)
- **Main:** 153192f. 2-core cloud sandbox, suites run one at a time (wall times below).

| suite | result | wall |
|---|---|---|
| determinism 12 | PASS | 132 s |
| rules | PASS | 1 s |
| stress 250 | PASS (0 errors, 0 no-winner, 1 sudden death, avg 9.9 turns) | 774 s |
| bughunt 5 | **FAIL**: `bot embedded in terrain` x8, e.g. glacierfort T1 ricochet depth 0.32 (known: M0-05 / M0-12) | 197 s |
| features | PASS (90 matches, all specials/power-ups/events seen) | 371 s |
| headless 60 | PASS (0 errors, 5 draws) | 163 s |
| balance 4 | ran (report only; table below) | 183 s |
| online | PASS | 50 s |
| online-browser | PASS | 59 s |
| browser (static :8123) | PASS (no console errors, Botpedia painted at 3 sizes) | 43 s |
| online-maps | PASS | 3 s |
| **online-8p** (new, 4 ws clients + 4 AI) | **FAIL**: all 4 clients' digests diverge from the server at turn 4 (nimbus, skylinegrid) → QA-1 | 47 s / 41 s |
| **net-parity 2** (new) | **FAIL**: 10/20 desynced, every match with an AI Phantom → QA-1 | 22 s |
| ai-selfkill (new, report) | 43 undamaged self-eliminations in 280 hard 1v1s (15.4%) → QA-3 | 186 s |
| qa-playthrough (new) | 5 matches through the real UI, 0 page errors; HUD/results issues → QA-4/5/6 | ~4 min |

No perf/swarm/ai-usage tests exist yet.

**1v1 balance (`balance.mjs 4`, 224 duels, avg 7.2 turns)**

| bot | win rate | avg dmg/game |
|---|---|---|
| bulwark | 70% | 107 |
| magmaw | 45% | 63 |
| volt | 54% | 107 |
| warden | 63% | 100 |
| skyla | 13% | 51 |
| phantom | 23% | 47 |
| ricochet | 57% | 97 |
| gravitas | 29% | 70 |

Only magmaw, volt and ricochet are inside the 40–60% alpha target. Skyla is 3 points above the
10% CI floor. In headless 60 (2–8 player FFA/teams), Skyla won 1 of 35 games (3%) and Phantom 4 of 39 (10%).
Balance itself is already tracked (M2-03/M2-04). QA-2 (Frozen Keel 1v1 spawns are asymmetric) and QA-3 (AI
self-eliminations) both skew these numbers.

- **UI playthroughs** (`test/qa-playthrough.mjs`): Volt v Magmaw on emberpit at 390x844, Bulwark v
  Phantom+Skyla on frozenkeel at 1280x720, Ricochet v Gravitas on canopyruins at 390x844, Warden in a 6-bot teams game on
  templecrossing at 1280x720, Skyla in a 4p FFA on neonalley at 390x844. All reached the results screen. Evidence is in
  `docs/alpha/qa/2026-10-14/`.
- **Filed:** QA-1 (P0, M0, gameplay): online desync from the AI Blink RNG draw. QA-2 (P1, M0,
  gameplay): pickSpawns puts bots adjacent, and the Frozen Keel 1v1 spawn is asymmetric. QA-3 (P1, M2,
  gameplay): AI self-eliminations. QA-4 (P2, M1, client-ui): results table clipped at 390. QA-5 (P2, M1,
  client-ui): turn label wraps at 390. QA-6 (P2, M1, client-ui): phone plan view hides opponents and the
  roster can't be opened.
- **New tests (additions only, not in CI yet):** `test/net-parity.mjs`, `test/online-8p.mjs`,
  `test/ai-selfkill.mjs`, `test/qa-playthrough.mjs`. QA-1 asks for net-parity to be wired into CI.

## 2026-10-15 — builder run (producer)
- **Main at start:** 4d6e581; CI green on its PR head (#13), so no main fix needed.
- **Attempted:** QA-1 (gameplay, P0), M0-08 (gameplay), M0-11 (client-ui). Skipped this run for file overlap:
  M0-10/M0-14 (planner.js, like QA-1), M0-12 (sim.js, like QA-1), M0-13 (style.css, like M0-11).
- **Reviews:** M0-08 APPROVE, M0-11 APPROVE, QA-1 REJECT on process only (code correct; balance gate red).
- **PRs:** #14 M0-08 and #15 M0-11 — CI green, auto-merged on first push. #16 QA-1 open with `hold`
  (merged up with main after #14 to resolve an additions-only ci.yml conflict).
- **Blocked:** QA-1 — `balance-gate.mjs 2` fails with Skyla 4% vs 10% floor (main 11%). No `defs.js` change;
  removing the server-only RNG draw reshuffles the 28-game sample (8 seeds: Skyla ~13% before and after).
  Human decision HUMAN_QUEUE H-05; agent follow-up QA-1a.
- **New tasks:** QA-1a (Skyla clears the balance floor robustly), M0-08a (`tools/gen_spec.py` would overwrite
  M0-03 hand edits in `docs/spec/03-bots.md`).
- **Gate times (worker, 3 worktrees on 2 cores):** determinism 65–111 s, headless 70–92 s, features 390–500 s,
  bughunt 2 72–73 s, balance-gate 93–121 s, online 50 s, online-browser 90–117 s, browser 43–57 s.
- **Notes:** reviewer findings left for later — `{ map: undefined }` now throws in `Match` (no caller passes it);
  lobby stat chips wrap to 2–3 rows at 390 wide; `browser.mjs` card check is horizontal-only.

## 2026-10-15 (afternoon) — builder run (producer)
- **Main at start:** 15d79da; CI green on its PR head (#17), so no main fix needed.
- **Attempted:** QA-1a (balance, P0 — task file was only on PR #16's branch), M0-08a (gameplay),
  M0-13 (client-ui). Skipped for overlap/risk: M0-10/M0-14 (planner.js, like QA-1a), M0-12 (sim.js,
  and a physics change reshuffles the balance sample), QA-2 (maps.js spawns move Frozen Keel balance).
- **Reviews:** M0-08a APPROVE, M0-13 APPROVE, QA-1 + QA-1a (combined branch) APPROVE. Each reviewer re-ran every gate.
- **QA-1a result:** Skyla's AI was killing herself with her own Updraft rain (1332 self-damage, 10
  self-kills over the 28 gate duels → 180, 0) and Blink Strike dropped its target point. Planner fix,
  no ability numbers changed. `balance.mjs 8` Skyla 13% → 30%. QA-1a alone trips `bughunt 2` on two
  pre-existing sim bugs (QA-1d, M0-12), so it was merged into the QA-1 branch (H-05 option 2); the
  combined tree is green on every gate including balance-gate 2 (Skyla 29%) and net-parity 3 (0/30).
- **PRs:** #19 M0-13 — CI green, auto-merged. #18 M0-08a — CI green, auto-merged. #16 QA-1 + QA-1a —
  updated (merge of main + QA-1a), body rewritten, **kept on `hold`** for Ganesh (H-05 updated); CI on 37ad5de is green on every job, automerge skipped only for `hold`.
- **New tasks:** QA-1b (jump preview vs sim on ramps), QA-1c (gen_spec Blink prose after QA-1a),
  QA-1d (spike mine spawns inside the Temple Crossing post), QA-1e (Bastion Wall point / wedge),
  QA-1g (bughunt stair-step false positive; protected file, needs a human). QA-1f was the same bug as
  M0-12 and was folded into it. All on PR #16's branch.
- **Backlog notes:** M0-15 now also covers `test/online-settings-layout.mjs` (added by M0-13, not yet in
  CI). M2-03 notes that after QA-1a Magmaw sits at 32–36% and Gravitas/Phantom/Skyla below 40%.
- **Reviewer nits left:** gen_spec Chain Arc "within 0.15 of its centre" is ambiguous; wall damage
  ignores damage multipliers (not stated in spec); settings chips leave an uneven last row at 844x390;
  local Custom Game grid never adds `wide`.
- **Gate times (reviewer, 3 in parallel on 2 cores):** determinism 69–76 s, headless 75–85 s, features
  572–624 s, bughunt 2 105–129 s, balance-gate 2 116–153 s, online 50 s, online-browser 86–114 s, browser 50–58 s.

## 2026-10-15 (night) — nightly QA (qa)
- **Main:** 94d14f0 (M0-15). PR #16 (QA-1 + QA-1a) is still on `hold`, so main does not carry the Blink RNG fix.
- **Suites (sequential, 2 cores):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 131 s |
| rules | pass | <1 s |
| stress 250 | pass (0 errors, 0 no-winner, 1 sudden death, avg 9.9 turns) | 781 s |
| bughunt 5 | **FAIL** — x8 Ricochet embedded in glacierfort step rect (known: M0-05 / QA-1g; `bughunt 2` gate unaffected) | 202 s |
| features | pass | 374 s |
| headless 60 | pass (0 errors, 5 draws) | 168 s |
| balance 4 | pass (report) | 186 s |
| online | pass | 50 s |
| online-browser | pass | 89 s |
| browser (static :8123) | pass, no page errors | 49 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 8 s |
| net-parity 3 (not in CI) | **FAIL** — 15/30 matches desync (known P0 QA-1; fix on held PR #16) | 37 s |
| online-8p (not in CI) | pass (nimbus, 14 turns) | 45 s |
| ai-selfkill 1 (report) | 43 undamaged self-eliminations in 280 hard 1v1s (15.4%; phantom 14, skyla 11) — QA-3 | 244 s |
| balance-gate 2 | pass — Skyla 11% vs 10% floor | 98 s |
| turn-count 12 (new) | **FAIL** — 11/11 off by one (QA-8) | 14 s |

- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.2 turns):**

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 70% | 107 |
| magmaw | 45% | 63 |
| volt | 54% | 107 |
| warden | 63% | 100 |
| skyla | 13% | 51 |
| phantom | 23% | 47 |
| ricochet | 57% | 97 |
| gravitas | 29% | 70 |

  In the 40–60% band: magmaw, volt, ricochet. Headless 60 FFA: Skyla 1/35 wins (3%), Phantom 4/39 (10%).
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs`, the other five maps from last night):
  Magmaw v Ricochet on magmaworks at 1280x720, Phantom v Warden+Volt on glacierfort at 390x844, Gravitas v
  Skyla on cloudsteps at 1280x720, Bulwark in a 4p teams game on nimbus at 390x844, Volt in a 5p FFA on
  skylinegrid at 1280x720. All five reached results with no page errors. The 390 runs repeat QA-4 (results
  table clipped) and QA-5 (turn label wraps). Self-eliminations show up in the UI too: on Skyline Grid,
  Gravitas died on T3 having taken 0 damage, and the human Volt won while dealing 0 damage. Evidence:
  `docs/alpha/qa/2026-10-15/`.
- **Filed:** QA-7 (P2, M1, client-ui): HUD roster covers the top-right bot on Cloud Steps at 1280x720.
  QA-8 (P3, M1, gameplay): the results screen and summaries report turns + 1. QA-9 (P2, M1, client-ui): SKIP and
  disabled FIRE are unreadable on bright sky maps. QA-10 (P3, M1, client-ui): adjacent bots' name tags overlap.
- **New tests (additions only, not in CI):** `test/turn-count.mjs` (QA-8). `test/qa-playthrough.mjs` gains
  `QA_SET=2` for the second map rotation.
- **P0 still open on main:** QA-1 online desync (net-parity 15/30). It is waiting on Ganesh's call on PR #16 (H-05).

## 2026-10-15 (evening) — builder run (producer)
- **Main at start:** 263b17a; CI green on its PR head (#20), so no main fix needed. No human action on #8 / #16 since the last run.
- **Attempted:** M0-15 (qa), M0-12 (gameplay, P1), QA-2 (gameplay, P1). Skipped: M0-10/M0-14 (planner.js,
  conflicts with PR #16 on hold), M0-09 (depends on M0-06, blocked on H-04).
- **Reviews:** M0-15 APPROVE, M0-12 APPROVE, QA-2 APPROVE (round 2). Each reviewer re-ran every gate in a fresh worktree.
- **QA-2 round 1** was blocked: new spawns reshuffled matches and `bughunt 2` hit `mine inside terrain`
  (QA-1d) in sim.js. M0-12's worker had hit the same bug and fixed it (`mineSpot()`), so QA-2 merged M0-12 in;
  the new spawns then dropped `wallHit` from the random features batch, fixed with an explicit scenario.
- **PRs:** #21 M0-15, #22 M0-12, #24 QA-2 — all CI green, auto-merged. #16 QA-1 + QA-1a brought up to main
  (append-only conflicts), all gates green locally on a81a5e1, still on `hold` (H-05).
- **Balance after today (main, `balance.mjs 3`):** bulwark 67, magmaw 40, volt 52, warden 60, skyla 14,
  phantom 17, ricochet 55, gravitas 43. With #16 on top: 55/29/45/52/21/31/52/43; balance-gate 2 there has
  Magmaw at 14% (floor 10%).
- **Backlog:** M0-05 unblocked (todo). New task QA-11 (slope-buried spawn pads; renamed from QA-7, which the
  nightly QA run took). Task-id collisions are possible when nightly QA and builder runs overlap.
- **Reviewer notes left:** `test/spawns.mjs` is a CI gate but not in guard.sh's protected list; M0-12's
  `freeSpotFor` still falls back to the raw exit when nothing within 6 fits (separation is the second guard);
  Nimbus power-up point still at the old vent-exit height; Temple Crossing high pad is left-side only;
  `features.mjs` events seen only by chance in the random batch are fragile.
- **Gate times (2 cores, 3 workers in parallel):** determinism 43–66 s, headless 45–87 s, features 277–563 s,
  bughunt 2 54–129 s, balance-gate 2 78–158 s, online 50 s, online-browser 34–152 s, browser 42–64 s.

## 2026-10-16 (early) — builder run (producer)
- **Main at start:** 23732a4; CI green on its PR head (#25), so no main fix needed. No human action on #8 (H-04) or #16 (H-05) since the last run.
- **Attempted:** M0-05 (qa), M0-10 (gameplay). Skipped: M0-14 (planner.js hunk ~272 overlaps held PR #16), M0-09 (depends on
  M0-06, blocked on H-04), QA-1 (PR #16 on hold, H-05). No other M0 task was unblocked.
- **M0-05:** `test/bughunt.mjs` +12/−0 (step-rect skip mirroring `physTerrain`, plus a ramp-face sink check). `bughunt 5` exits 0.
  Reviewer mutation test: bot 0.1 below a ramp face → flagged; 0.05 above → not flagged. `terrain-embed 5` clean.
- **M0-10:** the planner's Chain Arc uses `distSegPoly` + `beamHalfWidth` + `arcRange` like `World.chainArc`. It also fixes a
  raw-vs-scaled score comparison in the same case. Reviewer harness: wrong-aim picks 20/300 → 0/300. `balance.mjs 3` identical
  before/after (1v1 has one enemy). Branch merge-tree is clean against #16.
- **Reviews:** M0-05 APPROVE, M0-10 APPROVE (round 1 each; reviewers re-ran the relevant gates in their own worktrees).
- **PRs:** #26 M0-05, #27 M0-10 — CI green, auto-merged. #16 still merges cleanly onto the new main.
- **Filed:** M0-16 (gameplay): Chain Arc AI ignores teammates on the beam when friendly fire is on (from the M0-10 review).
- **Gate times (2 cores, 2 workers in parallel):** determinism 44–54 s, headless 45–48 s, features 387–393 s, bughunt 2 83–95 s,
  bughunt 5 224 s, balance-gate 2 103–110 s, online 50 s, online-browser 67–83 s, browser 52–53 s.
- **M0 left:** M0-14, M0-16 (both planner.js), QA-1 (#16 hold), M0-06 (#8 hold), M0-09. The two held PRs are the M0 critical path.

## 2026-10-16 (evening) — builder run (producer)
- **Main at start:** 03579bf; CI green on its PR head (#28), so no main fix needed. No human action on #8 (H-04) or #16 (H-05) since the last run.
- **Attempted:** M0-16 (gameplay). Skipped: M0-14 (planner.js ~276 is inside held PR #16's hunk), M0-09 (depends on M0-06,
  blocked on H-04), QA-1 (PR #16 on hold, H-05). No other M0 task was unblocked, so only one worker ran.
- **M0-16:** `BOTS.volt.s1.aiTeammatePenalty: 40` in defs.js; new `World.beamSegment` shared by `World.chainArc` and the
  planner; planner subtracts the penalty per teammate on the beam only with friendly fire on. features.mjs +22/−0.
  Reviewer: 1,200 randomized setups, identical to main in every friendly-fire-off/FFA case; mutation tests fail the new check.
  `balance.mjs 3` identical before/after (1v1). merge-tree with #16 clean.
- **Reviews:** M0-16 APPROVE (round 1; reviewer re-ran every gate in its own worktree).
- **PRs:** #29 M0-16 — CI green, auto-merged.
- **Filed:** M2-06 (gameplay): planner's arc-jump bonus ignores a teammate the arc can jump to (from M0-16 notes).
- **Gate times (2 cores, 1 worker + reviewer):** determinism 51–55 s, headless 46–48 s, features 406–431 s, bughunt 2 86–115 s,
  balance-gate 2 103–106 s, online 49 s, online-browser 91–117 s, browser 50–53 s. CI on #29: ~7 min.
- **M0 left:** M0-14 (needs #16 in first), QA-1 (#16 hold, H-05), M0-06 (#8 hold, H-04), M0-09 (after M0-06). Every remaining
  M0 item now waits on Ganesh's two decisions; next run will idle on M0 unless they land.

## 2026-10-16 (night) — nightly QA (qa)
- **Main:** 18862f3 (run log after M0-16). PR #16 (QA-1 + QA-1a) is still on `hold` (H-05), so main does not carry the Blink fixes.
- **Suites (2 cores, two lanes in parallel, so wall times run ~20% above a solo run):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 189 s |
| rules | pass | 1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.0 turns) | 956 s |
| bughunt 5 | pass — NO ISSUES FOUND (M0-05 fixed last night's step-rect false positive) | 238 s |
| features | pass (no specials, power-ups or events missing) | 441 s |
| headless 60 | pass (0 errors, 7 draws) | 188 s |
| balance 4 | pass (report) | 227 s |
| online | pass | 50 s |
| online-browser | pass | 130 s |
| browser (static :8123) | pass, no page errors | 48 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 10 s |
| spawns | pass | <1 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass (nimbus, 13 turns, 4 clients digest-identical) | 42 s |
| terrain-embed 5 (not in CI) | pass — 1,854 cleanups, no bot embedded | 234 s |
| net-parity 3 (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 40 s |
| turn-count (not in CI) | **FAIL** — 18/18 off by one (known QA-8) | 24 s |
| ai-selfkill 1 (report) | 53 undamaged self-eliminations in 280 hard 1v1s (18.9%, up from 15.4%) — QA-3 | 280 s |
| qa-playthrough (set 1) | 5/5 reached results, 0 page errors | 344 s |
| lobby-maplist (new, not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 6 s |

  No perf, swarm or ai-usage tests exist in `test/` yet.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.6 turns):**

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 68% | 101 |
| magmaw | 41% | 60 |
| volt | 52% | 112 |
| warden | 59% | 95 |
| skyla | 16% | 56 |
| phantom | 20% | 43 |
| ricochet | 52% | 92 |
| gravitas | 41% | 70 |

  In the 40–60% band: magmaw, volt, warden, ricochet, gravitas (gravitas up from 29%). Headless 60 FFA: Skyla 1/35 (3%),
  Phantom 3/39 (8%), Ricochet 6/37 (16%); Warden 18/38 (47%) leads.
- **Self-elimination rise (QA-3):** Phantom 18 (was 14), Magmaw 9 (was 5), worst phantom@frozenkeel 9. Root cause reproduced
  (`node test/trace.mjs bulwark phantom frozenkeel 5105`): `AIPlanner.plan` drops the scored Blink point `tx`/`ty` when it
  re-noises the aim, so Blink uses the 18-unit aim-line rule and lands in mid-air over the water. Already fixed on held PR #16;
  logged in QA-3, no new task.
- **UI playthroughs** (`node test/qa-playthrough.mjs docs/alpha/qa/2026-10-16`, set 1 since last night ran set 2): Volt v Magmaw on
  Ember Pit at 390x844, Bulwark v Phantom+Skyla on Frozen Keel at 1280x720, Ricochet v Gravitas on Canopy Ruins at 390x844,
  Warden in a 6p teams game on Temple Crossing at 1280x720, Skyla in a 4p FFA on Neon Alley at 390x844. All five reached
  results with no page errors. The 390 runs repeat QA-4 (results table clipped), QA-5 (turn label wraps), QA-6 (enemies
  off-screen on Neon Alley) and QA-10 (Nova/Mira and You/Nova tags overlap). The AI Magmaw on Ember Pit died on T5 with
  0 damage taken (QA-3). Evidence: `docs/alpha/qa/2026-10-16/`.
- **Filed:** QA-12 (P2, M1, client-ui): lobby map picker sub-labels 10px, buttons 45px, ragged rows on phones.
  QA-13 (P3, M1, client-ui): local player reads "You (you)" in the roster and results. QA-14 (P3, M1, client-ui): in-world
  "AIR STRIKE" callout has no outline and fades to pale pink on Frozen Keel's sky.
- **New test (additions only, not in CI):** `test/lobby-maplist.mjs` (QA-12; exits 1 on main).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30). Waiting on Ganesh's call on PR #16 (H-05). No CI gate is red on main.

## 2026-10-17 — builder run (producer)
- **Main at start:** 25a8a10; CI green on its PR head (#31), so no main fix needed. No human action on #8 (H-04) or #16 (H-05) since the last run.
- **Attempted:** M0-14 (gameplay). Skipped: QA-1 (PR #16 on hold, H-05), M0-06 (PR #8 on hold, H-04), M0-09 (depends on M0-06).
  No other M0 task was unblocked, so only one worker ran. Previous runs deferred M0-14 behind #16; this run did it with a hard
  constraint that `git merge-tree` against #16's head exits 0 (verified by worker and reviewer).
- **M0-14:** new `AI_POWERUP` block in defs.js (replaces planner literals); `AIPlanner.powerupValue` gives full value on pickup
  at any `turnsLeft`, a small approach value (≤ 5.5) for landings that get closer, and 0 when the power-up expires first.
  features.mjs +16/−0 (`aiPowerupExpiry`). `balance.mjs 3`: bulwark 67→57, gravitas 43→50, magmaw 40→43, rest unchanged.
- **Reviews:** M0-14 APPROVE (round 1; reviewer re-ran every gate in its own worktree). Nits: second defs import line (deliberate,
  avoids #16's import hunk); the approach term is new behaviour (`approachMul: 0` restores the old).
- **PRs:** #32 M0-14 — CI green (~7 min), auto-merged. #16 and #8 still merge cleanly onto the new main.
- **Gate times (2 cores, 1 worker then reviewer):** determinism 38–40 s, headless 45–145 s, features 341–351 s, bughunt 2 69–203 s,
  balance-gate 2 86–228 s, online 50 s, online-browser 26–89 s, browser 46–47 s.
- **M0 left:** QA-1 (#16 hold, H-05), M0-06 (#8 hold, H-04), M0-09 (after M0-06). Every remaining M0 item now waits on Ganesh.
  Unless he acts or allows M1 work to start in parallel, the next builder run has nothing to pick up.

## 2026-10-17 (11:30 UTC) — builder run (producer)
- **Main at start:** 01bf3bb; CI green on its PR head (#33) and Pages deploy green. No main fix needed.
- **Attempted:** nothing. Every open M0 item still waits on Ganesh: QA-1 (PR #16, `hold`, H-05), M0-06 (PR #8, `hold`,
  H-04), M0-09 (depends on M0-06). Neither PR changed since the last run (no label change, no new commits).
  `git merge-tree` against main 01bf3bb: #16 and #8 both still merge cleanly.
- **Not started:** M1 work. producer.md picks only from the earliest open milestone; added decision **D-7** to
  `docs/alpha/HUMAN_QUEUE.md` so Ganesh can allow M1 to run in parallel with one edit.
- **PRs:** this run log only. No gates run (no code changed).

## 2026-10-17 (evening) — builder run (producer)
- **Main at start:** a242130; CI green on its PR head (#34) and Pages deploy green. No main fix needed.
- **Attempted:** nothing. No change since the 11:30 run: PR #16 (QA-1, H-05) and PR #8 (M0-06, H-04) still carry `hold`,
  no new commits or comments; D-7 still "no". `git merge-tree` against a242130: both still merge cleanly.
  M0-09 depends on M0-06. M1 work not started (D-7).
- **PRs:** this run log only. No gates run (no code changed).

## 2026-10-17 (night) — nightly QA (qa)
- **Main:** 36997cd (run log 2026-10-17c). PR #16 (QA-1 Blink desync fix) and PR #8 (M0-06) still on `hold`, so main
  does not carry the Blink fixes.
- **Suites (2 cores, two lanes in parallel, so wall times run ~20% above a solo run):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 134 s |
| rules | pass | 1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 786 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 211 s |
| features | pass (90 matches, 0 errors; no specials, power-ups or events missing) | 356 s |
| headless 60 | pass (0 errors, 4 draws) | 150 s |
| balance 4 | pass (report) | 189 s |
| balance-gate 2 (CI) | pass | 89 s |
| online | pass | 50 s |
| online-browser | pass | 118 s |
| browser (static :8123) | pass, no page errors | 54 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 9 s |
| spawns | pass | <1 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | pass (nimbus, 18 turns, 4 clients digest-identical) | 57 s |
| terrain-embed 5 (not in CI) | pass — 1,906 cleanups, no bot embedded | 196 s |
| net-parity 3 (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 37 s |
| turn-count (not in CI) | **FAIL** — 20/20 off by one (known QA-8) | 21 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (known QA-12) | 3 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, up from 18.9%) — QA-3 | 213 s |
| qa-playthrough (set 2) | 5/5 reached results, 0 page errors | 211 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):**

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  In the 40–60% band: bulwark (down from 68% after M0-14), magmaw, volt, ricochet, gravitas. Warden 61% just above.
  Skyla 14% and Phantom 16% stay far below; both lead the self-elimination counts (phantom 17, skyla 14 of 58;
  worst phantom@frozenkeel 9). Headless 60 FFA: Skyla 0/35 (0%), Phantom 6/39 (15%); Magmaw 13/36 (36%) leads.
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs docs/alpha/qa/2026-10-17`; last night ran set 1): Magmaw v
  Ricochet on Magma Works at 1280x720, Phantom v Warden+Volt on Glacier Fortress at 390x844, Gravitas v Skyla on Cloud
  Steps at 1280x720, Bulwark in a 4p teams game on Nimbus Reach at 390x844, Volt in a 5p FFA on Skyline Grid at 1280x720.
  All five reached results with no page errors. Repeats seen: QA-4 (results table clipped at 390), QA-5 (turn label
  wraps), QA-6 (no enemy on screen at Glacier Fortress T1), QA-8 (results say 4 turns, last death T3), QA-9 (SKIP/FIRE
  unreadable on Cloud Steps and Nimbus), QA-10 (You/Nova tags overlap on Nimbus), QA-12, QA-13 ("You (you)"), and QA-3
  (AI Warden on Skyline Grid died T3 with 0 damage taken). Cloud Steps/Nimbus cloud puffs render as flat outlined circles;
  left to M3-01 (art pass). Evidence: `docs/alpha/qa/2026-10-17/` (screenshots as JPEG, `report.json`).
- **Filed:** QA-15 (P2, M1, client-ui): portrait playback/plan camera leaves ~70% empty sky, bots ~18px tall on Glacier
  Fortress. QA-16 (P3, M1, client-ui): floating damage number drawn over the HP chip hides the HP value. QA-17 (P3, M1,
  client-ui): local player's KO callout reads "You KO".
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main and no new crash or desync was found.

## 2026-10-18 — builder run (producer)
- **Main:** 36c1776 (nightly QA 2026-10-17). Fast gates re-run here: determinism 6 pass (41 s), rules pass, spawns pass.
  Nightly QA had every CI gate green on 36997cd; the only change since is docs/evidence.
- **Backlog:** M0 is still the earliest open milestone. Open M0 tasks: M0-06 `blocked` (H-04, PR #8 on `hold`),
  M0-09 `todo` but depends on M0-06, QA-1 `todo` with its fix already on PR #16 (H-05, `hold`). No HUMAN_QUEUE
  item is marked DONE and D-7 is still "no", so no M1 task was started.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh (unchanged since 2026-10-15):** H-05 (lift `hold` on #16 and click "Update branch" — fixes the
  P0 online desync), H-04 (`human-approved` on #8), or set D-7 to yes so builders can work the 13 ready M1 tasks.

## 2026-10-18b — builder run (producer)
- **Main:** 3b8c1f5 (run log 2026-10-18). Fast gates re-run here: determinism 6 pass (42 s), rules pass, spawns pass.
- **Backlog:** unchanged. M0 is still the earliest open milestone: M0-06 `blocked` (H-04, PR #8 on `hold`), M0-09
  depends on M0-06, QA-1 fix sits on PR #16 (H-05, `hold`). PRs #8 and #16 have had no activity since 2026-10-15.
  No HUMAN_QUEUE item is marked DONE and D-7 is still "no", so no M1 task was started.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"; fixes the P0 online desync), H-04
  (`human-approved` on #8), or D-7 → yes to let builders work the ready M1/QA client-ui tasks.

## 2026-10-18c — builder run (producer)
- **Main:** 7853c89 (run log 2026-10-18b). Fast gates re-run here: determinism 6 pass (45 s), rules pass (1 s), spawns pass (<1 s).
- **Backlog:** unchanged. M0 is still the earliest open milestone: M0-06 `blocked` (H-04, PR #8 on `hold`), M0-09
  depends on M0-06, QA-1 fix sits on PR #16 (H-05, `hold`). PRs #8 and #16 have had no activity since 2026-10-15.
  No HUMAN_QUEUE item is marked DONE and D-7 is still "no", so no M1 task was started.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"; fixes the P0 online desync), H-04
  (`human-approved` on #8), or D-7 → yes to let builders work the ready M1/QA client-ui tasks.

## 2026-10-18 (night) — nightly QA (qa)
- **Main:** 7a4ecdd (run log 2026-10-18c). No code change since last night's 36997cd (docs and evidence only), so
  results match 2026-10-17 almost exactly. PR #16 (QA-1 Blink desync fix) and PR #8 (M0-06) still on `hold`.
- **Suites (2 cores, two lanes in parallel):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 129 s |
| rules | pass | 1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 732 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 204 s |
| features | pass (90 matches; no specials, power-ups or events missing) | 342 s |
| headless 60 | pass (0 errors, 4 draws, avg 9.5 turns) | 141 s |
| balance 4 | pass (report) | 172 s |
| balance-gate 2 (CI) | pass | 92 s |
| online | pass | 50 s |
| online-browser | pass | 115 s |
| browser (static :8123) | pass, no page errors | 62 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 9 s |
| spawns | pass | <1 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | pass (nimbus, 15 turns, 4 clients digest-identical) | 48 s |
| terrain-embed 5 (not in CI) | pass — 1,906 cleanups, no bot embedded | 199 s |
| net-parity 3 (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 34 s |
| turn-count (not in CI) | **FAIL** — 20/20 elimination wins and (new check) 19/19 turn-cap wins off by one (QA-8) | 21 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (known QA-12) | 4 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 209 s |
| qa-playthrough (set 1) | 5/5 reached results, 0 page errors | 340 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`node test/qa-playthrough.mjs docs/alpha/qa/2026-10-18`, set 1): Volt v Magmaw on Ember Pit at
  390x844, Bulwark v Phantom+Skyla on Frozen Keel at 1280x720, Ricochet v Gravitas on Canopy Ruins at 390x844, Warden
  in a 6p teams game on Temple Crossing at 1280x720, Skyla in a 4p FFA on Neon Alley at 390x844. All five reached
  results, no page errors. Repeats: QA-3 (AI Magmaw on Ember Pit died T4 with 0 taken; teammates Juno/Magmaw and
  Mira/Phantom both died T1 with 0 taken on Temple Crossing), QA-4 (results table clipped at 390, 3/3 phone matches),
  QA-5 (turn label wraps at 390, every turn), QA-6 (Ember Pit T1 phone: no enemy on screen), QA-7 (roster over the
  right ice ledge on Frozen Keel), QA-8 (Frozen Keel ended "21 turns · turn cap" with a 20-turn cap), QA-13
  ("You (you)"), QA-15 (Canopy Ruins portrait playback ~60% empty sky). Evidence: `docs/alpha/qa/2026-10-18/`.
- **Filed:** QA-18 (P3, M1, client-ui): floating combat text and the struck bot clipped at the viewport edge during
  playback ("Frie…" for a `Friendly` label on Temple Crossing). **Test added:** turn-cap half of the QA-8 invariant in
  `test/turn-count.mjs` (additions only); QA-8 Log updated.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main and no new crash or desync was found.

## 2026-10-19 — builder run (producer)
- **Main:** 2099486 (nightly QA 2026-10-18). Fast gates re-run here: determinism 6 pass (37 s), rules pass, spawns pass.
- **Backlog:** unchanged. M0 is still the earliest open milestone: M0-06 `blocked` (H-04, PR #8 on `hold`), M0-09
  depends on M0-06, QA-1 fix sits on PR #16 (H-05, `hold`). PRs #8 and #16 have had no activity since 2026-10-15.
  No HUMAN_QUEUE item is marked DONE and D-7 is still "no", so no M1 task was started.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"; fixes the P0 online desync), H-04
  (`human-approved` on #8), or D-7 → yes to let builders work the ready M1/QA client-ui tasks.

## 2026-10-19b — builder run (producer)
- **Main:** 93e319a (run log 2026-10-19). Fast gates re-run here: determinism 6 pass (53 s), rules pass, spawns pass.
- **Backlog:** unchanged. M0 is still the earliest open milestone: M0-06 `blocked` (H-04, PR #8 on `hold`), M0-09
  depends on M0-06, QA-1 fix sits on PR #16 (H-05, `hold`). PRs #8 and #16 still have no activity since 2026-10-15.
  No HUMAN_QUEUE item is marked DONE and D-7 is still "no", so no M1 task was started.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"; fixes the P0 online desync), H-04
  (`human-approved` on #8), or D-7 → yes to let builders work the ready M1/QA client-ui tasks.

## 2026-10-19c — builder run (producer)
- **Main:** 9e02cdb (run log 2026-10-19b). Fast gates re-run here: determinism 6 pass (42 s), rules pass, spawns pass.
- **Backlog:** unchanged. M0 is still the earliest open milestone: M0-06 `blocked` (H-04, PR #8 on `hold`), M0-09
  depends on M0-06, QA-1 fix sits on PR #16 (H-05, `hold`). PRs #8 and #16 still have no activity since 2026-10-15.
  No HUMAN_QUEUE item is marked DONE and D-7 is still "no", so no M1 task was started.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"; fixes the P0 online desync), H-04
  (`human-approved` on #8), or D-7 → yes to let builders work the ready M1/QA client-ui tasks.

## 2026-10-19 (night) — nightly QA (qa)
- **Main:** deaafb4 (run log 2026-10-19c). No code change since last night's 7a4ecdd (run logs only), so suite
  results match 2026-10-18. PR #16 (QA-1 Blink desync fix) and PR #8 (M0-06) still on `hold`.
- **Suites (2 cores, two lanes in parallel, so wall times run above a solo run):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 196 s |
| rules | pass | 1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1217 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 301 s |
| features | pass (no specials, power-ups or events missing) | 549 s |
| headless 60 | pass (0 errors, 4 draws, avg 9.5 turns) | 225 s |
| balance 4 | pass (report) | 278 s |
| balance-gate 2 (CI) | pass | 137 s |
| online | pass | 50 s |
| online-browser | pass | 142 s |
| browser (static :8123) | pass, no page errors | 61 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 9 s |
| spawns | pass | <1 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL** — Nimbus, 7 turns; all 4 clients diverge from the server digest from turn 5 (QA-1; passed last night on a luckier AI roster) | 25 s |
| terrain-embed (not in CI) | pass — 30 eight-bot matches, 1,104 cleanups, no bot embedded | 209 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 53 s |
| turn-count (not in CI) | **FAIL** — elimination and 19/19 turn-cap wins off by one (QA-8) | 37 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 3 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 343 s |
| trace (smoke) | pass | 2 s |
| qa-playthrough (set 2) | 5/5 reached results, 0 page errors | 256 s |
| callout-fit (new, not in CI) | **FAIL** — 96/96 special callouts overflow their pill, 64 off-canvas at the edges (QA-19) | 3 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs docs/alpha/qa/2026-10-19`, set 2): Magmaw v Ricochet on
  Magma Works at 1280x720, Phantom v Warden+Volt on Glacier Fortress at 390x844, Gravitas v Skyla on Cloud Steps at
  1280x720, Bulwark in a 4p teams game on Nimbus Reach at 390x844, Volt in a 5p FFA on Skyline Grid at 1280x720. All
  five reached results, no page errors. Repeats: QA-4 (results table clipped at 390, 2/2 phone matches), QA-5 (turn
  label wraps at 390), QA-6 (Glacier Fortress T1 phone: no enemy on screen), QA-8 (Cloud Steps: Skyla died T6, result
  says "7 turns"), QA-9 (FIRE/SKIP nearly invisible on Cloud Steps and Nimbus), QA-10 (Nova's tag over the player's
  HP bar on Magma Works T6), QA-13 ("You (you)"), QA-15 (Nimbus portrait playback ~60% empty sky), QA-18 (Kilo's tag
  cut at the right edge on Nimbus T5). Checked and not a bug: Volt crossing Skyline Grid edge-to-edge in one turn is the
  map's teleporting edges (`teleporters: true`); a headless scan shows 10% of bot-turns there move >20 units, all wraps.
  Evidence: `docs/alpha/qa/2026-10-19/` (JPEG).
- **Filed:** QA-19 (P2, M1, client-ui): special-move callout name text overflows its pill and is cut at the screen
  edge ("STATIC FI…" on Glacier Fortress). **Test added:** `test/callout-fit.mjs` (new file, drives the real
  `drawCallouts`). QA-1 Log updated with tonight's online-8p failure.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, online-8p red tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash was found.

## 2026-10-20 — builder run (producer)
- **Main:** ea2c494 (nightly QA 2026-10-19). Fast gates re-run here: determinism 6 pass (55 s), rules pass, spawns pass.
- **Backlog:** unchanged. M0 is still the earliest open milestone: M0-06 `blocked` (H-04, PR #8 on `hold`), M0-09
  depends on M0-06, QA-1 fix sits on PR #16 (H-05, `hold`). PRs #8 and #16 have had no activity since 2026-10-15.
  No HUMAN_QUEUE item is marked DONE and D-7 is still "no", so no M1 task was started.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"; fixes the P0 online desync), H-04
  (`human-approved` on #8), or D-7 → yes to let builders work the 15 ready M1/QA client-ui tasks.

## 2026-10-20b — builder run (producer)
- **Main:** 84d03ff (run log 2026-10-20). Fast gates re-run here: determinism 6 pass (71 s), rules pass, spawns pass.
- **Backlog:** unchanged. M0 is the earliest open milestone: M0-06 `blocked` (H-04, PR #8 on `hold`), M0-09 depends
  on M0-06, QA-1 fix on PR #16 (H-05, `hold`). Neither PR has had activity since 2026-10-15. No HUMAN_QUEUE item is
  marked DONE and D-7 is still "no", so no M1 task was started.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"; fixes the P0 online desync), H-04
  (`human-approved` on #8), or D-7 → yes to let builders work the 15 ready M1/QA client-ui tasks.

## 2026-10-20c — builder run (producer)
- **Main:** 145c93f (run log 2026-10-20b). Fast gates re-run here: determinism 6 pass (48 s), rules pass, spawns pass.
- **Backlog:** unchanged. M0 is the earliest open milestone: M0-06 `blocked` (H-04, PR #8 on `hold`), M0-09 depends
  on M0-06, QA-1 fix on PR #16 (H-05, `hold`). Neither PR has had activity since 2026-10-15. No HUMAN_QUEUE item is
  marked DONE and D-7 is still "no", so no M1 task was started.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"; fixes the P0 online desync), H-04
  (`human-approved` on #8), or D-7 → yes to let builders work the 15 ready M1/QA client-ui tasks.

## 2026-10-20 (night) — nightly QA (qa)
- **Main:** 8d68a46 (run log 2026-10-20c). No code change since the last nightly's ea2c494 (run logs only), so suite
  results match 2026-10-19. PR #16 (QA-1 Blink desync fix) and PR #8 (M0-06) still on `hold`, no activity since 10-15.
- **Suites (2 cores, two lanes in parallel, so wall times run above a solo run):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 172 s |
| rules | pass | 1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 961 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 263 s |
| features | pass (no specials, power-ups or events missing) | 449 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 212 s |
| balance 4 | pass (report) | 221 s |
| balance-gate 2 (CI) | pass | 108 s |
| online | pass | 50 s |
| online-browser | pass | 100 s |
| browser (static :8123) | pass, no page errors | 59 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 10 s |
| spawns | pass | <1 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | pass — Nimbus, 7 turns, all 4 clients digest-identical (roster-dependent; failed last night, QA-1 still open) | 24 s |
| terrain-embed (not in CI) | pass — 30 eight-bot matches, 1,104 cleanups, no bot embedded | 160 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 44 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 31 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 3 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 2 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 267 s |
| trace (smoke) | pass | 1 s |
| qa-playthrough (set 1) | 5/5 reached results, 0 page errors | 292 s |
| fx-occlusion (new, not in CI) | **FAIL** — toxic cloud hides 86% of a bot at 0.3 s, 75% at 0.6 s (QA-20); 6 other effects ok | 5 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`node test/qa-playthrough.mjs docs/alpha/qa/2026-10-20`, set 1): Volt v Magmaw on Ember Pit at
  390x844, Bulwark v Phantom+Skyla on Frozen Keel at 1280x720, Ricochet v Gravitas on Canopy Ruins at 390x844, Warden in
  a 6p teams game on Temple Crossing at 1280x720, Skyla in a 4p FFA on Neon Alley at 390x844. All five reached results,
  no page errors. Repeats: QA-4 (results table clipped at 390, 3/3 phone matches), QA-5 (turn label wraps at 390, every
  phone turn), QA-7 (roster panel covers the health power-up at Frozen Keel's top-right, T6), QA-13 ("You (you)"),
  QA-14 (hazard label low contrast on Temple Crossing), QA-15 (Ember Pit and Canopy Ruins portrait cleanup: map in the
  bottom ~35%, rest empty sky). Checked and not a bug: the tall 3-segment blue bar beside Nova on Frozen Keel T5 is
  Bulwark's Bastion Wall (the script cast it). Noted, no task: grey square debris particles hang in the air and over
  the water on Frozen Keel T6 — procedural stand-ins until the VFX sheets arrive (art queue).
  Evidence: `docs/alpha/qa/2026-10-20/` (JPEG).
- **Filed:** QA-20 (P2, M1, client-ui): Toxic Bomb's procedural cloud draws opaque lime squares over the bot inside it,
  hiding the bot, its name tag and HP chip for ~1 s (Temple Crossing T2). **Test added:** `test/fx-occlusion.mjs` (new
  file, drives the real `handleEvent`/`emit`).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash was found.

## 2026-10-21 — builder run (producer)
- **Main:** dc404bd (nightly QA 2026-10-20). Fast gates re-run here: determinism 6 pass (40 s), rules pass, spawns pass.
- **Backlog:** unchanged. M0 is still the earliest open milestone: M0-06 `blocked` (H-04, PR #8 on `hold`), M0-09
  depends on M0-06, QA-1 fix on PR #16 (H-05, `hold`). Neither PR has had activity since 2026-10-15. No HUMAN_QUEUE
  item is marked DONE and D-7 is still "no", so no M1 task was started (QA-20 is now a 16th ready M1/QA task).
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"; fixes the P0 online desync), H-04
  (`human-approved` on #8), or D-7 → yes to let builders work the ready M1/QA client-ui tasks.

## 2026-10-21b — builder run (producer)
- **Main:** fb42abb (run log 2026-10-21). Fast gates re-run here: determinism 6 pass (40 s), rules pass, spawns pass.
- **Backlog:** unchanged. M0 is still the earliest open milestone: M0-06 `blocked` (H-04, PR #8 on `hold`), M0-09
  depends on M0-06, QA-1 fix on PR #16 (H-05, `hold`). Neither PR has had activity since 2026-10-15. No HUMAN_QUEUE
  item is marked DONE and D-7 is still "no", so no M1 task was started.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"; fixes the P0 online desync), H-04
  (`human-approved` on #8), or D-7 → yes to let builders work the ready M1/QA client-ui tasks.

## 2026-10-21c — builder run (producer)
- **Main:** 6baa9eb (run log 2026-10-21b). Fast gates re-run here: determinism 6 pass (42 s), rules pass, spawns pass.
- **Backlog:** unchanged. M0 is still the earliest open milestone: M0-06 `blocked` (H-04, PR #8 on `hold`), M0-09
  depends on M0-06, QA-1 fix on PR #16 (H-05, `hold`). Neither PR has had activity since 2026-10-15. HUMAN_QUEUE
  unchanged since 2026-10-17: no item marked DONE and D-7 is still "no", so no M1 task was started.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"; fixes the P0 online desync), H-04
  (`human-approved` on #8), or D-7 → yes to let builders work the ready M1/QA client-ui tasks.

## 2026-10-21 (night) — nightly QA (qa)
- **Main:** b4b1cd2 (run log 2026-10-21c). No code change since the last nightly's dc404bd (run logs only), so every
  seeded suite matches 2026-10-20. PR #16 (QA-1 Blink desync fix) and PR #8 (M0-06) still on `hold`.
- **Suites (2 cores, one lane, sequential):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 136 s |
| rules | pass | <1 s |
| spawns | pass | <1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 881 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 214 s |
| features | pass (no specials, power-ups or events missing) | 396 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death, avg 9.5 turns) | 178 s |
| balance 4 | pass (report) | 188 s |
| balance-gate 2 (CI) | pass | 95 s |
| online | pass | 50 s |
| online-browser | pass | 94 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 9 s |
| browser (static :8123) | pass, no page errors | 44 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass — Nimbus, 10 turns, all 4 clients digest-identical | 33 s |
| terrain-embed (not in CI) | pass — 30 eight-bot matches, 1,104 cleanups, no bot embedded | 149 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 36 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 30 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 2 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 1 s |
| fx-occlusion (not in CI) | **FAIL** — toxic cloud hides the bot (QA-20) | 1 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 235 s |
| label-tag-overlap (new, not in CI) | **FAIL** — 10/10 bot labels cover the bot's own name/HP chip (QA-21, QA-16) | 2 s |
| qa-playthrough (set 2) | 5/5 reached results, 0 page errors | 193 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs docs/alpha/qa/2026-10-21`, set 2): Magmaw v Ricochet on
  Magma Works at 1280x720, Phantom v Warden+Volt on Glacier Fortress at 390x844, Gravitas v Skyla on Cloud Steps at
  1280x720, Bulwark in a 4p teams game on Nimbus Reach at 390x844, Volt in a 5p FFA on Skyline Grid at 1280x720. All
  five reached results, no page errors. Repeats: QA-4 (results table clipped at 390, both phone matches), QA-5 (turn
  label wraps at 390, every phone turn), QA-7 (roster panel covers the top-right of Cloud Steps), QA-9 (SKIP/FIRE
  washed out on Cloud Steps and Nimbus), QA-13 ("You (you)"), QA-3 (Volt on Glacier Fortress and Gravitas on Skyline
  Grid die with 0 damage dealt and 0 taken). Evidence: `docs/alpha/qa/2026-10-21/` (JPEG).
- **Filed:** QA-21 (P3, M1, client-ui): pickup/contact/effect labels spawn on the bot's own name tag, so the name
  reads "Frost" (Magma Works T2 and Skyline Grid T2). **Test added:** `test/label-tag-overlap.mjs` (new file, drives
  the real `handleEvent`; also covers QA-16, log line added there).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash was found.

## 2026-10-22 — builder run (producer)
- **Main:** 6e00e01 (nightly QA 2026-10-21). Fast gates re-run here: determinism 6 pass (40 s), rules pass, spawns pass.
- **Backlog:** unchanged. M0 is still the earliest open milestone: M0-06 `blocked` (H-04, PR #8 on `hold`), M0-09
  depends on M0-06, QA-1 fix on PR #16 (H-05, `hold`). Neither PR has had activity since 2026-10-15. HUMAN_QUEUE
  unchanged: no item marked DONE and D-7 is still "no", so no M1 task was started.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"; fixes the P0 online desync), H-04
  (`human-approved` on #8), or D-7 → yes to let builders work the ready M1/QA client-ui tasks.

## 2026-10-22b — builder run (producer)
- **Main:** 0383b1d (run log 2026-10-22). Fast gates re-run here: determinism 6 pass (44 s), rules pass, spawns pass.
- **Backlog:** unchanged. M0 is still the earliest open milestone: M0-06 `blocked` (H-04, PR #8 on `hold`), M0-09
  depends on M0-06, QA-1 fix on PR #16 (H-05, `hold`). Neither PR has had activity since 2026-10-15. HUMAN_QUEUE
  unchanged: no item marked DONE and D-7 is still "no", so no M1 task was started.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"; fixes the P0 online desync), H-04
  (`human-approved` on #8), or D-7 → yes to let builders work the ready M1/QA client-ui tasks.

## 2026-10-22c — builder run (producer)
- **Main:** 0be8363 (run log 2026-10-22b). Fast gates re-run here: determinism 6 pass (38 s), rules pass, spawns pass.
- **Backlog:** unchanged. M0 is still the earliest open milestone: M0-06 `blocked` (H-04, PR #8 on `hold`), M0-09
  depends on M0-06, QA-1 fix on PR #16 (H-05, `hold`). #8 last updated 2026-10-14, #16 2026-10-15. HUMAN_QUEUE
  unchanged: no item marked DONE and D-7 is still "no", so no M1 task was started.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"; fixes the P0 online desync), H-04
  (`human-approved` on #8), or D-7 → yes to let builders work the ready M1/QA client-ui tasks.

## 2026-10-22 (night) — nightly QA (qa)
- **Main:** 1a83620 (run log 2026-10-22c). No code change since the last nightly's 6e00e01 (run logs only), so every
  seeded suite matches 2026-10-21. PR #16 (QA-1 Blink desync fix) and PR #8 (M0-06) still on `hold`.
- **Suites (2 cores, one lane, sequential):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 124 s |
| rules | pass | <1 s |
| spawns | pass | <1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 729 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 202 s |
| features | pass (no specials, power-ups or events missing) | 343 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death, avg 9.5 turns) | 144 s |
| balance 4 | pass (report) | 172 s |
| balance-gate 2 (CI) | pass | 84 s |
| online | pass | 49 s |
| online-browser | pass | 80 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 7 s |
| browser (static :8123) | pass, no page errors | 49 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass — Nimbus, 30 turns, all 4 clients digest-identical | 88 s |
| terrain-embed (not in CI) | pass — 30 eight-bot matches, 1,104 cleanups, no bot embedded | 128 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 34 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 23 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 2 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 1 s |
| fx-occlusion (not in CI) | **FAIL** — toxic cloud hides the bot (QA-20) | 1 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 bot labels cover the bot's own name/HP chip (QA-21, QA-16) | 2 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 213 s |
| nameplate-edge (new, not in CI) | **FAIL** — 29 pad nameplates clipped at 390x844, 0 at 1280x720 (QA-22) | 2 s |
| qa-playthrough (set 1) | 5/5 reached results, 0 page errors | 326 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`node test/qa-playthrough.mjs docs/alpha/qa/2026-10-22`, set 1): Volt v Magmaw on Ember Pit
  at 390x844, Bulwark v Phantom+Skyla on Frozen Keel at 1280x720 (turn-cap win), Ricochet v Gravitas on Canopy Ruins
  at 390x844 (turn cap), Warden in a 6p teams game on Temple Crossing at 1280x720, Skyla in a 4p FFA on Neon Alley
  at 390x844. All five reached results, no page errors. Repeats: QA-4 (results table clipped at 390, Neon Alley),
  QA-5 (turn label wraps at 390, every phone turn), QA-8 (results say 21 turns for a 20-turn cap), QA-13
  ("You (you)"), QA-14 (Air Strike label low-contrast on Ember Pit and Canopy Ruins), QA-15 (portrait playback
  frames the whole map), QA-21 ("Amp" label on Mira's tag, Temple Crossing T2), QA-3 (Temple Crossing ended in a
  SHARED WIN — the spec'd simultaneous wipe — after four bots on both teams died on T5, two of them having taken
  0–15 damage, i.e. falls; Juno/Magmaw fell on T1 with 0 dealt/taken, Kilo/Skyla on T1 in a re-run). A re-run of
  Temple Crossing with an `eliminated`-event hook ended differently (the match seed is `Date.now()`), so the wipe
  is not reproducible from the script; logged as QA-3 evidence, no new task. Evidence: `docs/alpha/qa/2026-10-22/`
  (JPEG).
- **Filed:** QA-22 (P3, M1, client-ui): the portrait plan camera cuts nameplates at the screen edge, your own HP chip
  included (Canopy Ruins T5 "120" cut at x=0; Ember Pit T5 "No…"). **Test added:** `test/nameplate-edge.mjs` (new
  file; real `fitForPlan`/`toScreen` plus `drawBots`' nameplate formulas over every map's pads).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash was found.

## 2026-10-23 — builder run (producer)
- **Main:** 9068421 (nightly QA 2026-10-22). Fast gates re-run here: determinism 6 pass (29 s), rules pass, spawns pass.
- **Backlog:** unchanged. M0 is still the earliest open milestone: M0-06 `blocked` (H-04, PR #8 on `hold`), M0-09
  depends on M0-06, QA-1 fix on PR #16 (H-05, `hold`). #8 last updated 2026-10-14, #16 2026-10-15. HUMAN_QUEUE
  unchanged: no item marked DONE and D-7 is still "no", so no M1 task was started (QA-22 joins the ready M1 queue).
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"; fixes the P0 online desync), H-04
  (`human-approved` on #8), or D-7 → yes to let builders work the ready M1/QA client-ui tasks.

## 2026-10-23b — builder run (producer)
- **Main:** 67ed557 (run log 2026-10-23). Fast gates re-run here: determinism 6 pass (29 s), rules pass, spawns pass.
- **Backlog:** unchanged. M0 still the earliest open milestone: M0-06 `blocked` (H-04, PR #8 on `hold`, last
  updated 2026-10-14), M0-09 depends on M0-06, QA-1 fix on PR #16 (H-05, `hold`, last updated 2026-10-15).
  HUMAN_QUEUE unchanged: no item marked DONE, D-7 still "no", so no M1 task was started.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-10-23c — builder run (producer)
- **Main:** bb246b1 (run log 2026-10-23b). Fast gates re-run here: determinism 6 pass (29 s), rules pass, spawns pass.
- **Backlog:** unchanged. M0 still the earliest open milestone: M0-06 `blocked` (H-04, PR #8 on `hold`, last
  updated 2026-10-14), M0-09 depends on M0-06, QA-1 fix on PR #16 (H-05, `hold`, last updated 2026-10-15).
  HUMAN_QUEUE unchanged: no item marked DONE, D-7 still "no", so no M1 task was started.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-10-23 (night) — nightly QA (qa)
- **Main:** 35e681b (run log 2026-10-23c). No code change since the last nightly's 1a83620 (run logs only), so every
  seeded suite matches 2026-10-22. PR #16 (QA-1 fix) and PR #8 (M0-06) still on `hold`. Chromium 1243.
- **Suites (2 cores, one lane, sequential):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 98 s |
| rules | pass | 1 s |
| spawns | pass | <1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 590 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 158 s |
| features | pass (no specials, power-ups or events missing) | 270 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 113 s |
| balance 4 | pass (report) | 136 s |
| balance-gate 2 (CI) | pass | 67 s |
| online | pass | 49 s |
| online-browser | pass | 62 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 7 s |
| browser (static :8123) | pass, no page errors | 46 s |
| mapid | pass | <1 s |
| online-8p (not in CI) | **FAIL** — Nimbus, 16 turns, all 4 clients diverge from the server digest at T7 (QA-1; passed last night, random AI roster) | 49 s |
| terrain-embed (not in CI) | pass — 30 eight-bot matches, 1,104 cleanups, no bot embedded | 105 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 26 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 17 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 2 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 2 s |
| fx-occlusion (not in CI) | **FAIL** — toxic cloud hides the bot (QA-20) | 1 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 1 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped at 390x844 (QA-22) | 1 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 169 s |
| qa-playthrough (set 2) | 5/5 reached results, 0 page errors | 185 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs docs/alpha/qa/2026-10-23`): Magmaw v Ricochet on
  Magma Works at 1280x720, Phantom v Warden+Volt on Glacier Fortress at 390x844, Gravitas v Skyla on Cloud Steps at
  1280x720, Bulwark in a 4p teams game on Nimbus Reach at 390x844, Volt in a 5p FFA on Skyline Grid at 1280x720.
  All five reached results, no page errors. Repeats: QA-4 (results table clipped at 390, Glacier Fortress and
  Nimbus), QA-5 (turn label wraps on every phone turn), QA-9 (SKIP / disabled FIRE unreadable on Cloud Steps and
  Nimbus), QA-13 ("You (you)"), QA-15 (portrait playback frames the whole map, Glacier Fortress T5), QA-16 ("-25"
  over your own HP chip, Skyline Grid T6 and Cloud Steps T6), QA-19 ("STATIC FIELD" pill over Volt at the right edge,
  Glacier Fortress T5), QA-21 ("Toxin" on your tag, Magma Works T2), QA-12 (ragged map rows in the phone lobby),
  QA-3 (Skyline Grid: Juno/Warden died with 0 damage taken, i.e. a fall). Evidence: `docs/alpha/qa/2026-10-23/` (JPEG).
- **Filed:** QA-23 (P3, M1, client-ui): the results table has no solid backing, so on sky maps the animated birds and
  islands scroll through the stat rows (`m4-nimbus-390x844-result.jpg`). QA-1 log updated with tonight's online-8p failure.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, online-8p failed tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash was found.

## 2026-10-24 — builder run (producer)
- **Main:** ec11524 (nightly QA 2026-10-23). Every CLAUDE.md gate re-run here, all pass: determinism 6 (40 s),
  rules (1 s), spawns (<1 s), headless 20 (48 s), features (371 s), bughunt 2 (75 s), balance-gate 2 (91 s),
  online (49 s), online-browser (91 s), online-maps (3 s), online-settings-layout (8 s), browser :8123 (48 s).
  Chromium is now at `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` (the `chrome-linux/` path in CLAUDE.md
  no longer exists; use `require('playwright').chromium.executablePath()`).
- **Backlog:** unchanged. M0 still the earliest open milestone: M0-06 `blocked` (H-04, PR #8 on `hold`, last
  updated 2026-10-14), M0-09 depends on M0-06, QA-1 fix on PR #16 (H-05, `hold`, last updated 2026-10-15).
  HUMAN_QUEUE unchanged: no item marked DONE, D-7 still "no", so no M1 task was started.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-10-24b — builder run (producer)
- **Main:** 7663176 (run log only; code identical to ec11524, where every gate passed earlier today).
  Re-ran here: determinism 6 (61 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0-06 `blocked` (H-04, PR #8 `hold`), M0-09 depends on M0-06, QA-1 fix on PR #16
  (H-05, `hold`). Neither PR touched since 2026-10-14/15. HUMAN_QUEUE: no item marked DONE, D-7 still "no".
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (merge #16 or remove `hold` + "Update branch"), H-04 (`human-approved` on #8),
  or set D-7 → yes so builders can start M1/QA client-ui tasks in parallel.

## 2026-10-24c — builder run (producer)
- **Main:** 81313cd (run log only; code identical to ec11524, where every gate passed earlier today).
  Re-ran here: determinism 6 (66 s), rules (1 s), spawns (<1 s) — all pass.
- **Backlog:** unchanged. M0-06 `blocked` (H-04, PR #8 `hold`), M0-09 depends on M0-06, QA-1 fix on PR #16
  (H-05, `hold`). Neither PR touched since 2026-10-14/15. HUMAN_QUEUE: no item marked DONE, D-7 still "no".
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (merge #16 or remove `hold` + "Update branch"), H-04 (`human-approved` on #8),
  or set D-7 → yes so builders can start M1/QA client-ui tasks in parallel.

## 2026-10-24 (night) — nightly QA (qa)
- **Main:** 068a8b9 (run log 2026-10-24c). No code change since the last nightly's 35e681b (run logs only), so every
  seeded suite matches 2026-10-23. PR #16 (QA-1 fix) and PR #8 (M0-06) still on `hold`. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`). This container is ~1.5x slower than last night's.
- **Suites (2 cores, one lane, sequential):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 134 s |
| rules | pass | 1 s |
| spawns | pass | <1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 909 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 253 s |
| features | pass (no specials, power-ups or events missing) | 419 s |
| headless 60 | pass (0 errors) | 168 s |
| balance 4 | pass (report) | 202 s |
| balance-gate 2 (CI) | pass | 93 s |
| online | pass | 50 s |
| online-browser | pass | 106 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 9 s |
| browser (static :8123) | pass, no page errors | 51 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL** — Nimbus, 9 turns, all 4 clients diverge from the server digest at T4 (QA-1) | 41 s |
| terrain-embed (not in CI) | pass — no bot embedded | 152 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 36 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 26 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 3 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 2 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 1 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 2 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped at 390x844 (QA-22) | 1 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 227 s |
| qa-playthrough (set 1) | 5/5 reached results, 0 page errors | 255 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`node test/qa-playthrough.mjs docs/alpha/qa/2026-10-24`, set 1): Volt v Magmaw on Ember Pit at
  390x844, Bulwark v Phantom+Skyla on Frozen Keel at 1280x720, Ricochet v Gravitas on Canopy Ruins at 390x844, Warden
  in a 6p teams game on Temple Crossing at 1280x720, Skyla in a 4p FFA on Neon Alley at 390x844. All five reached
  results, no page errors. Repeats only: QA-4 (results table cut at 390 on all three phone runs), QA-5 (turn label
  wraps on every phone turn), QA-8 (Ember Pit "9 turns", player died T8 of 8 played), QA-13 ("You (you)"), QA-15
  (portrait playback frames bots ~18px tall, Neon Alley T6), QA-16 ("-10" over your tag, Frozen Keel T6), QA-17
  ("You KO", Temple Crossing T2), QA-18 (Temple Crossing T2: a bot at x<0 with its nameplate cut at 1280x720),
  QA-10/QA-21 (Ember Pit T6: Nova stands on you, its body and "TOXIN!" hide your nameplate), QA-23 (graveyard
  skull shows through the results rows, Temple Crossing), QA-3 (Temple Crossing: Nova/Volt died T4 with 0 damage
  taken, i.e. a fall). Evidence: `docs/alpha/qa/2026-10-24/` (JPEG).
- **Filed:** nothing new; QA-1 log updated with tonight's online-8p failure.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, online-8p failed), unchanged; waiting on Ganesh's
  call on PR #16 (H-05). No CI gate is red on main and no new crash was found.

## 2026-10-25 — builder run (producer)
- **Main:** 78a9329 (nightly QA log only; code identical to ec11524). Re-ran here: determinism 6 (36 s), rules (1 s),
  spawns (<1 s) — all pass.
- **Backlog:** unchanged. M0-06 `blocked` (H-04, PR #8 `hold`), M0-09 depends on M0-06, QA-1 fix on PR #16
  (H-05, `hold`). Neither PR touched since 2026-10-14/15. HUMAN_QUEUE: no item marked DONE, D-7 still "no".
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (merge #16 or remove `hold` + "Update branch"), H-04 (`human-approved` on #8),
  or set D-7 → yes so builders can start M1/QA client-ui tasks in parallel.

## 2026-10-25b — builder run (producer)
- **Main:** 1a5468f (run log only; code identical to ec11524). Re-ran here: determinism 6 (44 s), rules (1 s),
  spawns (<1 s) — all pass.
- **Backlog:** unchanged. M0-06 `blocked` (H-04, PR #8 `hold`), M0-09 depends on M0-06, QA-1 fix on PR #16
  (H-05, `hold`). Neither PR touched since 2026-10-14/15. HUMAN_QUEUE: no item marked DONE, D-7 still "no".
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (merge #16 or remove `hold` + "Update branch"), H-04 (`human-approved` on #8),
  or set D-7 → yes so builders can start M1/QA client-ui tasks in parallel.

## 2026-10-25c — builder run (producer)
- **Main:** cf9d1cb (run log only; code identical to ec11524). Re-ran here: determinism 6 (27 s), rules (<1 s),
  spawns (<1 s) — all pass.
- **Backlog:** unchanged. M0-06 `blocked` (H-04, PR #8 `hold`), M0-09 depends on M0-06, QA-1 fix on PR #16
  (H-05, `hold`). Neither PR touched since 2026-10-14/15. HUMAN_QUEUE: no item marked DONE, D-7 still "no".
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (merge #16 or remove `hold` + "Update branch"), H-04 (`human-approved` on #8),
  or set D-7 → yes so builders can start M1/QA client-ui tasks in parallel.

## 2026-10-25 (night) — nightly QA (qa)
- **Main:** 08b537b (run log 2026-10-25c). No code change since ec11524 (run logs only), so every seeded suite matches
  2026-10-24. PR #16 (QA-1 fix) and PR #8 (M0-06) still on `hold`. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`). Container ~1.3x slower than last night's.
- **Suites (2 cores, one lane, sequential):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 200 s |
| rules | pass | 1 s |
| spawns | pass | <1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1201 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 321 s |
| features | pass (no specials, power-ups or events missing) | 568 s |
| headless 60 | pass (0 errors, 4 draws) | 228 s |
| balance 4 | pass (report) | 292 s |
| balance-gate 2 (CI) | pass | 145 s |
| online | pass | 49 s |
| online-browser | pass | 39 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 9 s |
| browser (static :8123) | pass, no page errors | 54 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL** — Nimbus, 30 turns, all 4 clients diverge from the server digest at T4 (QA-1) | 244 s |
| terrain-embed (not in CI) | pass — no bot embedded (1104 cleanups) | 209 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 51 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 36 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 3 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 2 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 2 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 1 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped at 390x844 (QA-22) | 2 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 352 s |
| qa-playthrough (set 2) | 5/5 reached results, 0 page errors | 284 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs docs/alpha/qa/2026-10-25`, set 2): Magmaw v Ricochet on
  Magma Works at 1280x720, Phantom v Warden+Volt on Glacier Fortress at 390x844, Gravitas v Skyla on Cloud Steps at
  1280x720, Bulwark in a 4p teams game on Nimbus Reach at 390x844, Volt in a 5p FFA on Skyline Grid at 1280x720. All
  five reached results, no page errors. New: QA-24 (Skyline Grid: you died T9, Nova and Mira double-KO on T11, and
  your results headline reads "SHARED WIN" in red). Repeats: QA-4 (results table cut at 390, Glacier Fortress and
  Nimbus), QA-5 (turn label wraps on every phone turn), QA-6 (Glacier Fortress T1 plan shows only you), QA-8 (Magma
  Works "8 turns" with 7 played; Skyline Grid "12 turns", last KO T11), QA-9 (SKIP near-invisible on Nimbus and Cloud
  Steps), QA-13 ("You (you)"), QA-15 (Nimbus portrait playback, bots ~18px tall), QA-19 ("CHAIN ARC" cut at the right
  edge, Glacier Fortress T5), QA-21 ("Shockwire" over your nameplate, Skyline Grid T6), QA-22 (Nimbus T2/T6: your and
  Juno's nameplates cut at the screen edge), QA-23 (Nimbus results: birds through the table), QA-3 (Glacier Fortress:
  Phantom died T1 with 30 damage taken). Evidence: `docs/alpha/qa/2026-10-25/` (JPEG).
- **Filed:** QA-24 (P3, client-ui). QA-1 log updated with tonight's online-8p failure.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, online-8p failed), unchanged; waiting on Ganesh's
  call on PR #16 (H-05). No CI gate is red on main and no new crash was found.

## 2026-10-26 — builder run (producer)
- **Main:** 15a9edc (nightly QA docs only since 08b537b; code identical to ec11524). Re-ran here: determinism 6,
  rules, spawns — all pass (59 s total). Nightly QA 2026-10-25 had every CI gate green.
- **Backlog:** unchanged. M0-06 `blocked` (H-04, PR #8 `hold`), M0-09 depends on M0-06, QA-1 fix on PR #16
  (H-05, `hold`). Neither PR touched since 2026-10-14/15. HUMAN_QUEUE: no item marked DONE, D-7 still "no".
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (merge #16 or remove `hold` + "Update branch"), H-04 (`human-approved` on #8),
  or set D-7 → yes so builders can start M1/QA client-ui tasks in parallel.

## 2026-10-26b — builder run (producer)
- **Main:** 388671f (run-log only since 15a9edc; code identical to ec11524). Re-ran here: determinism 6, rules,
  spawns — all pass.
- **Backlog:** unchanged. M0-06 `blocked` (H-04, PR #8 `hold`, no `human-approved`), M0-09 depends on M0-06,
  QA-1 fix on PR #16 (H-05, `hold`). Neither PR touched since 2026-10-14/15. HUMAN_QUEUE: no item DONE, D-7 "no".
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (merge #16 or remove `hold`), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-10-26c — builder run (producer)
- **Main:** 48f0bb0 (run-log only since 15a9edc; code identical to ec11524). Re-ran here: determinism 6, rules,
  spawns — all pass (39 s).
- **Backlog:** unchanged. M0-06 `blocked` (H-04, PR #8 `hold`, no `human-approved`), M0-09 depends on M0-06,
  QA-1 fix on PR #16 (H-05, `hold`). Neither PR touched since 2026-10-14/15. HUMAN_QUEUE: no item DONE, D-7 "no".
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (merge #16 or remove `hold` + "Update branch"), H-04 (`human-approved` on #8),
  or D-7 → yes.

## 2026-10-26 (night) — nightly QA (qa)
- **Main:** edeeb0f (run log 2026-10-26c). No code change since ec11524 (docs only), so every seeded suite matches
  2026-10-25. PR #16 (QA-1 fix) and PR #8 (M0-06) still on `hold`. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`). Container ~2x faster than last night's.
- **Suites (2 cores, one lane, sequential):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 101 s |
| rules | pass | <1 s |
| spawns | pass | <1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 607 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 166 s |
| features | pass (no specials, power-ups or events missing) | 283 s |
| headless 60 | pass (0 errors, 4 draws, avg 9.5 turns) | 124 s |
| balance 4 | pass (report) | 146 s |
| balance-gate 2 (CI) | pass | 71 s |
| online | pass | 49 s |
| online-browser | pass | 82 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 8 s |
| browser (static :8123) | pass, no page errors | 47 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL** — Nimbus, 12 turns, all 4 clients diverge from the server digest at T4 (QA-1) | 96 s |
| terrain-embed (not in CI) | pass — no bot embedded (1104 cleanups) | 111 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 29 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 19 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 2 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 1 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 1 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 2 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped at 390x844 (QA-22) | 1 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 179 s |
| qa-playthrough (set 1) | 5/5 reached results, 0 page errors | 313 s |
| qa-playthrough (new set 3) | 5/5 reached results, 0 page errors | 340 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs.** Set 1 (`node test/qa-playthrough.mjs docs/alpha/qa/2026-10-26`): Volt v Magmaw on Ember Pit
  390x844, Bulwark v Phantom+Skyla on Frozen Keel 1280x720, Ricochet v Gravitas on Canopy Ruins 390x844, Warden in a
  6p teams game on Temple Crossing 1280x720, Skyla in a 4p FFA on Neon Alley 390x844. Because the code has not changed
  since ec11524, I added **set 3** to `test/qa-playthrough.mjs` (additions only, `QA_SET=3`) with pairings neither set
  covers: Skyla v Phantom on Canopy Ruins 1280x720, Gravitas v Volt+Warden on Skyline Grid 390x844, Ricochet in a 4p
  teams game on Glacier Fortress 1280x720, Magmaw v Bulwark on Cloud Steps 390x844, Phantom in a 6p FFA on Magma Works
  1280x720. All ten reached results with no page errors. New: **QA-25** (explosion smoke drawn as hard grey squares
  floating in the air; Magma Works T5, Frozen Keel T6). Repeats: QA-3 (Skyla died T2 untouched on Frozen Keel; Skyla T1 and Magmaw
  T4 on Temple Crossing; Volt T7 on Skyline Grid; Ricochet T2 on Magma Works), QA-4 (results table cut on all five
  phone matches), QA-5 (turn label wraps every phone turn), QA-6 (T1 plan shows only you: Canopy Ruins, Skyline Grid,
  Cloud Steps), QA-7 (Glacier Fortress T7: Skyla's Updraft callout and nameplate under the roster and sound button),
  QA-8 (Frozen Keel "21 turns · turn cap" with cap 20), QA-9 (FIRE/SKIP near-invisible on Cloud Steps), QA-10 (Nova
  over Kilo on Magma Works T2), QA-13 ("You (you)"), QA-15 (phone bots ~18px), QA-19/QA-21 ("UPDRAFT" past its pill,
  over Ozzy's name), QA-20 (lime toxic squares over You on Canopy Ruins T2 and Temple Crossing T2), QA-22 (Ember Pit T5,
  Neon Alley T1 tags cut at the right edge), QA-23 (pickups/terrain through the results table). Evidence:
  `docs/alpha/qa/2026-10-26/` and `docs/alpha/qa/2026-10-26/set3/` (JPEG).
- **Filed:** QA-25 (P3, client-ui). QA-1 log updated with tonight's online-8p failure.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, online-8p failed), unchanged; waiting on Ganesh's
  call on PR #16 (H-05). No CI gate is red on main and no new crash was found.

## 2026-10-27 — builder run (producer)
- **Main:** 713abde (nightly QA 2026-10-26). Only change since ec11524 under `src/ server/ test/` is the
  qa-playthrough set 3 addition (8 lines). Re-ran here: determinism 6, rules, spawns — all pass (28 s).
- **Backlog:** unchanged. M0-06 `blocked` (H-04, PR #8 `hold`, no `human-approved`), M0-09 depends on M0-06,
  QA-1 fix on PR #16 (H-05, `hold`). Neither PR touched since 2026-10-14/15. HUMAN_QUEUE: no item DONE, D-7 "no".
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (merge #16 or remove `hold` + "Update branch"), H-04 (`human-approved` on #8),
  or D-7 → yes.

## 2026-10-27b — builder run (producer)
- **Main:** addf599 (run log 2026-10-27). No change under `src/ server/ test/` since 713abde. Re-ran here:
  determinism 6, rules, spawns — all pass (30 s).
- **Backlog:** unchanged. M0-06 `blocked` (H-04, PR #8 `hold`, no `human-approved`), M0-09 depends on M0-06,
  QA-1 fix on PR #16 (H-05, `hold`). Neither PR touched since 2026-10-14/15. HUMAN_QUEUE: no item DONE, D-7 "no".
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (merge #16 or remove `hold` + "Update branch"), H-04 (`human-approved` on #8),
  or D-7 → yes.

## 2026-10-27c — builder run (producer)
- **Main:** f4c1ed8 (run log 2026-10-27b). No change under `src/ server/ test/` since 713abde. Re-ran here:
  determinism 6, rules, spawns — all pass (38 s).
- **Backlog:** unchanged. M0-06 `blocked` (H-04, PR #8 `hold`, no `human-approved`), M0-09 depends on M0-06,
  QA-1 fix on PR #16 (H-05, `hold`). Neither PR touched since 2026-10-14/15. HUMAN_QUEUE: no item DONE, D-7 "no".
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (merge #16 or remove `hold` + "Update branch"), H-04 (`human-approved` on #8),
  or D-7 → yes.

## 2026-10-27 (night) — nightly QA (qa)
- **Main:** e8a5813 (run log 2026-10-27c). No code change under `src/ server/` since ec11524 (last test change: the
  qa-playthrough set 3 addition), so every seeded suite matches 2026-10-26. PR #16 (QA-1 fix) and PR #8 (M0-06) still
  on `hold`. Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`). Container ~2x slower than last
  night's (same results, longer walls).
- **Suites (2 cores, one lane, sequential):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 209 s |
| rules | pass | 1 s |
| spawns | pass | <1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1281 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 328 s |
| features | pass (90 matches, 0 errors; no specials, power-ups or events missing) | 588 s |
| headless 60 | pass (0 errors, 4 draws, avg 9.5 turns) | 258 s |
| balance 4 | pass (report) | 298 s |
| balance-gate 2 (CI) | pass | 142 s |
| online | pass | 50 s |
| online-browser | pass | 111 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 10 s |
| browser (static :8123) | pass, no page errors | 59 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL** — Nimbus, 17 turns, all 4 clients diverge from the server digest at T4 (QA-1) | 137 s |
| terrain-embed (not in CI) | pass — no bot embedded (1104 cleanups) | 222 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 54 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 38 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 3 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 2 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 2 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 2 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped at 390x844 (QA-22) | 1 s |
| callout-nameplate (new, not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 2 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 367 s |
| qa-playthrough (set 2) | 5/5 reached results, 0 page errors | 259 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs docs/alpha/qa/2026-10-27`): Magmaw v Ricochet on Magma
  Works 1280x720, Phantom v Warden+Volt on Glacier Fortress 390x844, Gravitas v Skyla on Cloud Steps 1280x720, Bulwark
  in a 4p teams game on Nimbus Reach 390x844, Volt in a 5p FFA on Skyline Grid 1280x720. All five reached results with
  no page errors. New: **QA-26** (special callout pill pops on the caster's own name tag and fades into a blank grey
  tile on bright maps: Nimbus T6 over Kilo, Glacier Fortress T6 over Juno); added `test/callout-nameplate.mjs`
  (new file, 32/32 fail on main). Repeats: QA-3 (Juno/Volt fell T6 untouched on Glacier Fortress; Juno/Phantom died T2
  untouched on Nimbus; Kilo/Skyla out T1 on Skyline Grid), QA-4 (results table cut on both phone matches), QA-5 (turn
  label wraps every phone turn), QA-6 (T1 plan shows only you on Glacier Fortress), QA-9 (FIRE/SKIP near-invisible on
  Cloud Steps), QA-10 (You and Kilo nameplates stacked on Nimbus T5), QA-13 ("You (you)"), QA-25 (grey smoke squares on
  Cloud Steps T6 and Nimbus T6). Evidence: `docs/alpha/qa/2026-10-27/` (JPEG).
- **Filed:** QA-26 (P2, client-ui). QA-1 log updated with tonight's online-8p and net-parity failures.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, online-8p failed), unchanged; waiting on Ganesh's
  call on PR #16 (H-05). No CI gate is red on main and no new crash was found.

## 2026-10-28 — builder run (producer)
- **Main:** ca295f7 (QA nightly 2026-10-27). Only tests/docs changed since the last builder run (new
  `test/callout-nameplate.mjs`, QA-26). Re-ran here: determinism 6, rules, spawns — all pass (~65 s).
- **Backlog:** M0 still open. M0-06 `blocked` (H-04, PR #8 `hold`, no `human-approved`), M0-09 depends on M0-06,
  QA-1 fix on PR #16 (H-05, `hold`); QA-2 done. Neither PR touched since 2026-10-14/15. HUMAN_QUEUE: no item DONE,
  D-7 still "no", so M1 and QA client-ui tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (merge #16 or remove `hold` + "Update branch"), H-04 (`human-approved` on #8),
  or D-7 → yes (lets builders start the 25 parked M1/QA tasks).

## 2026-10-28b — builder run (producer)
- **Main:** 74a5c22 (run log 2026-10-28). No code change since the last builder run. Re-ran here: determinism 6,
  rules, spawns — all pass (68 s).
- **Backlog:** unchanged. M0 open: M0-06 `blocked` (H-04, PR #8 `hold`, no `human-approved`), M0-09 depends on
  M0-06, QA-1 fix on PR #16 (H-05, `hold`). Neither PR touched since 2026-10-14/15. HUMAN_QUEUE: no item DONE,
  D-7 still "no", so M1 and QA client-ui tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (merge #16 or remove `hold` + "Update branch"), H-04 (`human-approved` on #8),
  or D-7 → yes (lets builders start the parked M1/QA tasks).

## 2026-10-28c — builder run (producer)
- **Main:** 18efc5d (run log 2026-10-28b). Only RUNLOG.md changed since the last builder run. Re-ran here:
  determinism 6, rules, spawns — all pass (41 s).
- **Backlog:** unchanged. M0 open: M0-06 `blocked` (H-04, PR #8 `hold`, no `human-approved`), M0-09 depends on
  M0-06, QA-1 fix on PR #16 (H-05, `hold`). Neither PR touched since 2026-10-14/15. HUMAN_QUEUE: no item DONE,
  D-7 still "no", so M1 and QA client-ui tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (merge #16 or remove `hold` + "Update branch"), H-04 (`human-approved` on #8),
  or D-7 → yes (lets builders start the parked M1/QA tasks).

## 2026-10-28 (night) — nightly QA (qa)
- **Main:** d82628c (run log 2026-10-28c). No code change under `src/ server/` since ec11524 (last test change: the
  new `test/callout-nameplate.mjs`), so every seeded suite matches 2026-10-27. PR #16 (QA-1 fix) and PR #8 (M0-06)
  still on `hold`. Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`). Container speed about
  the same as last night's.
- **Suites (2 cores, one lane, sequential):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 221 s |
| rules | pass | 1 s |
| spawns | pass | 1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1398 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 381 s |
| features | pass (90 matches, 0 errors; no specials, power-ups or events missing) | 622 s |
| headless 60 | pass (0 errors, 4 draws, avg 9.5 turns) | 271 s |
| balance 4 | pass (report) | 324 s |
| balance-gate 2 (CI) | pass | 163 s |
| online | pass | 50 s |
| online-browser | pass | 124 s |
| online-maps | pass | 6 s |
| online-settings-layout | pass | 13 s |
| browser (static :8123) | pass, no page errors | 48 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass this run — Nimbus, 9 turns, all 4 clients digest-identical (unseeded; QA-1 still open, see net-parity) | 31 s |
| terrain-embed (not in CI) | pass — no bot embedded (1104 cleanups) | 258 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 64 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 43 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 4 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 2 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 3 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 2 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped at 390x844 (QA-22) | 2 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 3 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 419 s |
| ringout-credit 1 (new, report) | 39/39 knocked-into-kill-floor eliminations credit nobody; 124/256 decisive 1v1 winners show 0 KOs — QA-27 | 418 s |
| qa-playthrough (set 3) | 5/5 reached results, 0 page errors | 352 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`QA_SET=3 node test/qa-playthrough.mjs docs/alpha/qa/2026-10-28`; set 3 last ran 10-26):
  Skyla v Phantom on Canopy Ruins 1280x720, Gravitas v Volt+Warden on Skyline Grid 390x844, Ricochet in a 4p teams
  game on Glacier Fortress 1280x720, Magmaw v Bulwark on Cloud Steps 390x844, Phantom in a 6p FFA on Magma Works
  1280x720. All five reached results with no page errors. New: **QA-27** (Glacier Fortress teams: Orange wiped Blue
  in 3 turns by knocking both into the kill floor and the results show 0 KOs for both winners; ring-outs are never
  credited, so Phantom's KO passive can't fire from them either); added `test/ringout-credit.mjs` (report,
  `STRICT=1` fails on main). Repeats: QA-3 (You/Ricochet and Juno/Skyla both out by T2 on Glacier Fortress), QA-4
  (results table cut on both phone matches), QA-5 (turn label wraps every phone turn), QA-6 (T1 plan on Skyline Grid
  shows only you), QA-8 (Canopy Ruins "21 turns" for a T20 KO; Skyline Grid "21 turns · turn cap"), QA-9 (SKIP
  near-invisible on Cloud Steps), QA-13 ("You (you)"), QA-15 (phone bots ~18px on Skyline Grid), QA-17 ("You KO" on
  Skyline Grid T6), QA-21 ("Toxin" on Ozzy's name tag, Magma Works T2), QA-23 (platforms through the results table
  on Canopy Ruins and Glacier Fortress), QA-25 (grey smoke squares on Canopy Ruins T7 and Cloud Steps T2).
  Evidence: `docs/alpha/qa/2026-10-28/` (JPEG).
- **Filed:** QA-27 (P3, gameplay — needs a design call). QA-1 log updated (online-8p passed tonight, net-parity
  still 14/30).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash was found.

## 2026-10-29 — builder run (producer)
- **Main:** 8163731 (QA nightly 2026-10-28). Only docs/tests changed since the last builder run; no `src/` or
  `server/` change. Re-ran here: determinism 6, rules, spawns — all pass (64 s).
- **Backlog:** unchanged. M0 open: M0-06 `blocked` (H-04, PR #8 `hold`, no `human-approved`), M0-09 depends on
  M0-06, QA-1 fix on PR #16 (H-05, `hold`). Neither PR touched since 2026-10-14/15. HUMAN_QUEUE: no item DONE,
  D-7 still "no", so M1 and QA client-ui tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch", or merge it), H-04 (`human-approved` on
  #8), or D-7 → yes (lets builders start the parked M1/QA tasks).

## 2026-10-29b — builder run (producer)
- **Main:** 693822d (run log 2026-10-29). No `src/` or `server/` change since the last builder run. Re-ran here:
  determinism 6, rules, spawns — all pass (71 s).
- **Backlog:** unchanged. M0 open: M0-06 `blocked` (H-04, PR #8 `hold`, no `human-approved`), M0-09 depends on
  M0-06, QA-1 fix on PR #16 (H-05, `hold`). Neither PR touched since 2026-10-14/15. HUMAN_QUEUE: no item DONE,
  D-7 still "no", so M1 and QA client-ui tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch", or merge it), H-04 (`human-approved` on
  #8), or D-7 → yes (lets builders start the parked M1/QA tasks).

## 2026-10-29c — builder run (producer)
- **Main:** 40acc36 (run log 2026-10-29b). No `src/` or `server/` change since the last builder run. Re-ran here:
  determinism 6, rules, spawns — all pass (57 s).
- **Backlog:** unchanged. M0 open: M0-06 `blocked` (H-04, PR #8 `hold`, no `human-approved`), M0-09 depends on
  M0-06, QA-1 fix on PR #16 (H-05, `hold`). Neither PR touched since 2026-10-14/15. HUMAN_QUEUE: no item DONE,
  D-7 still "no", so M1 and QA client-ui tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch", or merge it), H-04 (`human-approved` on
  #8), or D-7 → yes (lets builders start the parked M1/QA tasks).

## 2026-10-29 (night) — nightly QA (qa)
- **Main:** d2d9df1 (run log 2026-10-29c). No change under `src/ server/ test/` since 8163731 (QA nightly
  2026-10-28), so every seeded suite matches last night. PR #16 (QA-1 fix) and PR #8 (M0-06) still on `hold`.
  Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`). Container ~20% faster than last night.
- **Suites (2 cores, one lane, sequential):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 167 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1070 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 277 s |
| features | pass (90 matches, 0 errors; no specials, power-ups or events missing) | 471 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 187 s |
| balance 4 | pass (report) | 249 s |
| balance-gate 2 (CI) | pass | 130 s |
| online | pass | 50 s |
| online-browser | pass | 99 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 8 s |
| browser (static :8123) | pass, no page errors | 36 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass — Nimbus, 11 turns, 4 clients digest-identical (unseeded; QA-1 still open) | 35 s |
| terrain-embed (not in CI) | pass — no bot embedded (1104 cleanups) | 187 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 46 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 31 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 3 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 2 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 1 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 2 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped at 390x844 (QA-22) | 2 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 1 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 301 s |
| ringout-credit 1 (report) | 39/39 kill-floor knock-outs credit nobody; 124/256 decisive winners show 0 KOs — QA-27 | 269 s |
| team-win-credit 1 (new, report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 103 s |
| qa-playthrough (set 1) | 5/5 reached results, 0 page errors | 378 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`node test/qa-playthrough.mjs docs/alpha/qa/2026-10-29`, set 1; last ran 10-26): Volt v
  Magmaw on Ember Pit 390x844, Bulwark v Phantom+Skyla on Frozen Keel 1280x720, Ricochet v Gravitas on Canopy Ruins
  390x844, Warden in a 6p teams game on Temple Crossing 1280x720, Skyla in a 4p FFA on Neon Alley 390x844. All five
  reached results with no page errors. New: **QA-28** (Temple Crossing teams: "Orange team" wins on the turn cap but
  only the surviving Ozzy row is marked a winner; reading `Match.checkWin` shows team `winner.ids` hold living bots
  only, so a dead teammate of the winning team gets DEFEAT, a local loss and an online `recordResult` loss); added
  `test/team-win-credit.mjs` (report, `STRICT=1` fails on main). Repeats: QA-4 (results table cut on all three phone
  matches), QA-5 (turn label wraps every phone turn), QA-6 (Canopy Ruins T1 plan shows only you), QA-7 (pickup drawn
  under the roster on Frozen Keel T6), QA-8 (Ember Pit "13 turns", Temple Crossing "21 turns · turn cap"), QA-13
  ("You (you)"), QA-15 (phone bots ~18px), QA-21/QA-26 (label behind the "You" tag on Ember Pit T6, "Overclock"
  over Ozzy's tag on Temple Crossing T2), QA-22 ("READY!" cut at the right edge, Neon Alley T1), QA-23 (platforms
  through the results table on Temple Crossing), QA-25 (grey smoke squares on Frozen Keel T6 and Temple Crossing T5),
  QA-27 (Temple Crossing: 5 deaths, 0 KOs credited). Evidence: `docs/alpha/qa/2026-10-29/` (JPEG).
- **Filed:** QA-28 (P1, gameplay). QA-1 log updated (online-8p passed, net-parity still 14/30).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash was found.

## 2026-10-30 — builder run (producer)
- **Main:** 4bfc783 (QA nightly 2026-10-29). No `src/` or `server/` change since the last builder run. Re-ran here:
  determinism 6, rules, spawns — all pass (35 s).
- **Backlog:** unchanged. M0 open: M0-06 `blocked` (H-04, PR #8 `hold`, no `human-approved`), M0-09 depends on
  M0-06, QA-1 fix on PR #16 (H-05, `hold`). Neither PR touched since 2026-10-14/15. HUMAN_QUEUE: no item DONE,
  D-7 still "no", so M1 and QA tasks (incl. new QA-28) stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch", or merge it), H-04 (`human-approved` on
  #8), or D-7 → yes (lets builders start the parked M1/QA tasks).

## 2026-10-30b — builder run (producer)
- **Main:** 35bc0fe (run log 2026-10-30). No `src/` or `server/` change since the last builder run. Re-ran here:
  npm install, determinism 6, rules, spawns — all pass (48 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) both still `hold`, last updated
  2026-10-14/15, no `human-approved`. HUMAN_QUEUE: no item DONE, D-7 still "no", so M0-09, M1 and QA tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch", or merge it), H-04 (`human-approved` on
  #8), or D-7 → yes.

## 2026-10-30c — builder run (producer)
- **Main:** 72db87d (run log 2026-10-30b). No `src/` or `server/` change since the last builder run. Re-ran here:
  npm install, determinism 6, rules, spawns — all pass (53 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) both still `hold`, last updated
  2026-10-14/15, no `human-approved`. HUMAN_QUEUE unchanged since 2026-10-18: no item DONE, D-7 still "no", so
  M0-09, M1 and QA tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch", or merge it), H-04 (`human-approved` on
  #8), or D-7 → yes.

## 2026-10-30 (night) — nightly QA (qa)
- **Main:** 51ffdbd (run log 2026-10-30c). No change under `src/ server/ test/` since the 2026-10-29 nightly, so every
  seeded suite matches last night. PR #16 (QA-1 fix) and PR #8 (M0-06) still on `hold`.
  Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, one lane, sequential):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 182 s |
| rules | pass | 0 s |
| spawns | pass | 1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1100 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 302 s |
| features | pass (90 matches, 0 errors; no specials, power-ups or events missing) | 506 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 224 s |
| balance 4 | pass (report) | 277 s |
| balance-gate 2 (CI) | pass | 139 s |
| online | pass | 49 s |
| online-browser | pass | 69 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 9 s |
| browser (static :8123) | pass, no page errors | 50 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL** — Nimbus, 18 turns: all 4 clients diverge from the server digest from turn 4 (known P0 QA-1) | 144 s |
| terrain-embed (not in CI) | pass — no bot embedded (1104 cleanups) | 210 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 51 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 34 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 3 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 2 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 1 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 2 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped at 390x844 (QA-22) | 2 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 1 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 369 s |
| ringout-credit 1 (report) | 39/39 kill-floor knock-outs credit nobody; 124/256 decisive winners show 0 KOs — QA-27 | 371 s |
| team-win-credit 1 (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 131 s |
| qa-playthrough (set 2) | 5/5 reached results, 0 page errors | 286 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs docs/alpha/qa/2026-10-30`; set 2 last ran 10-27): Magmaw
  v Ricochet on Magma Works 1280x720 (VICTORY, 16 turns), Phantom v Warden+Volt on Glacier Fortress 390x844 (DEFEAT),
  Gravitas v Skyla on Cloud Steps 1280x720 (VICTORY), Bulwark in a 4p teams game on Nimbus 390x844 (DEFEAT, "Orange
  team"), Volt in a 5p FFA on Skyline Grid 1280x720 (VICTORY). All five reached results with no page errors. Nothing
  new found; repeats only: QA-4 (results table cut at the left on both phone matches), QA-5 (turn label wraps every
  phone turn), QA-6 (Glacier Fortress T5 plan shows only you), QA-7 (Skyline Grid T2: a "-25" and the top-right
  ledge drawn under the roster), QA-8 (Magma Works "16 turns" after 14 played), QA-9 (SKIP almost invisible on the
  Nimbus sky, T6), QA-13 ("You (you)"), QA-15 (phone bots ~18px), QA-22 ("Juno"/"Nova" nameplates cut at the right
  edge on Glacier Fortress T2 and Nimbus T6), QA-23 (birds and the map through the results table on Nimbus and
  Skyline Grid), QA-25 (grey smoke squares over "You" on Magma Works T6 and Cloud Steps T6), QA-27 (Skyline Grid: 4
  deaths, 0 KOs credited; Cloud Steps winner dealt 0 damage), QA-28 (Nimbus teams: only the surviving Magmaw row is
  marked a winner). Cloud Steps/Nimbus cloud undersides are still flat white circles — art, tracked by M3-01, not
  filed. Evidence: `docs/alpha/qa/2026-10-30/` (JPEG).
- **Filed:** none new. QA-1 log updated (online-8p failed tonight, net-parity still 14/30).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30; online-8p desynced from turn 4 tonight), unchanged;
  waiting on Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash was found.

## 2026-10-31 — builder run (producer)
- **Main:** c8e91fa (QA nightly 2026-10-30). No `src/` or `server/` change since the last builder run. Re-ran here:
  npm install, determinism 6, rules, spawns — all pass (54 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) both still `hold`, last updated
  2026-10-14/15, no `human-approved`. HUMAN_QUEUE unchanged since 2026-10-18: no item DONE, D-7 still "no", so
  M0-09, M1 and QA tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch", or merge it), H-04 (`human-approved` on
  #8), or D-7 → yes.

## 2026-10-31b — builder run (producer)
- **Main:** fec7215 (run log 2026-10-31). No `src/` or `server/` change since the last builder run. Re-ran here:
  npm install, determinism 6, rules, spawns — all pass (45 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) both still `hold`, no `human-approved`.
  HUMAN_QUEUE unchanged since 2026-10-18: no item DONE, D-7 still "no", so M0-09 (depends M0-06), M1 and QA tasks
  stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch", or merge it), H-04 (`human-approved` on
  #8), or D-7 → yes.

## 2026-10-31c — builder run (producer)
- **Main:** 2ba4afd (run log 2026-10-31b). No `src/` or `server/` change since the last builder run. Re-ran here:
  npm install, determinism 6, rules, spawns — all pass (60 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) both still `hold`, no `human-approved`.
  HUMAN_QUEUE unchanged since 2026-10-19: no item DONE, D-7 still "no", so M0-09 (depends M0-06), M1 and QA tasks
  stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch", or merge it), H-04 (`human-approved` on
  #8), or D-7 → yes.

## 2026-10-31 (night) — nightly QA (qa)
- **Main:** f1787ee (run log 2026-10-31c). No change under `src/ server/ test/` since the 2026-10-30 nightly, so every
  seeded suite matches last night. PR #16 (QA-1 fix) and PR #8 (M0-06) still on `hold`.
  Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, one lane, sequential):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 197 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1171 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 314 s |
| features | pass (0 errors; no specials, power-ups or events missing) | 540 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 234 s |
| balance 4 | pass (report) | 273 s |
| balance-gate 2 (CI) | pass | 131 s |
| online | pass | 50 s |
| online-browser | pass | 103 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 9 s |
| browser (static :8123) | pass, no page errors | 52 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | pass — Nimbus, 9 turns (unseeded; failed last night, QA-1 is timing-dependent) | 30 s |
| terrain-embed (not in CI) | pass — no bot embedded (1104 cleanups) | 208 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 52 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 36 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 3 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 2 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 2 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 2 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped at 390x844 (QA-22) | 1 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 2 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 341 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 354 s |
| team-win-credit 1 (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 133 s |
| qa-playthrough (set 3) | 5/5 reached results, 0 page errors | 294 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`QA_SET=3 node test/qa-playthrough.mjs docs/alpha/qa/2026-10-31`; set 3 last ran 10-28): Skyla
  v Phantom on Canopy Ruins 1280x720 (DEFEAT, Skyla 0 damage dealt in 13 turns with 5 specials), Gravitas v Volt+Warden
  on Skyline Grid 390x844 (DEFEAT), Ricochet in a 4p game on Glacier Fortress 1280x720 (DEFEAT, "Orange team"), Magmaw
  v Bulwark on Cloud Steps 390x844 (DEFEAT), Phantom in a 6p FFA on Magma Works 1280x720 (DEFEAT). All five reached
  results with no page errors. Nothing new found; repeats only: QA-3 (Magma Works: Ricochet "Kilo KO" into lava on T2
  with 0 damage taken), QA-4 (results table cut at the left on both phone matches), QA-5 (turn label wraps every
  phone turn), QA-7 (Magma Works T2: Ozzy's bot drawn under the roster), QA-8 (Magma Works "10 turns"), QA-9 (SKIP
  almost invisible on Cloud Steps T6), QA-13 ("You (you)"), QA-14 ("AIR STRIKE" red on green, Canopy Ruins T6),
  QA-15 (phone bots ~18px), QA-16/QA-21 ("Frost" over You and "-15" over Juno, Glacier Fortress T2; "-25" over Juno,
  Magma Works T2), QA-22 (You's HP chip cut at the left edge, Cloud Steps T6), QA-23 (map through the results
  table), QA-25 (grey smoke squares over You, Canopy Ruins T6 and Glacier Fortress T2), QA-27 (Magma Works winner
  Warden 0 KOs with 5 deaths). Evidence: `docs/alpha/qa/2026-10-31/` (JPEG).
- **Filed:** none new. QA-1 log updated (net-parity still 14/30; online-8p passed tonight, unseeded).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash was found.

## 2026-11-01 — builder run (producer)
- **Main:** 0498098 (QA nightly 2026-10-31). No `src/` or `server/` change since the last builder run. Re-ran here:
  npm install, determinism 6, rules, spawns — all pass (41 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) both still `hold`, no `human-approved`
  (last updated 10-14 / 10-15). HUMAN_QUEUE: no item DONE, D-7 still "no", so M0-09 (depends M0-06), M1 and QA tasks
  stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch", or merge it), H-04 (`human-approved` on
  #8), or D-7 → yes.

## 2026-11-01b — builder run (producer)
- **Main:** 4a660cc (run log 2026-11-01). No `src/` or `server/` change since the last builder run. Re-ran here:
  npm install, determinism 6, rules, spawns — all pass (70 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) both still `hold`, no `human-approved`
  (last updated 10-14 / 10-15). HUMAN_QUEUE: no item DONE, D-7 still "no", so M0-09 (depends M0-06), M1 and QA tasks
  stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch", or merge it), H-04 (`human-approved` on
  #8), or D-7 → yes.

## 2026-11-01c — builder run (producer)
- **Main:** 04867fe (run log 2026-11-01b). No `src/` or `server/` change since the last builder run. Re-ran here:
  npm install, determinism 6, rules, spawns — all pass (49 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) both still `hold`, no `human-approved`
  (last updated 10-14 / 10-15). HUMAN_QUEUE: no item DONE, D-7 still "no", so M0-09 (depends M0-06), M1 and QA tasks
  stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch", or merge it), H-04 (`human-approved` on
  #8), or D-7 → yes.

## 2026-11-01 (night) — nightly QA (qa)
- **Main:** e921640 (run log 2026-11-01c). No change under `src/ server/ test/` since the 2026-10-30 nightly, so every
  seeded suite matches last night. PR #16 (QA-1 fix) and PR #8 (M0-06) still on `hold`.
  Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, one lane, sequential):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 191 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1233 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 332 s |
| features | pass (0 errors; no specials, power-ups or events missing) | 532 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 232 s |
| balance 4 | pass (report) | 279 s |
| balance-gate 2 (CI) | pass | 147 s |
| online | pass | 50 s |
| online-browser | pass | 115 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 11 s |
| browser (static :8123) | pass, no page errors | 58 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass — Nimbus, 15 turns, all 4 clients end on the same digest (unseeded) | 49 s |
| terrain-embed (not in CI) | pass — no bot embedded (1104 cleanups) | 213 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 55 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 39 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 3 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 2 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 2 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 2 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped at 390x844 (QA-22) | 2 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 2 s |
| label-stack (new, not in CI) | **FAIL** — 12/12 same-tick label pairs overprint (new QA-29) | 2 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 360 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 354 s |
| team-win-credit 1 (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 130 s |
| qa-playthrough (set 1) | 5/5 reached results, 0 page errors | 293 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`node test/qa-playthrough.mjs docs/alpha/qa/2026-11-01`; set 1 last ran 10-29): Volt v Magmaw
  on Ember Pit 390x844 (DEFEAT, 9 turns, Volt 0 dealt), Bulwark v Phantom+Skyla on Frozen Keel 1280x720 (VICTORY),
  Ricochet v Gravitas on Canopy Ruins 390x844 (DEFEAT, 20 turns), Warden in a 6p teams game on Temple Crossing
  1280x720 (DEFEAT, "Orange team"), Skyla in a 4p FFA on Neon Alley 390x844 (DEFEAT, Skyla 0 dealt). All five
  reached results with no page errors. **New:** QA-29 — "TOXIN!" and "POISON" printed on top of each other (Frozen
  Keel T2). Repeats: QA-4 (results table cut at the left on all three phone matches), QA-5 (turn label wraps every
  phone turn), QA-8 (results "9 turns" after 8 played), QA-10 (You/Nova tags overlap, Neon Alley T5), QA-13
  ("You (you)"), QA-15 (phone bots ~18px), QA-17 ("You KO", Temple Crossing T6), QA-23 (map and mines through the
  results table), QA-25 (square smoke puffs, Temple Crossing T6), QA-27 (Ember Pit winner Magmaw 0 KOs), QA-28
  (Temple Crossing: Ozzy on the winning Orange team, died T6, not credited). Evidence: `docs/alpha/qa/2026-11-01/`
  (JPEG).
- **Filed:** QA-29 (P2, client-ui, M1) with new `test/label-stack.mjs`.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash was found.

## 2026-11-02 — builder run (producer)
- **Main:** e9fe587 (QA nightly 2026-11-01). Only QA docs and the new `test/label-stack.mjs` landed since the last
  builder run; no `src/` or `server/` change. Re-ran here: npm install, determinism 6, rules, spawns — all pass (39 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) both still `hold`, no `human-approved`
  (last updated 10-14 / 10-15). HUMAN_QUEUE: no item DONE, D-7 still "no", so M0-09 (depends M0-06), M1 and QA tasks
  stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch", or merge it), H-04 (`human-approved` on
  #8), or D-7 → yes.

## 2026-11-02b — builder run (producer)
- **Main:** 2eea5ff (run log 2026-11-02), CI green. No code change since the last run. Re-ran here: npm install,
  determinism 6, rules, spawns — all pass (38 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) both still `hold`, no `human-approved`.
  HUMAN_QUEUE: no item DONE, D-7 still "no", so M0-09, M1 and QA tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-02c — builder run (producer)
- **Main:** 4029cd7 (run log 2026-11-02b), CI green. No code change since the last run. Re-ran here: npm install,
  determinism 6, rules, spawns — all pass (65 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) both still `hold`, no `human-approved`
  (last updated 10-14 / 10-15). HUMAN_QUEUE: no item DONE, D-7 still "no", so M0-09, M1 and QA tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-02 (night) — nightly QA (qa)
- **Main:** 125bb33 (run log 2026-11-02c). Only run-log commits and `test/label-stack.mjs` landed since the
  2026-11-01 nightly; no `src/` or `server/` change, so every seeded suite matches last night. PR #16 (QA-1 fix)
  and PR #8 (M0-06) still on `hold`. Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, one lane, sequential):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 205 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1289 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 351 s |
| features | pass (90 matches, 0 errors; no specials, power-ups or events missing) | 599 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 261 s |
| balance 4 | pass (report) | 317 s |
| balance-gate 2 (CI) | pass | 152 s |
| online | pass | 50 s |
| online-browser | pass | 79 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 10 s |
| browser (static :8123) | pass, no page errors | 56 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | **FAIL** — Nimbus, 15 turns: all 4 clients leave the server digest from turn 4, agree with each other (QA-1; passed last night, unseeded) | 139 s |
| terrain-embed (not in CI) | pass — no bot embedded (1104 cleanups) | 220 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 54 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 38 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 4 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 1 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 2 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 2 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped at 390x844 (QA-22) | 2 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 2 s |
| label-stack (not in CI) | **FAIL** — 12/12 same-tick label pairs overprint (QA-29) | 2 s |
| screen-overflow (new, not in CI) | **FAIL** — main menu loses logo/top button at 3 landscape phone sizes (new QA-30) | 9 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 358 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 370 s |
| team-win-credit 1 (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 137 s |
| qa-playthrough (set 2) | 5/5 reached results, 0 page errors | 239 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-02`; set 2 last ran 10-30):
  Magmaw v Ricochet on Magma Works 1280x720 (VICTORY, Magmaw 0 dealt — Ricochet self-eliminated T5 untouched),
  Phantom v Warden+Volt on Glacier Fortress 390x844 (DEFEAT), Gravitas v Skyla on Cloud Steps 1280x720 (DEFEAT),
  Bulwark in a 4p teams game on Nimbus Reach 390x844 (DEFEAT, "Orange team"), Volt in a 5p FFA on Skyline Grid
  1280x720 (VICTORY). All five reached results with no page errors. Repeats: QA-3 / QA-27 (Magma Works: winner 0
  KOs, loser 0 taken), QA-4 (results table cut at the left on both phone matches), QA-5 (turn label wraps every
  phone turn), QA-8 ("9 turns" after 7 played, Cloud Steps / Glacier Fortress), QA-9 (SKIP/FIRE unreadable on Cloud
  Steps and Nimbus), QA-13 ("You (you)"), QA-15 (phone bots ~18px, Nimbus), QA-22 (Nova nameplate off the left
  edge, Nimbus T2), QA-23 (map through the results table), QA-25 (square smoke puffs, Cloud Steps T6).
- **Exploratory (landscape phone):** probed the menus at 844x390, 740x360 and 932x430 (spec: "landscape first").
  **New:** QA-30 — the main menu's logo and subtitle sit above the screen and QUICK 1v1 is cut; the screen cannot
  scroll up to them (centred flex column in an `overflow-y: auto` container). In-match HUD at 844x390 looked fine.
  Evidence: `docs/alpha/qa/2026-11-02/` (JPEG), incl. `qa30-menu-main-*.jpg`.
- **Filed:** QA-30 (P2, client-ui, M1) with new `test/screen-overflow.mjs`. QA-1 log updated (online-8p failed).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, online-8p failed tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash was found.

## 2026-11-03 — builder run (producer)
- **Main:** c7cf503 (QA nightly 2026-11-02). Only QA docs and `test/screen-overflow.mjs` landed since the last
  builder run; no `src/` or `server/` change. Re-ran here: npm install, determinism 6, rules, spawns — all pass (40 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) both still `hold`, no `human-approved`
  (last updated 10-14 / 10-15). HUMAN_QUEUE: no item DONE, D-7 still "no", so M0-09, M1 and QA tasks (incl. new
  QA-30) stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-03 — builder run (producer, second)
- **Main:** 4a9d65d (run log 2026-11-03), so no code has changed since the last run. Re-ran here: npm install,
  determinism 6, rules, spawns — all pass (46 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) both still have `hold` and no `human-approved`.
  HUMAN_QUEUE: no item is marked DONE and D-7 is still "no", so M0-09, M1 and the QA tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-03 (night) — nightly QA (qa)
- **Main:** 073bc82 (run log 2026-11-03b). Only run-log commits landed since the 2026-11-02 nightly; no `src/` or
  `server/` change, so every seeded suite matches last night. PR #16 (QA-1 fix) and PR #8 (M0-06) still on `hold`.
  Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, two lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 212 s |
| rules | pass | 2 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1305 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 360 s |
| features | pass (0 errors; no specials, power-ups or events missing) | 613 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 246 s |
| balance 4 | pass (report) | 304 s |
| balance-gate 2 (CI) | pass | 151 s |
| online | pass | 50 s |
| online-browser | pass | 140 s |
| online-maps | pass | 6 s |
| online-settings-layout | pass | 12 s |
| browser (static :8123) | pass, no page errors | 69 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL** — Nimbus, 14 turns: all 4 clients leave the server digest at turn 5, agree with each other (QA-1) | 47 s |
| terrain-embed (not in CI) | pass — no bot embedded (1104 cleanups) | 252 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 63 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 54 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 5 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 3 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 3 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 3 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped at 390x844 (QA-22) | 2 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 3 s |
| label-stack (not in CI) | **FAIL** — 12/12 same-tick label pairs overprint (QA-29) | 3 s |
| screen-overflow (not in CI) | **FAIL** — main menu loses logo/top button at 3 landscape phone sizes (QA-30) | 9 s |
| rotate-midmatch (new, not in CI) | pass — portrait/landscape rotation during plan and playback, dpr 1 and 3 | 47 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 373 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 394 s |
| team-win-credit 1 (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 144 s |
| qa-playthrough (set 3) | 5/5 reached results, 0 page errors | 344 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`QA_SET=3 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-03`; set 3 last ran 10-31):
  Skyla v Phantom on Canopy Ruins 1280x720 (DEFEAT, Skyla 0 dealt), Gravitas v Volt+Warden on Skyline Grid 390x844
  (DEFEAT), Ricochet in a 4p teams game on Glacier Fortress 1280x720 (DEFEAT, "Orange team"), Magmaw v Bulwark on
  Cloud Steps 390x844 (DEFEAT), Phantom in a 6p FFA on Magma Works 1280x720 (DEFEAT, turn-cap win by Mira). All five
  reached results with no page errors. Repeats: QA-4 (results table cut at the left on both phone matches), QA-5
  (turn label wraps every phone turn), QA-6 (portrait plan: enemy off-screen), QA-7 (Magma Works: Skyla and her
  UPDRAFT pill under the roster; log added), QA-8 ("21 turns · turn cap" with cap 20; "4 turns" after 3 played),
  QA-9 (SKIP/FIRE unreadable on Cloud Steps), QA-13 ("You (you)"), QA-15 (phone bots ~18px), QA-16/QA-21 (damage
  number and BURN tag on nameplates), QA-17 ("You KO"), QA-18 ("STATIC FIELD" cut at the right edge, Skyline Grid),
  QA-22 (Juno HP chip off the left edge), QA-23 (map through the results table), QA-25 (square smoke puffs),
  QA-27 (Phantom wins Canopy Ruins with 0 KOs; Magma Works 4 deaths, 3 KOs credited).
- **Exploratory (orientation change):** rotated a phone 390x844 ↔ 844x390 mid-match during plan and during
  playback, at dpr 1 and 3, and opened the pause menu in landscape. Canvas resized correctly (backing store capped
  at 2x by `renderer.js`, intentional), HUD stayed on screen, FIRE still worked, no page errors. Kept as new
  `test/rotate-midmatch.mjs` (passes on main). Evidence: `rot-2-landscape-plan.jpg`, `rot-3-portrait-resolve.jpg`.
- **Filed:** nothing new. Logs added to QA-1 (online-8p failed again) and QA-7 (Magma Works case).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, online-8p failed tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash was found.

## 2026-11-04 — builder run (producer)
- **Main:** 78d69b1 (QA nightly 2026-11-03). Only QA docs and `test/rotate-midmatch.mjs` landed since the last
  builder run; no `src/` or `server/` change. Re-ran here: npm install, determinism 6, rules, spawns — all pass (35 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) both still `hold`, no `human-approved`
  (last updated 10-14 / 10-15). HUMAN_QUEUE: no item DONE, D-7 still "no", so M0-09, M1 and QA tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-04b — builder run (producer)
- **Main:** 26a0492 (run log 2026-11-04). No `src/` or `server/` change since the last run. Re-ran here: npm install,
  determinism 6, rules, spawns — all pass.
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) still `hold`, no `human-approved`.
  HUMAN_QUEUE unchanged since 10-22: no item DONE, D-7 still "no", so M0-09, M1 and QA tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-04c — builder run (producer)
- **Main:** 10bd9bb (run log 2026-11-04b). No `src/` or `server/` change since the last run. Re-ran here: npm install,
  determinism 6, rules, spawns — all pass (42 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) still `hold`, no `human-approved`
  (last updated 10-14 / 10-15). HUMAN_QUEUE: no item DONE, D-7 still "no", so M0-09, M1 and QA tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-04 (night) — nightly QA (qa)
- **Main:** 4ed409c (run log 2026-11-04c). Only run-log commits landed since the 2026-11-03 nightly; no `src/` or
  `server/` change, so every seeded suite matches last night. PR #16 (QA-1 fix) and PR #8 (M0-06) still on `hold`.
  Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, two lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 125 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 736 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 199 s |
| features | pass (0 errors; no specials, power-ups or events missing) | 336 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 138 s |
| balance 4 | pass (report) | 191 s |
| balance-gate 2 (CI) | pass | 87 s |
| online | pass | 50 s |
| online-browser | pass | 77 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 11 s |
| browser (static :8123) | pass, no page errors | 44 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass — but the Nimbus match lasted only 8 turns (14 last night); see QA-1 log | 26 s |
| terrain-embed (not in CI) | pass — no bot embedded (1104 cleanups) | 146 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 36 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 24 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 3 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 2 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 1 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 2 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped at 390x844 (QA-22) | 2 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 2 s |
| label-stack (not in CI) | **FAIL** — 12/12 same-tick label pairs overprint (QA-29) | 2 s |
| screen-overflow (not in CI) | **FAIL** — 3 landscape-phone cases lose content above the top edge (QA-30) | 5 s |
| rotate-midmatch (not in CI) | pass | 45 s |
| quit-requeue (new, not in CI) | pass — quit during plan/playback freezes the old match; next Quick 1v1 starts at TURN 1 with a clean roster, both viewports | ~60 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 229 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 205 s |
| team-win-credit 1 (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 78 s |
| qa-playthrough (set 1) | 5/5 reached results, 0 page errors | 167 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`node test/qa-playthrough.mjs docs/alpha/qa/2026-11-04`, set 1; set 1 last ran 11-01): Volt v
  Magmaw on Ember Pit 390x844 (VICTORY in 2 turns: Magmaw died twice with 0 damage dealt by anyone — QA-3/QA-27),
  Bulwark v Phantom+Skyla on Frozen Keel 1280x720 (VICTORY), Ricochet v Gravitas on Canopy Ruins 390x844 (DEFEAT,
  12 turns), Warden in a 6p teams game on Temple Crossing 1280x720 (DEFEAT, "Orange team"), Skyla v Ricochet+Bulwark+
  Warden on Neon Alley 390x844 (DEFEAT, Kilo/Warden). All five reached results with no page errors. Repeats seen in
  the screenshots: QA-4 (results table cut at the left on all three phone matches), QA-5 (turn label wraps every
  phone turn), QA-8 ("3 turns" after 2 played), QA-13 ("You (you)"), QA-21 ("Plating" tag over Ozzy's nameplate,
  Temple Crossing T2), QA-23 (map through the results table).
- **Exploratory (quit and re-queue):** quit to menu from the pause menu during plan and during playback, waited 3 s,
  then started a new Quick 1v1, at 390x844 and 1280x720. The quit match stops simulating, the new match is a fresh
  object at TURN 1 with a 2-row roster, no page errors. Kept as new `test/quit-requeue.mjs` (passes on main).
- **Filed:** nothing new. Log added to QA-1.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash was found.

## 2026-11-05 — builder run (producer)
- **Main:** 1af1b96 (QA nightly 2026-11-04). No `src/` or `server/` change since the last run. Re-ran here: npm install,
  determinism 6, rules, spawns — all pass (63 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) still `hold`, no `human-approved`
  (last updated 10-14 / 10-15). HUMAN_QUEUE: no item DONE, D-7 still "no", so M0-09, M1 and QA tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-05b — builder run (producer)
- **Main:** 758898c (run log 2026-11-05). No `src/` or `server/` change since the last run. Re-ran here: npm install,
  determinism 6, rules, spawns — all pass (65 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) still `hold`, no `human-approved`
  (last updated 10-14 / 10-15). HUMAN_QUEUE: no item DONE, D-7 still "no", so M0-09, M1 and QA tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-05c — builder run (producer)
- **Main:** 05c875a (run log 2026-11-05b). No `src/` or `server/` change since the last run. Re-ran here: npm install,
  determinism 6, rules, spawns — all pass (36 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) still `hold`, no `human-approved`
  (last updated 10-14 / 10-15). HUMAN_QUEUE: no item DONE, D-7 still "no", so M0-09, M1 and QA tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-05 (night) — nightly QA (qa)
- **Main:** d78cdfc (run log 2026-11-05c). Only run-log commits since the 2026-11-04 nightly; no `src/` or `server/`
  change, so every seeded suite matches last night. PR #16 (QA-1 fix) and PR #8 (M0-06) still on `hold`.
  Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, two lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 117 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 688 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 181 s |
| features | pass (0 errors; no specials, power-ups or events missing) | 316 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 134 s |
| balance 4 | pass (report) | 179 s |
| balance-gate 2 (CI) | pass | 83 s |
| online | pass | 50 s |
| online-browser | pass | 124 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 8 s |
| browser (static :8123) | pass, no page errors | 51 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass — Nimbus, 14 turns | 43 s |
| terrain-embed (not in CI) | pass — no bot embedded (1104 cleanups) | 123 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 33 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 23 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 2 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 1 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 1 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 2 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped at 390x844 (QA-22) | 1 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 1 s |
| label-stack (not in CI) | **FAIL** — 12/12 same-tick label pairs overprint (QA-29) | 1 s |
| screen-overflow (not in CI) | **FAIL** — 3 landscape-phone cases lose content above the top edge (QA-30) | 4 s |
| rotate-midmatch (not in CI) | pass | 44 s |
| quit-requeue (not in CI) | pass | 37 s |
| rematch-record (new, not in CI) | pass — REMATCH gives a fresh TURN 1 match on the same map/roster with full HP and fresh stats; RECORD counts one game per finished match and none for a quit, both viewports | 140 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 202 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 203 s |
| team-win-credit 1 (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 79 s |
| qa-playthrough (set 2) | 5/5 reached results, 0 page errors | 268 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-05`; set 2 last ran 11-02):
  Magmaw v Ricochet on Magma Works 1280x720 (VICTORY, 3 turns), Phantom v Warden+Volt on Glacier Fortress 390x844
  (DEFEAT, 13 turns; Phantom dealt 0 in 12 turns), Gravitas v Skyla on Cloud Steps 1280x720 (DEFEAT, 9 turns), Bulwark
  in a 4p teams game on Nimbus Reach 390x844 (DEFEAT, "Orange team"), Volt v Gravitas+Warden+Skyla+Bulwark on Skyline
  Grid 1280x720 ("SHARED WIN" in red for the dead player: Nova and Mira both died T13). All five reached results with
  no page errors. Repeats seen in the screenshots: QA-3 (Skyline Grid: Warden died T3 having taken 0 damage), QA-4
  (results table cut at the left on both phone matches), QA-5 (turn label wraps every phone turn), QA-8 (results say
  one turn more than played in all five), QA-9 (SKIP/FIRE almost invisible on Cloud Steps and Nimbus), QA-10 (Nova/
  Juno and You/Nova nameplates overlap, Glacier Fortress T6 and Nimbus T5), QA-13 ("You (you)"), QA-15 (portrait
  playback camera too wide, Glacier Fortress T6), QA-21 (faded status tags over You/Nova nameplates, Cloud Steps T7),
  QA-23 (map through the results table), QA-24 ("SHARED WIN" title for a loser), QA-25 (square smoke puffs, Cloud
  Steps T7).
- **Exploratory (rematch and record):** finished a Quick 1v1, pressed REMATCH, finished that, returned to the menu,
  then quit a third match mid-plan, at 390x844 and 1280x720. Rematch is a fresh match, results table rebuilt, the
  RECORD line counts 2 games and the quit adds none; no page errors. Kept as new `test/rematch-record.mjs` (passes).
- **Filed:** nothing new. Log added to QA-1.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash was found.

## 2026-11-06 — builder run (producer)
- **Main:** ae4e1ad (QA nightly 2026-11-05). No `src/` or `server/` change since the last builder run. Re-ran here:
  npm install, determinism 6, rules, spawns — all pass (40 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) still `hold`, no `human-approved`
  (last updated 10-14 / 10-15). HUMAN_QUEUE: no item DONE, D-7 still "no", so M0-09, M1 and QA tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-06b — builder run (producer)
- **Main:** d69cbf4 (run log 2026-11-06). No `src/` or `server/` change since the last run. Re-ran here:
  npm install, determinism 6, rules, spawns — all pass (33 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) still open with `hold` and no
  `human-approved`. HUMAN_QUEUE: no item DONE, D-7 still "no", so M0-09, M1 and QA tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-06c — builder run (producer)
- **Main:** a6d6232 (run log 2026-11-06b). No `src/` or `server/` change since the last run. Re-ran here:
  npm install, determinism 6, rules, spawns — all pass (48 s).
- **Backlog:** unchanged. PR #8 (M0-06, H-04) and PR #16 (QA-1, H-05) still open with `hold` and no
  `human-approved` (last updated 10-14 / 10-15). HUMAN_QUEUE: no item DONE, D-7 still "no", so M0-09, M1 and
  QA tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-06 (night) — nightly QA (qa)
- **Main:** ad3060b (run log 2026-11-06c). Only run-log commits since the 2026-11-05 nightly; no `src/` or `server/`
  change, so every seeded suite matches last night. PR #16 (QA-1 fix) and PR #8 (M0-06) still on `hold`.
  Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, two lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 131 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 767 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 200 s |
| features | pass (0 errors; no specials, power-ups or events missing) | 347 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 150 s |
| balance 4 | pass (report) | 186 s |
| balance-gate 2 (CI) | pass | 87 s |
| online | pass | 49 s |
| online-browser | pass | 116 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 7 s |
| browser (static :8123) | pass, no page errors | 50 s |
| mapid | pass | 0 s |
| online-8p (not in CI) | pass — Nimbus, 12 turns, all 4 client digests equal | 40 s |
| terrain-embed (not in CI) | pass — no bot embedded (1104 cleanups) | 116 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 35 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 25 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 2 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 2 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 1 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 1 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped at 390x844 (QA-22) | 2 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 2 s |
| label-stack (not in CI) | **FAIL** — 12/12 same-tick label pairs overprint (QA-29) | 1 s |
| screen-overflow (not in CI) | **FAIL** — 3 landscape-phone cases lose content above the top edge (QA-30) | 4 s |
| aim-readout-overlap (new, not in CI) | **FAIL** — readout under JUMP at 740x360 and 844x390 (QA-31) | ~60 s |
| rotate-midmatch (not in CI) | pass | 45 s |
| quit-requeue (not in CI) | pass | 38 s |
| rematch-record (not in CI) | pass | 103 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 202 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 197 s |
| team-win-credit 1 (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 73 s |
| qa-playthrough (set 3) | 5/5 reached results, 0 page errors | 288 s |
| qa-playthrough (new set 4, landscape 844x390) | 2/2 reached results, 0 page errors, 0 HUD issues flagged | 165 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`QA_SET=3 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-06`; set 3 last ran 11-03):
  Skyla v Phantom on Canopy Ruins 1280x720 (DEFEAT, Skyla died T16), Gravitas v Volt+Warden on Skyline Grid 390x844
  (DEFEAT; Gravitas dealt 0), Ricochet in a 4p teams game on Glacier Fortress 1280x720 (DEFEAT, "Blue team", You
  KO'd T2), Magmaw v Bulwark on Cloud Steps 390x844 (DEFEAT), Phantom in a 6p FFA on Magma Works 1280x720 (DEFEAT,
  Volt won on 5 HP). All five reached results with no page errors. Repeats seen in the screenshots: QA-3 (Skyline
  Grid: Volt died T4 having taken 0; Magma Works: Ricochet died T3 having taken 0), QA-4 (results table cut at the
  left on Skyline Grid phone), QA-5 (turn label wraps every phone turn), QA-8 (results say one turn more than
  played), QA-9 (SKIP almost invisible on Cloud Steps), QA-21 ("Reflector Coat" tag over Nova's nameplate, Magma
  Works T2), QA-22 (nameplate clipped at the left edge, Skyline Grid T5), QA-23 (world sprites over the results UI —
  a crate over "DEFEAT", a nameplate through REMATCH; logged on QA-23), QA-27 (Warden won Skyline Grid with 0 KOs),
  QA-28 (Kilo, dead Blue teammate, not credited), QA-29 ("You KO" / "-25" overprint, Glacier Fortress T2).
- **Exploratory (landscape phone in-match):** added `QA_SET=4` to `test/qa-playthrough.mjs` — Warden v Skyla on Neon
  Alley and Volt v Phantom+Ricochet+Magmaw on Temple Crossing, both at 844x390
  (`docs/alpha/qa/2026-11-06/landscape/`). Both reached results, no page errors; the results screen fits. Found the
  aim readout running under the JUMP button (readout is hidden only at ≤640px wide); kept as new
  `test/aim-readout-overlap.mjs` (fails 2/6 viewports on main).
- **Filed:** QA-31 (P2, client-ui) aim readout under the action bar on landscape phones. Logs added to QA-1, QA-23.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash was found.

## 2026-11-07 — builder run (producer)
- **Main:** 6d24981 (QA nightly 2026-11-06). No `src/` or `server/` change since the last run. Re-ran here:
  npm install, determinism 6, rules, spawns — all pass (33 s).
- **Backlog:** unchanged. M0 open items: M0-06 (blocked, PR #8 waits on H-04 `human-approved`), M0-09 (depends on
  M0-06), QA-1 (P0, fix on PR #16, `hold`, waits on H-05). Neither PR updated since 10-14 / 10-15. HUMAN_QUEUE: no
  item DONE, D-7 still "no", so M1 and QA client-ui tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-07b — builder run (producer)
- **Main:** fbfa1ae (run log 2026-11-07). No `src/` or `server/` change since the last run. Re-ran here:
  npm install, determinism 6, rules, spawns — all pass (36 s).
- **Backlog:** unchanged. M0 open items: M0-06 (blocked, PR #8 `hold`, waits on H-04 `human-approved`), M0-09
  (depends on M0-06), QA-1 (P0, fix on PR #16, `hold`, waits on H-05). Neither PR updated since 10-14 / 10-15.
  HUMAN_QUEUE: no item DONE, D-7 still "no", so M1 and QA client-ui tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-07c — builder run (producer)
- **Main:** f069e25 (run log 2026-11-07b). No `src/` or `server/` change since the last run. Re-ran here:
  npm install, determinism 6, rules, spawns — all pass (47 s).
- **Backlog:** unchanged. M0 open items: M0-06 (blocked, PR #8 `hold`, waits on H-04 `human-approved`), M0-09
  (depends on M0-06), QA-1 (P0, fix on PR #16, `hold`, waits on H-05). Neither PR updated since 10-14 / 10-15.
  HUMAN_QUEUE: no item DONE, D-7 still "no", so M1 and QA client-ui tasks stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-07 (night) — nightly QA (qa)
- **Main:** cac185c (run log 2026-11-07c). Only run-log commits since the 2026-11-06 nightly; no `src/` or `server/`
  change, so every seeded suite matches last night. PR #16 (QA-1 fix) and PR #8 (M0-06) still on `hold`.
  Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, two to three lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 138 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 803 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 216 s |
| features | pass (0 errors; no specials, power-ups or events missing) | 360 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death, avg 9.5 turns) | 153 s |
| balance 4 | pass (report) | 200 s |
| balance-gate 2 (CI) | pass | 89 s |
| online | pass | 50 s |
| online-browser | pass | 109 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 8 s |
| browser (static :8123) | pass, no page errors | 51 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass — 8-bot match, all 4 client digests equal | 35 s |
| terrain-embed (not in CI) | pass — no bot embedded (1104 cleanups) | 135 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 37 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 26 s |
| lobby-maplist (not in CI) | **FAIL** — 10px sub-labels, 45px buttons (QA-12) | 2 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 2 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 1 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 2 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped at 390x844 (QA-22) | 1 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 2 s |
| label-stack (not in CI) | **FAIL** — 12/12 same-tick label pairs overprint (QA-29) | 1 s |
| screen-overflow (not in CI) | **FAIL** — 3 landscape-phone cases lose content above the top edge (QA-30) | 4 s |
| aim-readout-overlap (not in CI) | **FAIL** — readout under JUMP at 740x360 and 844x390 (QA-31) | 22 s |
| plan-bar-fit (new, not in CI) | **FAIL** — JUMP/FIRE off-screen at 320x568, 360x640, 360x800 (QA-32) | 20 s |
| rotate-midmatch (not in CI) | pass | 45 s |
| quit-requeue (not in CI) | pass | 38 s |
| rematch-record (not in CI) | pass | 150 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 240 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 233 s |
| team-win-credit 1 (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 97 s |
| qa-playthrough (set 1) | 5/5 reached results, 0 page errors | 336 s |
| qa-playthrough (new set 5: 360x640, 768x1024, 1024x768) | 3/3 reached results, 0 page errors | 214 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`QA_SET=1 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-07`; set 1 last ran 11-04):
  Volt v Magmaw on Ember Pit 390x844 (VICTORY; Volt dealt 0, Magmaw died T9 having taken 20 of 140 — QA-3),
  Bulwark v Phantom+Skyla on Frozen Keel 1280x720 (VICTORY with 0 dealt and 0 KOs — QA-27; Skyla died T7 having
  taken 0 — QA-3), Ricochet v Gravitas on Canopy Ruins 390x844 (DEFEAT), Warden in a 6p teams game on Temple
  Crossing 1280x720 (DEFEAT at turn cap, Orange team; only Nova highlighted, dead Orange teammates Kilo/Ozzy not —
  QA-28; Volt dealt 252 with 0 KOs — QA-27; "21 turns" — QA-8), Skyla in a 4p FFA on Neon Alley 390x844 (SHARED WIN,
  You and Kilo died on T16). All five reached results with no page errors. Repeats in the screenshots: QA-4, QA-5,
  QA-8, QA-21 ("Shockwave" over Nova's name, Ember Pit T6; "THRUSTERS" over Juno's, Frozen Keel T6).
- **Exploratory (viewports no set covered):** added `QA_SET=5` to `test/qa-playthrough.mjs` — Phantom v Bulwark on
  Frozen Keel 360x640, Skyla v Gravitas+Magmaw on Magma Works 768x1024, Ricochet in a 4p teams game on Nimbus Reach
  1024x768 (`docs/alpha/qa/2026-11-07/set5/`). All reached results, no page errors. Found JUMP and FIRE cut at the
  screen edges on 360px phones (kept as new `test/plan-bar-fit.mjs`, fails 3/6 viewports on main) and the
  "ELIMINATED · SPECTATING" banner wrapping with the dot alone on its own line. Tablets otherwise fit; SKIP still
  unreadable on Nimbus at 1024x768 (QA-9), and at 360x640 the results table loses the whole Player column (QA-4).
- **Filed:** QA-32 (P2, client-ui) action bar wider than 360px phones; QA-33 (P3, client-ui) spectating banner
  orphan dot. Logs added to QA-4, QA-9.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash was found.

## 2026-11-08 — builder run (producer)
- **Main:** 5e2e579 (QA nightly 2026-11-07, #119). No `src/` or `server/` change since the last builder run (only
  `test/plan-bar-fit.mjs`, the QA_SET=5 playthrough set and task files). Re-ran here: npm install, determinism 6,
  rules, spawns — all pass (37 s).
- **Backlog:** unchanged. M0 open items: M0-06 (blocked, PR #8 `hold`, waits on H-04 `human-approved`), M0-09
  (depends on M0-06), QA-1 (P0, fix on PR #16, `hold`, waits on H-05). Neither PR updated since 10-14 / 10-15.
  HUMAN_QUEUE: no item DONE, D-7 still "no", so M1 and the QA client-ui tasks (now incl. QA-32, QA-33) stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-08b — builder run (producer)
- **Main:** d761f62 (run log #120). No code change since the last builder run. Re-ran here: npm install,
  determinism 6, rules, spawns — all pass (28 s).
- **Backlog:** unchanged. PR #8 (M0-06, `hold`, last update 10-14) and PR #16 (QA-1 P0, `hold`, last update 10-15)
  untouched; no HUMAN_QUEUE item marked DONE; D-7 still "no". M0-09 depends on M0-06, so M0 cannot close and M1 and
  the client-ui QA fixes stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-08c — builder run (producer)
- **Main:** 13a0a8c (run log #121). No code change since the last builder run. Re-ran here: npm install,
  determinism 6, rules, spawns — all pass (31 s).
- **Backlog:** unchanged. PR #8 (M0-06, `hold`, last update 10-14) and PR #16 (QA-1 P0, `hold`, last update 10-15)
  untouched; HUMAN_QUEUE unchanged since 10-27, no item DONE; D-7 still "no". M0 cannot close, so M1 and the
  client-ui QA fixes stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-08 (night) — nightly QA (qa)
- **Main:** 6a0aea0 (run log 2026-11-08c). Only run-log commits since the 2026-11-07 nightly; no `src/` or `server/`
  change, so every seeded suite matches last night. PR #16 (QA-1 fix) and PR #8 (M0-06) still on `hold`.
  Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, two lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 152 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 677 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 164 s |
| features | pass (90 matches, 0 errors; no specials, power-ups or events missing) | 331 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death, avg 9.5 turns) | 155 s |
| balance 4 | pass (report) | 147 s |
| balance-gate 2 (CI) | pass | 72 s |
| online | pass | 50 s |
| online-browser | pass | 114 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 7 s |
| browser (static :8123) | pass, no page errors | 48 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL** — 8-bot Nimbus match, all 4 clients diverge from the server from turn 4 (QA-1; passed 11-07 because the AI roster is random) | 51 s |
| terrain-embed (not in CI) | pass — no bot embedded | 111 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 37 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 22 s |
| lobby-maplist (not in CI) | **FAIL** — 45px map buttons (QA-12) | 2 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 1 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 1 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 2 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped (QA-22) | 1 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 2 s |
| label-stack (not in CI) | **FAIL** — 12/12 same-tick label pairs overprint (QA-29) | 1 s |
| screen-overflow (not in CI) | **FAIL** — 3 landscape-phone cases lose content above the top edge (QA-30) | 4 s |
| aim-readout-overlap (not in CI) | **FAIL** — readout under the action bar at 2 viewports (QA-31) | 22 s |
| plan-bar-fit (not in CI) | **FAIL** — 3/6 viewports cut an action button or FIRE (QA-32) | 19 s |
| playback-framing 3 (new, not in CI) | **FAIL** — 578 of 23208 sampled playback frames leave a living bot off screen (QA-34) | 12 s |
| rotate-midmatch (not in CI) | pass | 45 s |
| quit-requeue (not in CI) | pass | 38 s |
| rematch-record (not in CI) | pass | 178 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 198 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 241 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 72 s |
| qa-playthrough (set 2) | 5/5 reached results, 0 page errors | 266 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-08`; set 2 last ran 11-05):
  Magmaw v Ricochet on Magma Works 1280x720 (DEFEAT T5), Phantom v Warden+Volt on Glacier Fortress 390x844 (DEFEAT;
  Juno/Volt died T3 having taken 0 — QA-3), Gravitas v Skyla on Cloud Steps 1280x720 (DEFEAT), Bulwark in a 4p teams
  game on Nimbus Reach 390x844 (DEFEAT), Volt in a 5p FFA on Skyline Grid 1280x720 (SHARED WIN Nova+Mira at T16; Juno
  died T2 having taken 0 — QA-3). All five reached results with no page errors. Repeats in the screenshots: QA-4
  (results Player/Died columns off-screen at 390x844), QA-5 (turn label wraps), QA-9 (SKIP unreadable on Nimbus and
  Cloud Steps), QA-13 ("You (you)"), QA-15, QA-18/QA-26 ("PINBALL" callout clipped at the right edge over Kilo's
  nameplate, Nimbus T5), QA-24 (red SHARED WIN for a loser).
- **New:** on Cloud Steps T6 (`m3-cloudsteps-1280x720-resolve-T6.png`) Skyla is cut in half by the top edge during
  playback. Traced to `Renderer.frameAction()` pinning the camera at `y >= 0.3 * map height` and `zoom >= zoomFit`, so
  bots that jump above the map top (y ≈ -12) leave the screen. Kept as new `test/playback-framing.mjs`.
- **Filed:** QA-34 (P2, client-ui) playback camera cuts bots high in the air. Log added to QA-1.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, online-8p failed tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash was found.

## 2026-11-09 — builder run (producer)
- **Main:** 842da70 (QA nightly 2026-11-08, #123). Only `test/playback-framing.mjs` and docs added since the last
  builder run; no `src/` or `server/` change. Re-ran here: npm install, determinism 6, rules, spawns — all pass (54 s).
- **Backlog:** unchanged. M0 open items: M0-06 (blocked, PR #8 `hold`, last update 10-14, waits on H-04), M0-09
  (depends on M0-06), QA-1 (P0, fix on PR #16 `hold`, last update 10-15, waits on H-05). HUMAN_QUEUE unchanged since
  10-27, no item DONE; D-7 still "no", so M1 and the client-ui QA fixes (QA-4..QA-34) stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-09b — builder run (producer)
- **Main:** 35af41e (run log 2026-11-09, #124). No code change since the last builder run. Re-ran here: npm install,
  determinism 6, rules, spawns — all pass (30 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1 (P0,
  PR #16 `hold`, waits on H-05). HUMAN_QUEUE unchanged since 10-27, no item DONE; D-7 still "no".
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-09c — builder run (producer)
- **Main:** 966f9e3 (run log 2026-11-09b, #125). No code change since the last builder run. Re-ran here: npm install,
  determinism 6, rules, spawns — all pass (44 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, last update 10-14, waits on H-04), M0-09 (depends on
  M0-06), QA-1 (P0, PR #16 `hold`, last update 10-15, waits on H-05). HUMAN_QUEUE unchanged since 10-27, no item DONE;
  D-7 still "no", so M1 and the client-ui QA fixes stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-09 (night) — nightly QA (qa)
- **Main:** 07a6942 (run log 2026-11-09c, #126). Only run-log commits since the 2026-11-08 nightly; no `src/` or
  `server/` change, so every seeded suite matches last night. PR #16 (QA-1 fix) and PR #8 (M0-06) still on `hold`.
  Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, two lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 104 s |
| rules | pass | 0 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 741 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 163 s |
| features | pass (90 matches, 0 errors; no specials, power-ups or events missing) | 282 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death, avg 9.5 turns) | 237 s |
| balance 4 | pass (report) | 157 s |
| balance-gate 2 (CI) | pass | 75 s |
| online | pass | 50 s |
| online-browser | pass | 100 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 8 s |
| browser (static :8123) | pass, no page errors | 52 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass — 8-bot Nimbus, 12 turns, all 4 clients on the server digest (random roster; failed 11-08) | 40 s |
| terrain-embed (not in CI) | pass — no bot embedded | 107 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 33 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 19 s |
| lobby-maplist (not in CI) | **FAIL** — 45px map buttons (QA-12) | 2 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 1 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 1 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 1 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped (QA-22) | 1 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 1 s |
| label-stack (not in CI) | **FAIL** — 12/12 same-tick label pairs overprint (QA-29) | 1 s |
| screen-overflow (not in CI) | **FAIL** — 3 landscape-phone cases lose content above the top edge (QA-30) | 3 s |
| aim-readout-overlap (not in CI) | **FAIL** — readout under the action bar at 2 viewports (QA-31) | 19 s |
| plan-bar-fit (not in CI) | **FAIL** — 3/6 viewports cut an action button or FIRE (QA-32) | 17 s |
| playback-framing 3 (not in CI) | **FAIL** — 578 of 23208 sampled playback frames leave a living bot off screen (QA-34) | 38 s |
| rotate-midmatch (not in CI) | pass | 45 s |
| quit-requeue (not in CI) | pass | 36 s |
| rematch-record (not in CI) | pass | 161 s |
| playback-speed 20 (new, not in CI) | pass — 2x, 4x, 4x at 20 fps, jittered frame times and SKIP give the same per-turn world digests and winner as 1x in 20 matches | 188 s |
| help-text (new, not in CI) | **FAIL** — How to Play says every buff lasts 4 turns; Reflector Coat and Rally Beacon last 2 (QA-35) | 0 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 172 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 173 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 74 s |
| qa-playthrough (set 3) | 5/5 reached results, 0 page errors | 232 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`QA_SET=3 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-09`; set 3 last ran 11-06):
  Skyla v Phantom on Canopy Ruins 1280x720 (DEFEAT, result says 14 turns for a 13-turn match — QA-8), Gravitas v
  Volt+Warden on Skyline Grid 390x844 (DEFEAT), Ricochet in a 4p teams game on Glacier Fortress 1280x720 (DEFEAT,
  Ricochet died T1), Magmaw v Bulwark on Cloud Steps 390x844 (DEFEAT), Phantom in a 6p FFA on Magma Works 1280x720
  (DEFEAT; 5 bots died, 2 KOs credited — QA-27). All five reached results with no page errors. Repeats in the
  screenshots: QA-4 (results Player column off-screen at 390x844), QA-5 (turn label wraps at 390x844, every turn),
  QA-6 (Juno off-screen in the Skyline Grid phone plan view), QA-9 (FIRE and SKIP almost invisible on Cloud Steps),
  QA-13 ("You (you)"), QA-16 (-55 over Magmaw's nameplate), QA-19/QA-26 (UPDRAFT/SIEGE SHELL callouts over
  nameplates, Glacier T5), QA-22 (Skyla's nameplate cut at the left edge, Glacier T5).
- **Exploratory:** menu screens (main, Botpedia, How to Play, Friends, Online) at 390x844 and 1280x720, no page
  errors; checked the How to Play numbers against `defs.js` → QA-35. Playback speed and SKIP were untested; added
  `test/playback-speed.mjs` (passes: presentation speed never changes the sim).
- **Filed:** QA-35 (P3, client-ui) help text buff duration. Log added to QA-1.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash was found.

## 2026-11-10 — builder run (producer)
- **Main:** 5f302d3 (QA nightly 2026-11-09, #127). No `src/` or `server/` change since the last builder run. Re-ran
  here: npm install, determinism 6, rules, spawns — all pass (41 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, last update 10-15, waits on H-05). HUMAN_QUEUE unchanged since 10-28, no item DONE; D-7 still
  "no", so M1 and the client-ui QA fixes (QA-4..QA-35) stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-10b — builder run (producer)
- **Main:** 7eacf18 (run log #128). No `src/` or `server/` change since the last builder run. Re-ran here:
  npm install, determinism 6, rules, spawns — all pass (32 s).
- **Pages deploy:** the `Deploy to GitHub Pages` run for 7eacf18 failed with `Timeout reached, aborting!` in the
  deploy step (also on 966f9e3, 11-09; the runs between them passed). Same workflow, alternating results → GitHub
  Pages deploy timeout, not a code or gate failure. The next merge to main redeploys. No CI gate is red.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, last update 10-15, waits on H-05). HUMAN_QUEUE unchanged since 10-28, no item DONE; D-7 still
  "no", so M1 and the client-ui QA fixes stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-10 (night) — nightly QA (qa)
- **Main:** ec2c004 (run log 2026-11-10b, #129). Only run-log commits since the 2026-11-09 nightly; no `src/`,
  `server/` or `test/` change, so every seeded suite matches last night. PR #16 (QA-1 fix) and PR #8 (M0-06) still
  on `hold`. Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, two lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 129 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 751 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 195 s |
| features | pass (90 matches, 0 errors; no specials, power-ups or events missing) | 328 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death, avg 9.5 turns) | 144 s |
| balance 4 | pass (report) | 176 s |
| balance-gate 2 (CI) | pass | 87 s |
| online | pass | 50 s |
| online-browser | pass | 116 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 8 s |
| browser (static :8123) | pass, no page errors | 48 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass — 8-bot Nimbus, 13 turns, all 4 clients on the server digest | 40 s |
| terrain-embed (not in CI) | pass — no bot embedded | 127 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 34 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 23 s |
| lobby-maplist (not in CI) | **FAIL** — 45px map buttons (QA-12) | 2 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 1 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 1 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 1 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped (QA-22) | 1 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 1 s |
| label-stack (not in CI) | **FAIL** — 12/12 same-tick label pairs overprint (QA-29) | 1 s |
| screen-overflow (not in CI) | **FAIL** — 3 landscape-phone cases lose the title above the top edge (QA-30) | 4 s |
| aim-readout-overlap (not in CI) | **FAIL** — readout under the action bar at 740x360 and 844x390 (QA-31) | 20 s |
| plan-bar-fit (not in CI) | **FAIL** — 3/6 viewports cut an action button or FIRE (QA-32) | 19 s |
| playback-framing 3 (not in CI) | **FAIL** — 578 of 23208 sampled playback frames leave a living bot off screen (QA-34) | 48 s |
| rotate-midmatch (not in CI) | pass | 45 s |
| quit-requeue (not in CI) | pass | 37 s |
| rematch-record (not in CI) | pass | 115 s |
| playback-speed 20 (not in CI) | pass | 221 s |
| help-text (not in CI) | **FAIL** — buff durations (QA-35) | 0 s |
| buff-duration (new, not in CI) | **FAIL** — Rally Beacon active 3 turns, defs 2 (QA-36); Toxin poison ticks 2×10, Botpedia says 3 turns (QA-37) | 0 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 221 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 220 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 81 s |
| qa-playthrough (set 1) | 5/5 reached results, 0 page errors | 306 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below. Headless 60 FFA: Skyla 0/35, Phantom 6/39.
- **UI playthroughs** (`QA_SET=1 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-10`; set 1 last ran 11-07):
  Volt v Magmaw on Ember Pit 390x844 (VICTORY; Magmaw died T6 having taken 0 damage — QA-3; result says 7 turns —
  QA-8), Bulwark v Phantom+Skyla on Frozen Keel 1280x720 (VICTORY, 19 turns), Ricochet v Gravitas on Canopy Ruins
  390x844 (DEFEAT), Warden in a 6p teams game on Temple Crossing 1280x720 (DEFEAT; Skyla and Phantom died T1/T2 with
  0 damage taken — QA-3; only Volt highlighted for the winning Orange team — QA-28), Skyla in a 4p FFA on Neon Alley
  390x844 (DEFEAT). All five reached results with no page errors. Repeats in the screenshots: QA-4 (results Player
  and Died columns off-screen at 390x844), QA-5 (turn label wraps every turn at 390x844), QA-6 (Gravitas off the
  right edge in the Canopy Ruins phone plan view), QA-13 ("You (you)"), QA-15 (Neon Alley phone playback very wide).
  No new visual bug.
- **Exploratory:** read every Botpedia skill and power-up description against `defs.js` and `sim.js`. Skill numbers
  (damage, radius, counts, Pinball +5/bounce, Toxic Bomb 7-tick cap, Static Field / Shockwire / Frost "next turn"
  lengths) all match. Two power-ups do not: added `test/buff-duration.mjs` (applies each buff / contact status
  through `World.applyPowerup` / `transferContact` and counts turns) → QA-36, QA-37.
- **Filed:** QA-36 (P1, gameplay) Rally Beacon lasts 3 turns, defs/Botpedia say 2 (hard-coded `3` in `sim.js`);
  QA-37 (P1, gameplay) Toxin's Poison ticks twice (20), Botpedia says 10/turn for 3 turns. Logs added to QA-1 and
  QA-35.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-11-11 — builder run (producer)
- **Main:** 3e19596 (QA nightly 2026-11-10, #130). Since the last builder run, the only non-doc change is the new
  `test/buff-duration.mjs` (not a CI gate). Re-ran here: npm install, determinism 6, rules, spawns — all pass (37 s).
  Pages deploy for 3e19596 succeeded.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, last update 10-15, waits on H-05). HUMAN_QUEUE unchanged since 10-28, no item DONE; D-7 still
  "no", so M1 (including new gameplay bugs QA-36/QA-37) and the client-ui QA fixes stay parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-11b — builder run (producer)
- **Main:** 4d00afe (run log #131); no code change since the last builder run. npm install, determinism 6, rules,
  spawns — all pass (37 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, waits on H-05). HUMAN_QUEUE unchanged since 10-29, no item DONE; D-7 still "no".
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-11c — builder run (producer)
- **Main:** 2502a97 (run log #132); no code change since the last builder run. npm install, determinism 6, rules,
  spawns — all pass (39 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, waits on H-05). HUMAN_QUEUE unchanged since 10-30, no item DONE; D-7 still "no".
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-11 (night) — nightly QA (qa)
- **Main:** b76427e (run log 2026-11-11c, #133). Only run-log commits since the 2026-11-10 nightly; no `src/`,
  `server/` or `test/` change, so every seeded suite matches last night. PR #16 (QA-1 fix) and PR #8 (M0-06) still
  on `hold`. Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, two lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 120 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 916 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 195 s |
| features | pass (no specials, power-ups or events missing) | 330 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death, avg 9.5 turns) | 137 s |
| balance 4 | pass (report) | 169 s |
| balance-gate 2 (CI) | pass | 80 s |
| online | pass | 50 s |
| online-browser | pass | 83 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 8 s |
| browser (static :8123) | pass, no page errors | 45 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass — 8-bot Nimbus, 15 turns, all clients on the server digest | 46 s |
| terrain-embed (not in CI) | pass — 1104 cleanups, no bot embedded | 126 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 31 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 39 s |
| lobby-maplist (not in CI) | **FAIL** — 45px map buttons, 10px subtitles (QA-12) | 4 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 2 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 2 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 2 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped (QA-22) | 2 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 2 s |
| label-stack (not in CI) | **FAIL** — 12/12 same-tick label pairs overprint (QA-29) | 2 s |
| screen-overflow (not in CI) | **FAIL** — 3 cases lose content above the top edge (QA-30) | 5 s |
| aim-readout-overlap (not in CI) | **FAIL** — 2/6 viewports put the readout on the action bar (QA-31) | 23 s |
| plan-bar-fit (not in CI) | **FAIL** — 3/6 viewports cut an action button or FIRE (QA-32) | 21 s |
| playback-framing 3 (not in CI) | **FAIL** — 578 of 23208 sampled frames leave a living bot off screen (QA-34) | 58 s |
| rotate-midmatch (not in CI) | pass | 49 s |
| quit-requeue (not in CI) | pass | 40 s |
| rematch-record (not in CI) | pass | 160 s |
| playback-speed 20 (not in CI) | pass | 237 s |
| help-text (not in CI) | **FAIL** — buff durations (QA-35) | 0 s |
| buff-duration (not in CI) | **FAIL** — 3 mismatches (QA-36, QA-37) | 0 s |
| overheal-decay (new, not in CI) | **FAIL** — 5/6 checks: Rally overheal decay heals damaged bots to full (QA-38) | 0 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 212 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 211 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 83 s |
| qa-playthrough (set 2) | 5/5 reached results, 0 page errors | 235 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below.
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-11`; set 2 last ran 11-08):
  Magmaw v Ricochet on Magma Works 1280x720 (DEFEAT, 4 turns), Phantom v Warden+Volt on Glacier Fortress 390x844
  (DEFEAT, 12 turns), Gravitas v Skyla on Cloud Steps 1280x720 (DEFEAT, 6 turns), Bulwark in a 4p teams game on
  Nimbus Reach 390x844 (DEFEAT), Volt in a 5p FFA on Skyline Grid 1280x720 ("SHARED WIN" shown to the dead local
  player — QA-24; Skyla died T1 with 0 dealt — QA-3). All five reached results with no page errors. Repeats in the
  screenshots: QA-4 (results Player/Died columns off-screen at 390x844), QA-5 (turn label wraps at 390x844), QA-6
  (two of four bots off-screen in the Nimbus phone plan view), QA-9 (FIRE unreadable on Cloud Steps), QA-10
  (Nova/Kilo nameplates overprint behind the Nimbus results), QA-13 ("You (you)"), QA-15 (Glacier Fortress phone
  playback very wide, bots tiny). No new visual bug.
- **Exploratory:** read the turn-start status code against spec 01/04. Rally overheal "decay" uses
  `Math.max(maxHp, hp - d)`, which heals any bot still carrying overheal back to full HP; `overheal` is never
  cleared by damage, death or the sudden-death revive. Added `test/overheal-decay.mjs` → QA-38. In 80 headless teams
  matches it fired 7 times in 6 matches (122 HP of free healing).
- **Filed:** QA-38 (P1, gameplay, M1) Rally overheal decay heals a damaged bot back to full HP.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-11-12 — builder run (producer)
- **Main:** 8e7dea7 (QA nightly 2026-11-11, #134). Only change since the last builder run is QA's new
  `test/overheal-decay.mjs` (not a CI gate) and task QA-38. npm install, determinism 6, rules, spawns — all pass (49 s).
- **Backlog:** M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1 (P0, PR #16
  `hold`, no update since 10-15, waits on H-05). PRs #8 and #16 still carry `hold` with no new activity. HUMAN_QUEUE
  unchanged since 10-30, no item DONE; D-7 still "no", so M1 (now including QA-36/37/38) stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-12b — builder run (producer)
- **Main:** 84c835b (run log 2026-11-12, #135). No code change since the last builder run. npm install,
  determinism 6, rules, spawns — all pass (50 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, last activity 10-15, waits on H-05). HUMAN_QUEUE unchanged since 10-30, no item DONE;
  D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-12c — builder run (producer)
- **Main:** 41e8e50 (run log 2026-11-12b, #136). No code change since the last builder run. npm install,
  determinism 6, rules, spawns — all pass (64 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, now conflicting with main, last activity 10-15, waits on H-05). HUMAN_QUEUE unchanged
  since 10-30, no item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-12 (night) — nightly QA (qa)
- **Main:** 53d5bbb (run log 2026-11-12c, #137). Only run-log commits since the 2026-11-11 nightly; no `src/`,
  `server/` or `test/` change, so every seeded suite matches last night. PR #16 (QA-1 fix) and PR #8 (M0-06) still
  on `hold`. Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, two or three lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 236 s |
| rules | pass | 2 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1294 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 450 s |
| features | pass (no specials, power-ups or events missing) | 666 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 195 s |
| balance 4 | pass (report) | 227 s |
| balance-gate 2 (CI) | pass | 114 s |
| online | pass | 50 s |
| online-browser | pass | 120 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 11 s |
| browser (static :8123) | pass, no page errors | 58 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass — 8-bot Nimbus, 10 turns, all clients on the server digest | 33 s |
| terrain-embed (not in CI) | pass — 1104 cleanups, no bot embedded | 188 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 48 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 32 s |
| lobby-maplist (not in CI) | **FAIL** — 45px map buttons, 10px subtitles (QA-12) | 5 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 2 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 2 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 3 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped (QA-22) | 2 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 3 s |
| label-stack (not in CI) | **FAIL** — 12/12 same-tick label pairs overprint (QA-29) | 2 s |
| screen-overflow (not in CI) | **FAIL** — 3 cases lose content above the top edge (QA-30) | 7 s |
| aim-readout-overlap (not in CI) | **FAIL** — 2/6 viewports put the readout on the action bar (QA-31) | 26 s |
| plan-bar-fit (not in CI) | **FAIL** — 3/6 viewports cut an action button or FIRE (QA-32) | 23 s |
| playback-framing 3 (not in CI) | **FAIL** — 578 of 23208 sampled frames leave a living bot off screen (QA-34) | 62 s |
| rotate-midmatch (not in CI) | pass | 45 s |
| quit-requeue (not in CI) | pass | 39 s |
| rematch-record (not in CI) | pass | 152 s |
| playback-speed 20 (not in CI) | pass | 262 s |
| help-text (not in CI) | **FAIL** — buff durations (QA-35) | 0 s |
| buff-duration (not in CI) | **FAIL** — 3 mismatches (QA-36, QA-37) | 0 s |
| overheal-decay (not in CI) | **FAIL** — Rally overheal decay heals damaged bots (QA-38) | 0 s |
| sd-mines (new, not in CI) | **FAIL** — 4/4: a mine planted before Sudden Death hits the bot revived on its pad (QA-39) | 0 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 228 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 232 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 88 s |
| qa-playthrough (set 3) | 5/5 reached results, 0 page errors | 290 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below.
- **UI playthroughs** (`QA_SET=3 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-12`; set 3 last ran 11-09):
  Skyla v Phantom on Canopy Ruins 1280x720 (DEFEAT), Gravitas v Volt+Warden on Skyline Grid 390x844 (DEFEAT),
  Ricochet in a 4p teams game on Glacier Fortress 1280x720 (VICTORY), Magmaw v Bulwark on Cloud Steps 390x844
  (DEFEAT), Phantom in a 6p FFA on Magma Works 1280x720 (DEFEAT). All five reached results with no page errors.
  Repeats in the screenshots: QA-3 (Kilo/Magmaw died T1 with 0 dealt, 0 taken on Glacier Fortress), QA-4 (results
  Player/Died columns off-screen at 390x844), QA-5 (turn label wraps at 390x844), QA-9 (SKIP near-invisible on
  Cloud Steps), QA-10 + QA-23 (your nameplate drawn through Kilo's row of the Glacier results table), QA-15 (Skyline
  Grid phone playback: bots in the bottom 15%), QA-21 ("Repair Kit" label over Juno's nameplate), QA-25 (square smoke
  puffs on Canopy Ruins and Cloud Steps). No new visual bug.
- **Exploratory:** read the hazard code against spec 06. `enterSuddenDeath()` clears power-ups, walls, fields and
  patches but not timed mines, and mine contact/projectile checks only test `settings.hazards`, so mines stay armed
  in Sudden Death; the revive puts bots back on their pads, where a timed mine can sit (6 of 60 hard matches on
  Canopy Ruins / Temple Crossing had a live mine within 1.2 of a pad at some turn end). Added `test/sd-mines.mjs`
  → QA-39. Also: Molten Slam's `patch` event says `w: 3` for a 4-wide patch, and the painted `molten_patch` fx
  expires after 6 s (dormant until the VFX sheet lands) → QA-40.
- **Filed:** QA-39 (P1, gameplay, M1) Spike mines stay armed in Sudden Death; QA-40 (P3, gameplay, M1) Molten
  Slam patch event width / painted patch lifetime.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-11-13 — builder run (producer)
- **Main:** 5b604f8 (QA nightly 2026-11-12, #138). No `src/` or `server/` change since the last builder run
  (the nightly added only `test/sd-mines.mjs`, QA-39, QA-40). npm install, determinism 6, rules, spawns — all pass (54 s).
- **Backlog:** M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1 (P0, PR #16
  `hold`, last activity 10-15, waits on H-05). HUMAN_QUEUE unchanged since 10-30, no item DONE; D-7 still "no", so
  M1 (now 45 todo tasks incl. QA-39/QA-40) stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-13b — builder run (producer)
- **Main:** c068bd5 (run log 2026-11-13, #139). No `src/` or `server/` change since the last builder run.
  npm install, determinism 6, rules, spawns — all pass (38 s).
- **Backlog:** M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1 (P0, PR #16
  `hold`, last activity 10-15, waits on H-05). HUMAN_QUEUE unchanged since 10-31, no item DONE; D-7 still "no", so
  M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-13 (night) — nightly QA (qa)
- **Main:** b3079b3 (run log 2026-11-13b, #140). Only run-log commits since the 2026-11-12 nightly; no `src/`,
  `server/` or `test/` change, so every seeded suite matches last night. PR #16 (QA-1 fix) and PR #8 (M0-06) still
  on `hold`. Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, two or three lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 126 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 805 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 236 s |
| features | pass (no specials, power-ups or events missing) | 353 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 144 s |
| balance 4 | pass (report) | 185 s |
| balance-gate 2 (CI) | pass | 98 s |
| online | pass | 50 s |
| online-browser | pass | 92 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 10 s |
| browser (static :8123) | pass, no page errors | 53 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL** — 8-bot Nimbus, 15 turns: all 4 clients leave the server digest from turn 3 (QA-1; random AI roster, passed 11-09..11-12, failed 11-08) | 108 s |
| terrain-embed (not in CI) | pass — 1104 cleanups, no bot embedded | 135 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 43 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 26 s |
| lobby-maplist (not in CI) | **FAIL** — 45px map buttons, 10px subtitles (QA-12) | 4 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 2 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 2 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 3 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped (QA-22) | 1 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 3 s |
| label-stack (not in CI) | **FAIL** — 12/12 same-tick label pairs overprint (QA-29) | 2 s |
| screen-overflow (not in CI) | **FAIL** — 3 cases lose content above the top edge (QA-30) | 6 s |
| aim-readout-overlap (not in CI) | **FAIL** — 2/6 viewports put the readout on the action bar (QA-31) | 23 s |
| plan-bar-fit (not in CI) | **FAIL** — 3/6 viewports cut an action button or FIRE (QA-32) | 21 s |
| playback-framing 3 (not in CI) | **FAIL** — 578 of 23208 sampled frames leave a living bot off screen (QA-34) | 50 s |
| rotate-midmatch (not in CI) | pass | 48 s |
| quit-requeue (not in CI) | pass | 37 s |
| rematch-record (not in CI) | pass | 102 s |
| playback-speed 20 (not in CI) | pass | 223 s |
| help-text (not in CI) | **FAIL** — buff durations (QA-35) | 0 s |
| buff-duration (not in CI) | **FAIL** — 3 mismatches (QA-36, QA-37) | 0 s |
| overheal-decay (not in CI) | **FAIL** — Rally overheal decay heals damaged bots (QA-38) | 0 s |
| sd-mines (not in CI) | **FAIL** — 4/4 (QA-39) | 0 s |
| gale-powerup (new, not in CI) | **FAIL** — 11/144 Gale slides leave a power-up hovering over the kill floor (QA-41) | 0 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 238 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 226 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 108 s |
| qa-playthrough (set 1) | 5/5 reached results, 0 page errors | 332 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below.
- **UI playthroughs** (`QA_SET=1 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-13`; set 1 last ran 11-10):
  Volt v Magmaw on Ember Pit 390x844 (VICTORY), Bulwark v Phantom+Skyla on Frozen Keel 1280x720 (DEFEAT), Ricochet
  v Gravitas on Canopy Ruins 390x844 (DEFEAT), Warden in a 6p teams game on Temple Crossing 1280x720 (VICTORY),
  Skyla in a 4p FFA on Neon Alley 390x844 (VICTORY). All five reached results with no page errors. Repeats in the
  screenshots: QA-3 (Kilo/Skyla died T1 with 0 dealt on Temple Crossing), QA-4 (results Player/Died columns
  off-screen at 390x844), QA-5 (turn label wraps at 390x844), QA-13 ("You (you)" in roster and results), QA-14
  ("AIR STRIKE" text near-invisible over the Neon Alley billboard), QA-15 (Ember Pit phone playback: bots in the
  bottom 15%, volcano painting fills the rest), QA-23 (Temple Crossing results table see-through), QA-27 (Volt wins
  Ember Pit with 0 dealt, 0 KOs), QA-28 (team win lists dead blue teammates as 0-HP losers). No new visual bug.
- **Exploratory:** read Skyla's Gale Shot against specs 03/04. The power-up slide calls `dropToGround`, which stops
  0.6 above the kill floor when there is no terrain under the new x, so a power-up slid off a ledge hovers over the
  water/void, uncollectable, holding a field slot until it expires (11 of 144 spawn x direction slides; 0 in 60
  hard AI matches with Skyla, so mostly a human-play bug). Added `test/gale-powerup.mjs` → QA-41. Also checked
  whether Ember Pit's rising lava drowns power-ups or spawns them under the surface: 20 seeds x 24 turns, none (the
  low spawn points sit on the flanks at y ~8.7; lava reaches them only after turn 32).
- **Filed:** QA-41 (P3, gameplay, M1) Gale Shot slides a power-up off a ledge to hover over the kill floor.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, online-8p failed tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-11-14 — builder run (producer)
- **Main:** 3a35be8 (QA nightly 2026-11-13, #141). No `src/` or `server/` change since the last builder run.
  npm install, determinism 6, rules, spawns — all pass (38 s).
- **Backlog:** M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1 (P0, PR #16
  `hold`, last activity 10-15, waits on H-05). HUMAN_QUEUE unchanged since 10-31, no item DONE; D-7 still "no", so
  M1 stays parked (QA-41 filed last night joins the parked M1 list).
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-14b — builder run (producer)
- **Main:** 81c4826 (run log 2026-11-14, #142). No `src/` or `server/` change since the last builder run.
  npm install, determinism 6, rules, spawns — all pass (37 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, last activity 10-15, waits on H-05). HUMAN_QUEUE unchanged since 11-01 (last edit), no item
  DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-14c — builder run (producer)
- **Main:** 9151c5a (run log 2026-11-14b, #143). No `src/` or `server/` change since the last builder run.
  npm install, determinism 6, rules, spawns — all pass (36 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, last activity 10-15, waits on H-05). HUMAN_QUEUE unchanged since 11-01, no item DONE; D-7
  still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-14 (night) — nightly QA (qa)
- **Main:** af91391 (run log 2026-11-14c, #144). Only run-log commits since the 2026-11-13 nightly; no `src/`,
  `server/` or `test/` change, so every seeded suite matches last night. PR #16 (QA-1 fix) and PR #8 (M0-06) still
  on `hold`. Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three lanes in parallel, so wall times include heavy contention — determinism and stress ran
  about 2-3x slower than last night for that reason, not a perf regression):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 427 s |
| rules | pass | 2 s |
| spawns | pass | 1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1732 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 597 s |
| features | pass (no specials, power-ups or events missing) | 592 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death, avg 9.5 turns) | 174 s |
| balance 4 | pass (report) | 201 s |
| balance-gate 2 (CI) | pass | 99 s |
| online | pass | 50 s |
| online-browser | pass | 142 s |
| online-maps | pass | 7 s |
| online-settings-layout | pass | 12 s |
| browser (static :8123) | pass, no page errors | 63 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL** — 8-bot Nimbus, 9 turns: all 4 clients leave the server digest from turn 4 (QA-1) | 73 s |
| terrain-embed (not in CI) | pass — 1104 cleanups, no bot embedded | 167 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 40 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 29 s |
| lobby-maplist (not in CI) | **FAIL** — 45px map buttons, 10px subtitles (QA-12) | 4 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 3 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 3 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 3 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped (QA-22) | 3 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 3 s |
| label-stack (not in CI) | **FAIL** — 12/12 same-tick label pairs overprint (QA-29) | 2 s |
| screen-overflow (not in CI) | **FAIL** — 3 cases lose content above the top edge (QA-30) | 6 s |
| aim-readout-overlap (not in CI) | **FAIL** — 2/6 viewports put the readout on the action bar (QA-31) | 25 s |
| plan-bar-fit (not in CI) | **FAIL** — 3/6 viewports cut an action button or FIRE (QA-32) | 22 s |
| playback-framing 3 (not in CI) | **FAIL** — 578 of 23208 sampled frames leave a living bot off screen (QA-34) | 74 s |
| rotate-midmatch (not in CI) | pass | 48 s |
| quit-requeue (not in CI) | pass | 41 s |
| rematch-record (not in CI) | pass | 212 s |
| playback-speed 20 (not in CI) | pass | 468 s |
| help-text (not in CI) | **FAIL** — buff durations (QA-35) | 0 s |
| buff-duration (not in CI) | **FAIL** — 3 mismatches (QA-36, QA-37) | 0 s |
| overheal-decay (not in CI) | **FAIL** — 5 checks (QA-38) | 0 s |
| sd-mines (not in CI) | **FAIL** — 4/4 (QA-39) | 0 s |
| gale-powerup (not in CI) | **FAIL** — 11/144 Gale slides leave a power-up over the kill floor (QA-41) | 0 s |
| repair-overheal (new, not in CI) | **FAIL** — 2/4: Repair Kit cuts an overhealed bot to max HP (QA-42) | 0 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 249 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 246 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 100 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below.
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-14`; set 2 last ran 11-11):
  Magmaw v Ricochet on Magma Works 1280x720 (DEFEAT), Phantom v Warden+Volt on Glacier Fortress 390x844 (DEFEAT),
  Gravitas v Skyla on Cloud Steps 1280x720 (VICTORY), Bulwark in a 4p teams game on Nimbus Reach 390x844 (DEFEAT),
  Volt in a 5p FFA on Skyline Grid 1280x720 (DEFEAT). All five reached results with no page errors. Repeats in the
  screenshots: QA-3 (Skyla died T1 and Gravitas T3 on Skyline Grid with 0 taken), QA-4 (results Player/Died columns
  off-screen at 390x844), QA-5 (turn label wraps at 390x844), QA-7 (roster covers Nova's nameplate on Cloud Steps),
  QA-9 (SKIP/FIRE washed out on Cloud Steps and Nimbus), QA-10 (Juno/You nameplates overlap on Nimbus), QA-13
  ("You (you)"), QA-18 (callout cut at the right edge on Glacier Fortress phone). No new visual bug.
- **Exploratory:** read `applyPowerup` against spec 04. Repair Kit does `hp = min(maxHp, hp + 40)`, so a bot still
  carrying Rally overheal (up to max+20) that picks it up drops to max HP — a heal that takes HP away. Added
  `test/repair-overheal.mjs` → QA-42. 0 of 19 Repair pickups in 40 hard-AI 4-bot teams matches (powerups high,
  seeds 7000–7039) happened while overhealed, so mostly a human-play bug.
- **Filed:** QA-42 (P3, gameplay, M1) Repair Kit cuts an overhealed bot's HP back to max.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, online-8p failed tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-11-15 — builder run (producer)
- **Main:** 4626a42 (QA nightly 2026-11-14, #145). Only a new non-CI test and task file since the last builder run;
  no `src/` or `server/` change. npm install, determinism 6, rules, spawns — all pass (36 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, no activity since 10-15, waits on H-05). HUMAN_QUEUE unchanged since 11-01, no item DONE; D-7
  still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-15b — builder run (producer)
- **Main:** 482f268 (run log 2026-11-15, #146). No code change since the last builder run. npm install,
  determinism 6, rules, spawns — all pass (36 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, no activity since 10-15, waits on H-05). HUMAN_QUEUE unchanged since 11-02, no item DONE; D-7
  still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-15c — builder run (producer)
- **Main:** 9dc0664 (run log 2026-11-15b, #147). No code change since the last builder run. npm install,
  determinism 6, rules, spawns — all pass (43 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, no activity since 10-15, waits on H-05). HUMAN_QUEUE unchanged since 11-02, no item DONE; D-7
  still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-15 (night) — nightly QA (qa)
- **Main:** 5ba9a7f (run log 2026-11-15c, #148). Since the 2026-11-14 nightly only run-log commits and the new
  non-CI `test/repair-overheal.mjs`; no `src/` or `server/` change, so every seeded suite matches last night.
  PR #16 (QA-1 fix) and PR #8 (M0-06) still on `hold`. Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three to four lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 218 s |
| rules | pass | 1 s |
| spawns | pass | 1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1347 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 364 s |
| features | pass (no specials, power-ups or events missing) | 612 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death, avg 9.5 turns) | 288 s |
| balance 4 | pass (report) | 317 s |
| balance-gate 2 (CI) | pass | 152 s |
| online | pass | 50 s |
| online-browser | pass | 119 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 12 s |
| browser (static :8123) | pass, no page errors | 56 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL** — 8-bot Nimbus: all 4 clients leave the server digest from turn 4 (QA-1) | 78 s |
| terrain-embed (not in CI) | pass — 1104 cleanups, no bot embedded | 255 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 80 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 25 s |
| lobby-maplist (not in CI) | **FAIL** — 45px map buttons, 10px subtitles (QA-12) | 3 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 3 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 2 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 2 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped (QA-22) | 2 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 3 s |
| label-stack (not in CI) | **FAIL** — 12/12 same-tick label pairs overprint (QA-29) | 2 s |
| screen-overflow (not in CI) | **FAIL** — 3 cases lose content above the top edge (QA-30) | 5 s |
| aim-readout-overlap (not in CI) | **FAIL** — 2/6 viewports put the readout on the action bar (QA-31) | 24 s |
| plan-bar-fit (not in CI) | **FAIL** — 3/6 viewports cut an action button or FIRE (QA-32) | 21 s |
| playback-framing 3 (not in CI) | **FAIL** — 578 of 23208 sampled frames leave a living bot off screen (QA-34) | 69 s |
| rotate-midmatch (not in CI) | pass | 45 s |
| quit-requeue (not in CI) | pass | 41 s |
| rematch-record (not in CI) | pass | 119 s |
| playback-speed 20 (not in CI) | pass | 308 s |
| help-text (not in CI) | **FAIL** — buff durations (QA-35) | 0 s |
| buff-duration (not in CI) | **FAIL** — 3 mismatches (QA-36, QA-37) | 0 s |
| overheal-decay (not in CI) | **FAIL** — 5 checks (QA-38) | 0 s |
| sd-mines (not in CI) | **FAIL** — 4/4 (QA-39) | 0 s |
| gale-powerup (not in CI) | **FAIL** — 11/144 Gale slides leave a power-up over the kill floor (QA-41) | 1 s |
| repair-overheal (not in CI) | **FAIL** — 2/4 (QA-42) | 0 s |
| magmaw-lava (new, not in CI) | **FAIL** — 1/6: Magmaw dies on lava the turn after a surf (QA-43) | 0 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 259 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 336 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 84 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below.
- **UI playthroughs** (`QA_SET=3 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-15`; set 3 last ran 11-12):
  Skyla v Phantom on Canopy Ruins 1280x720 (VICTORY), Gravitas v Volt+Warden on Skyline Grid 390x844 (DEFEAT),
  Ricochet in a 4p teams game on Glacier Fortress 1280x720 (DEFEAT), Magmaw v Bulwark on Cloud Steps 390x844
  (DEFEAT), Phantom in a 6p FFA on Magma Works 1280x720 (DEFEAT). All five reached results with no page errors.
  Repeats in the screenshots: QA-4 (results Player/Died columns off-screen at 390x844), QA-5 (turn label wraps at
  390x844), QA-6 (phone plan view on Skyline Grid shows no enemy), QA-7 (roster covers Nova on Magma Works), QA-10
  (Juno's nameplate over "You" on Glacier Fortress), QA-13 ("You (you)"), QA-25 (square smoke puffs on Canopy Ruins
  and Glacier Fortress), QA-29 ("Mira KCOzzy KO" on Magma Works). No new visual bug.
- **Exploratory:** read the kill-floor branch of `World.step` against specs 03/06. Magmaw's surf sets
  `lavaImmune = 2` and only surfs while `lavaImmune <= 0`, so the first lava contact on the turn after a surf
  kills — the passive text promises "Survives the first lava contact each turn" and spec 06 calls it "2 turns of
  lava immunity". Added `test/magmaw-lava.mjs` → QA-43.
- **Filed:** QA-43 (P1, gameplay, M1) Magmaw survives lava only every other turn, but its passive says each turn.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, online-8p failed tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-11-16 — builder run (producer)
- **Main:** 36315d7 (QA nightly 2026-11-15, #149). No `src/` or `server/` change since the last builder run.
  npm install, determinism 6, rules, spawns — all pass (36 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, no activity since 10-15, waits on H-05). HUMAN_QUEUE unchanged since 11-03, no item DONE; D-7
  still "no", so M1 (incl. QA-43 filed last night) stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-16b — builder run (producer)
- **Main:** 565dae9 (run log 2026-11-16, #150). No `src/` or `server/` change since the last builder run.
  npm install, determinism 6, rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, no activity since 10-15, waits on H-05). HUMAN_QUEUE unchanged since 11-03, no item DONE; D-7
  still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-16c — builder run (producer)
- **Main:** fdb94db (run log 2026-11-16b, #151). No `src/` or `server/` change since the last builder run.
  npm install, determinism 6, rules, spawns — all pass (49 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, no activity since 10-15, waits on H-05). HUMAN_QUEUE unchanged since 11-03, no item DONE; D-7
  still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-16 (night) — nightly QA (qa)
- **Main:** 0e69100 (run log 2026-11-16c, #152). Since the 2026-11-15 nightly only run-log commits; no `src/`,
  `server/` or test change, so every seeded suite matches last night. PR #16 (QA-1 fix) and PR #8 (M0-06) still on
  `hold`. Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 225 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1210 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 361 s |
| features | pass (no specials, power-ups or events missing) | 627 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death, avg 9.5 turns) | 210 s |
| balance 4 | pass (report) | 194 s |
| balance-gate 2 (CI) | pass | 92 s |
| online | pass | 49 s |
| online-browser | pass | 125 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 10 s |
| browser (static :8123) | pass, no page errors | 54 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | pass tonight — 8-bot Nimbus, 13 turns, all 4 clients digest-identical (failed last night; QA-1 is intermittent) | 42 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 65 s |
| terrain-embed (not in CI) | pass — 1104 cleanups, no bot embedded | 211 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 25 s |
| lobby-maplist (not in CI) | **FAIL** — 45px map buttons, 10px subtitles (QA-12) | 2 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 1 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 2 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped (QA-22) | 1 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 2 s |
| label-stack (not in CI) | **FAIL** — 12/12 same-tick label pairs overprint (QA-29) | 1 s |
| screen-overflow (not in CI) | **FAIL** — 3 cases lose content above the top edge (QA-30) | 4 s |
| aim-readout-overlap (not in CI) | **FAIL** — 2/6 viewports put the readout on the action bar (QA-31) | 23 s |
| plan-bar-fit (not in CI) | **FAIL** — 3/6 viewports cut an action button or FIRE (QA-32) | 21 s |
| playback-framing 3 (not in CI) | **FAIL** — 578 of 23208 sampled frames leave a living bot off screen (QA-34) | 53 s |
| rotate-midmatch (not in CI) | pass | 46 s |
| quit-requeue (not in CI) | pass | 40 s |
| help-text (not in CI) | **FAIL** — buff durations (QA-35) | 0 s |
| buff-duration (not in CI) | **FAIL** — 3 mismatches (QA-36, QA-37) | 0 s |
| overheal-decay (not in CI) | **FAIL** — 5 checks (QA-38) | 0 s |
| sd-mines (not in CI) | **FAIL** — 4/4 (QA-39) | 0 s |
| gale-powerup (not in CI) | **FAIL** — 11/144 Gale slides leave a power-up over the kill floor (QA-41) | 0 s |
| repair-overheal (not in CI) | **FAIL** — 2/4 (QA-42) | 0 s |
| magmaw-lava (not in CI) | **FAIL** — 1/6 (QA-43) | 0 s |
| powerup-desc (new, not in CI) | **FAIL** — 3/3 statuses a power-up clears are missing from its text (QA-44) | 0 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 241 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 219 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 163 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main. rematch-record and
  playback-speed 20 were skipped tonight (no client change since they last passed on 11-15).
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins).
- **UI playthroughs** (`QA_SET=1 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-16`; set 1 last ran 11-13):
  Volt v Magmaw on Ember Pit 390x844 (DEFEAT), Bulwark v Phantom+Skyla on Frozen Keel 1280x720 (VICTORY), Ricochet v
  Gravitas on Canopy Ruins 390x844 (DEFEAT), Warden in a 6p teams game on Temple Crossing 1280x720 (DEFEAT), Skyla in
  a 4p FFA on Neon Alley 390x844 (DEFEAT). All five reached results with no page errors (298 s).
  Repeats in the screenshots: QA-4 (results Player/Died columns off-screen at 390x844, 3/3 phone matches), QA-5 (turn
  label wraps at 390x844), QA-13 ("You (you)" in the roster), QA-17 ("You KO"), QA-21/QA-16 ("SHOCKED -30" over
  Mira's HP chip on Temple Crossing), QA-22 (Neon Alley plan T5: right-edge nameplate cut to "J"), QA-25 (square
  smoke puffs on Temple Crossing). No new visual bug.
- **Exploratory:** read `applyPowerup` against spec 04 and the in-game power-up text. Repair Kit also clears Poison
  and Burn and Overclock also clears Shocked (both in spec 04), but `POWERUPS.*.desc` — the Botpedia and HUD text —
  says neither. Added `test/powerup-desc.mjs` → QA-44.
- **Filed:** QA-44 (P3, client-ui, M1) Repair Kit and Overclock text hide that they clear Poison/Burn and Shocked.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30; online-8p happened to pass tonight), unchanged;
  waiting on Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-11-17 — builder run (producer)
- **Main:** 648f227 (QA nightly 2026-11-16, #153). No `src/` or `server/` change since the last builder run.
  npm install, determinism 6, rules, spawns — all pass (36 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, no activity since 10-15, waits on H-05). HUMAN_QUEUE unchanged since 11-04, no item DONE; D-7
  still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-17b — builder run (producer)
- **Main:** 318d6fe (run log 2026-11-17, #154). No `src/` or `server/` change since the last builder run.
  npm install, determinism 6, rules, spawns — all pass (44 s). Latest Pages deploy on main green.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, no activity since 10-15, waits on H-05). HUMAN_QUEUE unchanged since 11-04, no item DONE; D-7
  still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-17c — builder run (producer)
- **Main:** 334767c (run log 2026-11-17b, #155). No `src/` or `server/` change since the last builder run.
  npm install, determinism 6, rules, spawns — all pass (44 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, no activity since 10-15, waits on H-05). HUMAN_QUEUE unchanged, no item DONE; D-7 still "no",
  so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-17 (night) — nightly QA (qa)
- **Main:** 7c7bec9 (run log 2026-11-17c, #156). Since the 2026-11-16 nightly only run-log commits; no `src/`,
  `server/` or test change, so every seeded suite matches last night. PR #16 (QA-1 fix) and PR #8 (M0-06) still on
  `hold`. Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 197 s |
| rules | pass | 0 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1076 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 271 s |
| features | pass (no specials, power-ups or events missing) | 544 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death, avg 9.5 turns) | 128 s |
| balance 4 | pass (report) | 152 s |
| balance-gate 2 (CI) | pass | 72 s |
| online | pass | 51 s |
| online-browser | pass | 75 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 7 s |
| browser (static :8123) | pass, no page errors | 50 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass — 8-bot Nimbus, 14 turns, all 4 clients digest-identical | 44 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 53 s |
| terrain-embed (not in CI) | pass — 1104 cleanups, no bot embedded | 195 s |
| turn-count (not in CI) | **FAIL** — 19/19 turn-cap wins off by one (QA-8) | 38 s |
| lobby-maplist (not in CI) | **FAIL** — 45px map buttons, 10px subtitles (QA-12) | 2 s |
| callout-fit (not in CI) | **FAIL** — 96 callouts, 160 problems (QA-19) | 2 s |
| label-tag-overlap (not in CI) | **FAIL** — 10/10 labels cover the nameplate (QA-21, QA-16) | 2 s |
| nameplate-edge (not in CI) | **FAIL** — 29 pad nameplates clipped (QA-22) | 1 s |
| callout-nameplate (not in CI) | **FAIL** — 32/32 special callouts cover the caster's nameplate (QA-26) | 2 s |
| label-stack (not in CI) | **FAIL** — 12/12 same-tick label pairs overprint (QA-29) | 1 s |
| screen-overflow (not in CI) | **FAIL** — 3 cases lose content above the top edge (QA-30) | 4 s |
| aim-readout-overlap (not in CI) | **FAIL** — 2/6 viewports put the readout on the action bar (QA-31) | 21 s |
| plan-bar-fit (not in CI) | **FAIL** — 3/6 viewports cut an action button or FIRE (QA-32) | 19 s |
| playback-framing 3 (not in CI) | **FAIL** — 578 of 23208 sampled frames leave a living bot off screen (QA-34) | 46 s |
| rotate-midmatch (not in CI) | pass | 46 s |
| quit-requeue (not in CI) | pass | 38 s |
| help-text (not in CI) | **FAIL** — buff durations (QA-35) | 0 s |
| buff-duration (not in CI) | **FAIL** — 3 mismatches (QA-36, QA-37) | 0 s |
| overheal-decay (not in CI) | **FAIL** — 5 checks (QA-38) | 0 s |
| sd-mines (not in CI) | **FAIL** — 4/4 (QA-39) | 0 s |
| gale-powerup (not in CI) | **FAIL** — 11/144 Gale slides leave a power-up over the kill floor (QA-41) | 0 s |
| repair-overheal (not in CI) | **FAIL** — 2/4 (QA-42) | 1 s |
| magmaw-lava (not in CI) | **FAIL** — 1/6 (QA-43) | 0 s |
| powerup-desc (not in CI) | **FAIL** — 3/3 (QA-44) | 0 s |
| static-field-linger (new, not in CI) | **FAIL** — 1/3: the field shocks only at its first cleanup (QA-45) | 0 s |
| ai-selfkill 1 (report) | 58 undamaged self-eliminations in 280 hard 1v1s (20.7%, unchanged) — QA-3 | 195 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 186 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates of the winning team — QA-28 | 128 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main. rematch-record and
  playback-speed 20 were skipped tonight (no client change since they last passed on 11-15).
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins).
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-17`; set 2 last ran 11-14):
  Magmaw v Ricochet on Magma Works 1280x720 (DEFEAT), Phantom v Warden+Volt on Glacier Fortress 390x844 (SHARED WIN,
  all three died on T4), Gravitas v Skyla on Cloud Steps 1280x720 (VICTORY, T3), Bulwark in a 4p teams game on Nimbus
  Reach 390x844 (DEFEAT), Volt in a 5p FFA on Skyline Grid 1280x720 (DEFEAT). All five reached results with no page
  errors (180 s). Repeats in the screenshots: QA-5 (turn label wraps at 390x844, 2/2 phone matches), QA-4 (results
  Player/Died columns off-screen on Glacier Fortress), QA-13 ("You (you)"), QA-24 (SHARED WIN for a player who died),
  QA-25 (square smoke puffs, Magma Works and Cloud Steps), QA-26 (Molten Slam pill over Magmaw's nameplate), QA-34
  (Cloud Steps T2: Gravitas cut at the top edge with no terrain in frame), QA-18 (Nimbus plan T5: "REA…" cut at the
  right edge), QA-27 (Skyla rung out with 72 damage taken, Gravitas 0 KOs), QA-3 (bots dying with 0 damage taken).
  No new visual bug.
- **Exploratory:** read the Static Field code against specs 02/03/06. `impact()` leaves a field with `turns: 2`, which
  the renderer draws for the whole next turn, but `endTurn()` applies Shocked only once (`f.applied`), so the field is
  inert on its second turn. Added `test/static-field-linger.mjs` → QA-45.
- **Filed:** QA-45 (P1, gameplay, M1) Static Field stays on the map for a second turn but never shocks anyone then.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30; online-8p passed tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-11-18 — builder run (producer)
- **Main:** f05f23e (QA nightly 2026-11-17, #157). No `src/` or `server/` change since the last builder run.
  npm install, determinism 6, rules, spawns — all pass (34 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, no activity since 10-15, waits on H-05). HUMAN_QUEUE unchanged, no item DONE; D-7 still "no",
  so M1 stays parked. QA-45 (filed last night) is M1, so it waits too.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-18b — builder run (producer)
- **Main:** 65b5222 (run log 2026-11-18, #158). No `src/` or `server/` change since the last builder run.
  npm install, determinism 6, rules, spawns — all pass (43 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, no activity since 10-15, waits on H-05). HUMAN_QUEUE unchanged, no item DONE; D-7 still "no",
  so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-18c — builder run (producer)
- **Main:** eddada5 (run log 2026-11-18b, #159). No `src/` or `server/` change since the last builder run.
  npm install, determinism 6, rules, spawns — all pass (55 s).
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, no activity since 10-15, waits on H-05). HUMAN_QUEUE unchanged, no item DONE; D-7 still "no",
  so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-18 (night) — nightly QA (qa)
- **Main:** eed94c7 (run log 2026-11-18c, #160). Since the 2026-11-17 nightly only run-log/QA-doc commits; no `src/`,
  `server/` or gate change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 183 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 967 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 305 s |
| features | pass (no specials, power-ups or events missing) | 510 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 216 s |
| balance 4 | pass (report) | 180 s |
| balance-gate 2 (CI) | pass | 74 s |
| online | pass | 49 s |
| online-browser | pass | 92 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 10 s |
| browser (static :8123) | pass, no page errors | 52 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass — 8-bot Nimbus, 10 turns, all 4 clients digest-identical | 36 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 49 s |
| terrain-embed (not in CI) | pass — no bot embedded | 115 s |
| rematch-record / rotate-midmatch / quit-requeue (not in CI) | pass | 118 / 48 / 37 s |
| turn-count (not in CI) | **FAIL** — 19/19 (QA-8) | 23 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–2 s each |
| screen-overflow / aim-readout-overlap / plan-bar-fit (not in CI) | **FAIL**, unchanged — 3 cases / 2 of 6 / 3 of 6 (QA-30, 31, 32) | 4 / 21 / 19 s |
| playback-framing 3 (not in CI) | **FAIL** — 578 of 23208 frames (QA-34) | 41 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| **preview-fidelity 6 (new, not in CI)** | **FAIL** — 20/330 jump guides off by > 0.6 u, 7 with the wrong fate; 0/275 missiles (QA-46) | 1 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 193 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 193 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 teammates — QA-28 | 68 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins).
- **UI playthroughs** (`QA_SET=3 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-18`; set 3 last ran 11-15; four
  screenshots kept as JPEG): Skyla v Phantom on Canopy Ruins 1280x720 (VICTORY), Gravitas v Volt+Warden on Skyline
  Grid 390x844 (SHARED WIN for Nova+Juno, both dead T17), Ricochet in a 4p teams game on Glacier Fortress 1280x720
  (DEFEAT T2), Magmaw v Bulwark on Cloud Steps 390x844 (SHARED WIN, both died T5), Phantom in a 6p FFA on Magma Works
  1280x720 (DEFEAT). All five reached results with no page errors (262 s). Repeats in the screenshots: QA-5 (turn
  label wraps, 2/2 phone matches), QA-4 (results Player/Died columns off-screen at 390x844), QA-13 ("You (you)"),
  QA-24 (red SHARED WIN for the loser), QA-8 ("18 turns" when the last death was T17), QA-25 (square smoke puffs,
  Canopy Ruins and Glacier Fortress), QA-26 (Static Field pill over the nameplate), QA-29 ("Juno KONova KO" run
  together, Magma Works T6), QA-15 (portrait playback camera leaves the top 3/4 empty), QA-6 (Cloud Steps phone plan:
  enemy off screen), QA-3 (Skyla and Ricochet eliminated with 0 damage taken). No new visual bug.
- **Exploratory:** wrote `test/preview-fidelity.mjs`, comparing `World.previewAction` (the player's aim guide and the
  AI planner's look-ahead) with the real resolve for 330 jumps and 275 missiles over every map x bot. Missiles are
  exact; jumps diverge in three ways (early stop at speed < 3 then a slide off the ledge, no `landAfterWrap` on looped
  maps, a different slope contact response). 7 guides show a safe landing for a bot that dies or vice versa. Traced
  frame by frame → QA-46. This is also a root cause behind QA-3.
- **Filed:** QA-46 (P1, gameplay, M1) Jump guide and AI look-ahead show a safe landing for jumps that end in the pit.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30; online-8p passed tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-11-19 — builder run (producer)
- **Main:** 2afd18c (QA nightly 2026-11-18, #161). Only QA docs and a new non-CI test (`test/preview-fidelity.mjs`)
  since the last builder run; no `src/`, `server/` or gate change. npm install, determinism 6 (38 s), rules, spawns,
  online (49 s), features (352 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06), QA-1
  (P0, PR #16 `hold`, no activity since 10-15, waits on H-05). HUMAN_QUEUE unchanged, no item DONE; D-7 still "no",
  so M1 (now incl. QA-46) stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-19b — builder run (producer)
- **Main:** ca93595 (run log 2026-11-19, #162). No code change since the last builder run. npm install,
  determinism 6 (40 s), rules (1 s), spawns (0 s), online (49 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, last activity 10-15, waits on H-05). No HUMAN_QUEUE item marked DONE; D-7 still "no",
  so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-19c — builder run (producer)
- **Main:** 8a1abe1 (run log 2026-11-19b, #163). No code change since the last builder run. npm install,
  determinism 6 (43 s), rules (1 s), spawns (0 s), online (49 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, last activity 10-15, waits on H-05). No HUMAN_QUEUE item marked DONE; D-7 still "no",
  so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-19 (night) — nightly QA (qa)
- **Main:** 67a264a (run log 2026-11-19c, #164). Since the 2026-11-18 nightly only run-log commits; no `src/`,
  `server/` or gate change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three to four lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 208 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1121 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 306 s |
| features | pass (no specials, power-ups or events missing) | 345 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 334 s |
| balance 4 | pass (report) | 167 s |
| balance-gate 2 (CI) | pass | 92 s |
| online | pass | 50 s |
| online-browser | pass | 85 s |
| online-maps | pass | 6 s |
| online-settings-layout | pass | 10 s |
| browser (static :8123) | pass, no page errors | 37 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | pass — 8-bot Nimbus, all clients digest-identical | 28 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 57 s |
| terrain-embed (not in CI) | pass — no bot embedded | 221 s |
| rematch-record / rotate-midmatch / quit-requeue (not in CI) | pass | 175 / 47 / 38 s |
| turn-count (not in CI) | **FAIL** — 19/19 (QA-8) | 60 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 2–3 s each |
| screen-overflow / aim-readout-overlap / plan-bar-fit (not in CI) | **FAIL**, unchanged — 3 cases / 2 of 6 / 3 of 6 (QA-30, 31, 32) | 4 / 24 / 19 s |
| playback-framing 3 (not in CI) | **FAIL** — 578 of 23208 frames (QA-34) | 46 s |
| fx-occlusion (not in CI) | **FAIL** — 7 effects, 1 hides the bot (QA-20) | 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| preview-fidelity 6 (not in CI) | **FAIL** — jumps off, 0/275 missiles (QA-46), unchanged | 2 s |
| **dead-killer-credit 1 (new, not in CI)** | **FAIL** — 7/45 named KOs missing from the killer's stats (QA-47) | 110 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 263 s |
| ringout-credit 1 (report) | 124/256 decisive winners show 0 KOs (48.4%, unchanged) — QA-27 | 215 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 teammates — QA-28 | 79 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to last night (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins).
- **UI playthroughs** (`QA_SET=1 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-19`; set 1 last ran 11-16; four
  screenshots kept as JPEG): Volt v Magmaw on Ember Pit 390x844 (VICTORY), Bulwark v Phantom+Skyla on Frozen Keel
  1280x720 (VICTORY), Ricochet v Gravitas on Canopy Ruins 390x844 (DEFEAT T17), Warden in a 6p teams game on Temple
  Crossing 1280x720 (VICTORY), Skyla v Ricochet+Bulwark+Warden on Neon Alley 390x844 (DEFEAT). All five reached
  results with no page errors (329 s). Repeats in the screenshots: QA-5 (turn label wraps, 3/3 phone matches),
  QA-4 (results Player/Died columns off-screen at 390x844), QA-13 ("You (you)"), QA-8 ("9 turns" when the last death
  was T8; "18 turns" for a T17 death), QA-23 (see-through results table), QA-6 (Canopy Ruins phone plan T5: enemy
  off screen), QA-29 ("SHOCKED -30" overprint, Temple Crossing T6), QA-3 (Magmaw dies on Ember Pit with 20 damage
  taken; Volt wins with 0 dealt), QA-27/QA-47 (Temple Crossing: 3 Red bots dead, 1 KO in the whole table).
  No new visual bug.
- **Exploratory:** wrote `test/dead-killer-credit.mjs`. `World.kill()` only credits a killer that is still alive,
  so self-destruct chain KOs and shots that land after their owner died are named in the `eliminated` event but
  never counted in `stats.kills` → QA-47.
- **Filed:** QA-47 (P3, gameplay, M2) KOs scored by an already-dead bot are never credited.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30; online-8p passed tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-11-20 — builder run (producer)
- **Main:** 6b18f3e (QA nightly 2026-11-19, #165). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (29 s), rules (1 s), spawns (0 s), online (49 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, last activity 10-15, waits on H-05). No HUMAN_QUEUE item marked DONE; D-7 still "no",
  so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-20b — builder run (producer)
- **Main:** b5b2454 (run log 2026-11-20, #166). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (43 s), rules (0 s), spawns (0 s), online (50 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, no activity since 10-15, waits on H-05). No HUMAN_QUEUE item marked DONE; D-7 still "no",
  so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-21 — builder run (producer)
- **Main:** f9b7042 (run log 2026-11-20b, #167). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (30 s), rules (0 s), spawns (0 s), online (50 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, no activity since 10-15, waits on H-05). No HUMAN_QUEUE item marked DONE; D-7 still "no",
  so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-21 (night) — nightly QA (qa)
- **Main:** 5cdb481 (run log 2026-11-21, #168). Since the 2026-11-19 nightly only run-log commits; no `src/`,
  `server/` or gate change, so every seeded suite matches that night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 259 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1129 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 351 s |
| features | pass (no specials, power-ups or events missing) | 412 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 291 s |
| balance 4 | pass (report) | 228 s |
| balance-gate 2 (CI) | pass | 122 s |
| online | pass | 50 s |
| online-browser | pass | 118 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 9 s |
| browser (static :8123) | pass, no page errors | 49 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | **FAIL** — 8-bot Nimbus, all 4 clients drift from the server digest at T4–T5 (QA-1, intermittent; passed 11-17…11-19) | 70 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 64 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–3 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged — 3 cases / 1 of 7 (QA-30, QA-20) | 4 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0 s each |
| **overkill-stats 1 (new, not in CI)** | pass — 10 eight-bot games, 490 of 9005 booked damage (5.4%) is overkill; no bot's Taken exceeds max HP + 60 | 72 s |

  Not re-run tonight (no code change since their last run on 11-19): terrain-embed, rematch-record, rotate-midmatch,
  quit-requeue, turn-count, aim-readout-overlap, plan-bar-fit, playback-framing, preview-fidelity,
  dead-killer-credit and the three credit reports. No perf, swarm or ai-usage tests exist in `test/` yet.
  Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 11-19 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins).
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-21`; set 2 last ran 11-17; four
  screenshots kept as JPEG): Magmaw v Ricochet on Magma Works 1280x720 (DEFEAT T8), Phantom v Warden+Volt on Glacier
  Fortress 390x844 (DEFEAT T9), Gravitas v Skyla on Cloud Steps 1280x720 (DEFEAT T6), Bulwark in a 4p teams game on
  Nimbus Reach 390x844 (DEFEAT T4), Volt v Gravitas+Warden+Skyla+Bulwark on Skyline Grid 1280x720 (DEFEAT T3). All
  five reached results with no page errors (223 s). Repeats in the screenshots: QA-5 (turn label wraps, 2/2 phone
  matches), QA-4 (results Player/Died columns off-screen at 390x844), QA-13 ("You (you)"), QA-8 (results say one turn
  more than the last death, all five), QA-23 (background birds show through the Nimbus results table), QA-22 (Nova's
  nameplate clipped at the right edge, Glacier Fortress phone T5), QA-21 (nameplates under power-up/ready tags),
  QA-29 ("You KO" and a damage number overprint Nova's sprite, Cloud Steps T6), QA-3 (Skyline Grid: Warden dies T2
  and Gravitas T4 with 0 damage taken). No new visual bug.
- **Exploratory:** wrote `test/overkill-stats.mjs` (invariant: a bot's Taken never exceeds the HP it could lose).
  `applyDamage()` books the whole hit into Taken/Dealt even past 0 HP; measured at 5.4% of booked damage, under any
  bound a player would notice, so no task filed.
- **Filed:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30; online-8p failed tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-11-21c — builder run (producer)
- **Main:** df7be00 (QA nightly 2026-11-21, #169). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (30 s), rules (0 s), spawns (0 s), online (50 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, no activity since 10-15, waits on H-05). No HUMAN_QUEUE item marked DONE; D-7 still "no",
  so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-21d — builder run (producer)
- **Main:** 3e0b03d (run log 2026-11-21c, #170). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (52 s), rules (1 s), spawns (0 s), online (50 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, last activity 10-15, waits on H-05). No HUMAN_QUEUE item marked DONE; D-7 still "no",
  so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-22 — builder run (producer)
- **Main:** 1167573 (run log 2026-11-21d, #171). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (30 s), rules (0 s), spawns (0 s), online (50 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, last activity 10-15, waits on H-05). No HUMAN_QUEUE item marked DONE; D-7 still "no",
  so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-22 (night) — nightly QA (qa)
- **Main:** 1214172 (run log 2026-11-22, #172). Since the 2026-11-21 nightly only run-log commits; no `src/`,
  `server/` or gate change, so every seeded suite matches that night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 270 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1643 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 323 s |
| features | pass (no specials, power-ups or events missing) | 472 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 278 s |
| balance 4 | pass (report) | 446 s |
| balance-gate 2 (CI) | pass | 299 s |
| online | pass | 50 s |
| online-browser | pass | 112 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 9 s |
| browser (static :8123) | pass, no page errors | 38 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL** — 8-bot Nimbus, all 4 clients drift from the server digest at T4–T5 (QA-1; second night running) | 202 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 40 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 2–3 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 4 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 3–50 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue (not in CI) | pass | 179 / 134 / 46 / 39 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 109 s |
| dead-killer-credit / ringout-credit (report) | not finished — killed by a 200 s timeout under three-lane contention; dead-killer-credit's first check already FAILs as before (QA-47) | 200 s |
| overkill-stats 1 (not in CI) | pass — 5.4% overkill, same as 11-21 | 78 s |
| **hp-bounds 1 (new, not in CI)** | pass — 10 eight-bot games, power-ups `high`, 776 bot-turn checks | 64 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 11-21 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins).
- **UI playthroughs** (`QA_SET=3 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-22`; set 3 last ran 11-18; four
  screenshots kept as JPEG): Skyla v Phantom on Canopy Ruins 1280x720 (DEFEAT T8), Gravitas v Volt+Warden on Skyline
  Grid 390x844 (DEFEAT T9), Ricochet in a 4p teams game on Glacier Fortress 1280x720 (DEFEAT T5), Magmaw v Bulwark on
  Cloud Steps 390x844 (DEFEAT T9), Phantom v five on Magma Works 1280x720 (DEFEAT T3). All five reached results with
  no page errors. Repeats in the screenshots: QA-5 (turn label wraps, 2/2 phone matches), QA-4 (results Player/Died
  columns off-screen at 390x844, 2/2), QA-13 ("You (you)", 5/5), QA-8 (results say one turn more than the last death),
  QA-22 (Nova's nameplate cut at the right edge, Skyline Grid phone T5), QA-29 (three damage numbers over You/Juno's
  name tags, Glacier Fortress T2), QA-21/QA-10 ("TOXIN!" over the stacked You/Nova/Juno tags, Magma Works T2), QA-9
  (SKIP unreadable on Cloud Steps sky, phone T6), QA-23 (Magma Works platform shows through the results subtitle and
  rows), QA-3 (Skyline Grid: Warden dies T4 with 0 damage taken). No new visual bug.
- **Exploratory:** wrote `test/hp-bounds.mjs` (invariant: after every turn a living bot has 0 < hp ≤ maxHp + 20,
  a dead bot has hp 0, hp is finite). Clean on 10 games with power-ups `high`; the overheal/Repair Kit interplay
  stays inside those bounds and is already filed as QA-38 / QA-42.
- **Filed:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30; online-8p failed again), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-11-22b — builder run (producer)
- **Main:** fcef4fa (QA nightly 2026-11-22, #173). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (40 s), rules (1 s), spawns (0 s), online (49 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, last activity 10-15, waits on H-05). PRs #8 and #16 checked on GitHub: still `hold`,
  no new activity. No HUMAN_QUEUE item marked DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-22c — builder run (producer)
- **Main:** 0443ed1 (run log 2026-11-22b, #174). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (30 s), rules (0 s), spawns (0 s), online (50 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, last activity 10-15, waits on H-05). PRs #8 and #16 checked on GitHub: still `hold`,
  no new activity. No HUMAN_QUEUE item marked DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-23 — builder run (producer)
- **Main:** 5685f9d (run log 2026-11-22c, #175). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (32 s), rules (1 s), spawns (0 s), online (49 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, last activity 10-15, waits on H-05). PRs #8 and #16 checked on GitHub: still `hold`,
  no new activity. No HUMAN_QUEUE item marked DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-23 (night) — nightly QA (qa)
- **Main:** c9dc771 (run log 2026-11-23, #176). Since the 2026-11-22 nightly only run-log commits; no `src/`,
  `server/` or gate change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three to four lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 286 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1242 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 412 s |
| features | pass (no specials, power-ups or events missing) | 601 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 244 s |
| balance 4 | pass (report) | 304 s |
| balance-gate 2 (CI) | pass | 128 s |
| online | pass | 50 s |
| online-browser | pass | 82 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 9 s |
| browser (static :8123) | pass, no page errors | 39 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL** — 8-bot Nimbus, all 4 clients drift from the server digest at T4–T5 (QA-1; third night running) | 113 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 36 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–3 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 4 / 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 2–28 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing from the killer's stats (QA-47) | 113 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed (not in CI) | pass | 124 / 151 / 45 / 37 / 42 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 68 s |
| ringout-credit (report) | ring-outs still give the pusher no KO (QA-27, unchanged) | 206 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 189 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass — 5.4% overkill; 776 bot-turn HP checks clean | 55 / 105 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 11-22 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins).
- **UI playthroughs** (`QA_SET=1 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-23`; set 1 last ran 11-19; four
  screenshots kept as JPEG): Volt v Magmaw on Ember Pit 390x844 (DEFEAT T12), Bulwark v Phantom+Skyla on Frozen Keel
  1280x720 (VICTORY T6 with 0 damage dealt — both opponents self-eliminated or fell to hazards), Ricochet v Gravitas on
  Canopy Ruins 390x844 (DEFEAT T13), Warden in a 6p teams game on Temple Crossing 1280x720 (DEFEAT T5), Skyla v three
  on Neon Alley 390x844 (DEFEAT T15). All five reached results with no page errors. Repeats in the screenshots: QA-5
  (turn label wraps, 3/3 phone matches), QA-4 (results Player/Died columns off-screen at 390x844), QA-13 ("You (you)",
  5/5), QA-8 (results say one turn more than the last death, 5/5), QA-6 (Nova off-screen in the Ember Pit phone plan
  view T5), QA-7 (roster panel covers the top-right of Temple Crossing), QA-23 (Temple Crossing platform shows through
  the results table), QA-25 (square smoke puffs, Temple Crossing T2), QA-26 ("PINBALL" over Nova's nameplate, Neon Alley
  T6), QA-3 (Skyla dies T4 on Frozen Keel and Phantom dies T1 on Temple Crossing with 0 damage taken). No new visual bug.
- **Filed:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30; online-8p failed again), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-11-23b — builder run (producer)
- **Main:** 676c7b7 (QA nightly 2026-11-23, #177). No `src/`, `server/` or gate change since the last builder run;
  main CI green. npm install, determinism 6 (35 s), rules (1 s), spawns (0 s), online (49 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8 and #16 re-checked: still `hold`, no activity since 10-14/10-15.
  No HUMAN_QUEUE item marked DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-23c — builder run (producer)
- **Main:** 824fc99 (run log 2026-11-23b, #178). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (30 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8 and #16 re-checked: still `hold`, no activity since 10-14/10-15.
  No HUMAN_QUEUE item marked DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-24 — builder run (producer)
- **Main:** 9c84345 (run log 2026-11-23c, #179). No `src/`, `server/` or gate change since the last builder run;
  main CI green. npm install, determinism 6 (36 s), rules (1 s), spawns (0 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8 and #16 re-checked: still open with `hold`, no activity since
  10-14/10-15. No HUMAN_QUEUE item marked DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-24 (night) — nightly QA (qa)
- **Main:** ab6ba27 (run log 2026-11-24, #180). Since the 2026-11-23 nightly only run-log commits; no `src/`,
  `server/` or gate change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 314 s |
| rules | pass | 1 s |
| spawns | pass | 1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1630 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 501 s |
| features | pass (no specials, power-ups or events missing) | 860 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 349 s |
| balance 4 | pass (report) | 297 s |
| balance-gate 2 (CI) | pass | 140 s |
| online | pass | 50 s |
| online-browser | pass | 160 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 9 s |
| browser (static :8123) | pass, no page errors | 56 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | pass tonight — 8-bot Nimbus, 10 turns, all 4 clients digest-identical. Failed the previous three nights; the server seed is not fixed, so this is luck of the seed, not a fix (QA-1 still open, see net-parity) | 38 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 81 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–2 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 4 / 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 2–43 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing from the killer's stats (QA-47) | 157 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed (not in CI) | pass | 167 / 158 / 45 / 38 / 61 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 104 s |
| ringout-credit (report) | ring-outs still give the pusher no KO (QA-27, unchanged) | 270 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 278 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass — 5.4% overkill; 776 bot-turn HP checks clean | 74 / 86 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 11-23 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins).
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-24`; set 2 last ran 11-21; four
  screenshots kept as JPEG): Magmaw v Ricochet on Magma Works 1280x720 (DEFEAT T9), Phantom v Warden+Volt on Glacier
  Fortress 390x844 (DEFEAT T6), Gravitas v Skyla on Cloud Steps 1280x720 (VICTORY T7), Bulwark in a 4p teams game on
  Nimbus Reach 390x844 (DEFEAT T10), Volt v four on Skyline Grid 1280x720 (DEFEAT T9). All five reached results with
  no page errors. Repeats: QA-5 (turn label wraps, 2/2 phone matches), QA-4 (results Player/Died columns off-screen
  at 390x844, 2/2), QA-13 ("You (you)", 5/5), QA-8 (results say one turn more than the last death, 5/5), QA-18 ("-40"
  cut off at the left edge, Magma Works T6), QA-22 ("You" nameplate against the right edge, Glacier Fortress T5),
  QA-3 (Skyla Kilo dead at T1 on Skyline Grid with 0 damage dealt).
  **New:** QA-48 — a steep low-power aim (127°, 32%) draws its first guide dot and glow over the shooter's own HP
  chip, so "80" reads as "30" (Cloud Steps T5, `m3-cloudsteps-1280x720-plan-T5.jpg`).
- **Filed:** QA-48 (P2, client-ui, M1).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-11-24b — builder run (producer)
- **Main:** efa4a47 (QA nightly 2026-11-24, #181). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (34 s), rules (1 s), spawns (0 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8 and #16 re-checked: still open with `hold`, last activity
  10-14/10-15. No HUMAN_QUEUE item marked DONE; D-7 still "no", so M1 stays parked (QA-48 added to its queue).
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-24c — builder run (producer)
- **Main:** f014dc4 (run log 2026-11-24b, #182). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (47 s), rules (1 s), spawns (0 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8 and #16 re-checked: still open with `hold`, last activity
  10-14/10-15. No HUMAN_QUEUE item marked DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-25 — builder run (producer)
- **Main:** 1faa4e0 (run log 2026-11-24c, #183). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (34 s), rules (1 s), spawns (0 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8 and #16 re-checked: still open with `hold`, last activity
  10-14/10-15. No HUMAN_QUEUE item marked DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-25 (night) — nightly QA (qa)
- **Main:** 747e8ea (run log 2026-11-25, #184). Since the 2026-11-24 nightly only run-log commits; no `src/`,
  `server/` or gate change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three to four lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 232 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1161 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 302 s |
| features | pass (no specials, power-ups or events missing) | 466 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 199 s |
| balance 4 | pass (report) | 410 s |
| balance-gate 2 (CI) | pass | 93 s |
| online | pass | 50 s |
| online-browser | pass | 102 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 9 s |
| browser (static :8123) | pass, no page errors | 56 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL** — all 4 clients diverge from the server digest from turn 4 (known P0 QA-1; it passed last night only by seed luck) | 332 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 60 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–2 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 4 / 3 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 2–41 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing from the killer's stats (QA-47) | 169 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed (not in CI) | pass | 163 / 177 / 48 / 37 / 50 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 80 s |
| ringout-credit (report) | ring-outs still give the pusher no KO (QA-27, unchanged) | 210 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 206 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass — 5.4% overkill; 776 bot-turn HP checks clean | 61 / 60 s |
| **teams-wipe 1 (new, report)** | 1 same-turn wipe in 30 teams matches; shared across opposing teams, 4 dead teammates left out (QA-49) | 177 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 11-24 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins).
- **UI playthroughs** (`QA_SET=3 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-25`; set 3 last ran 11-22; four
  screenshots kept as JPEG): Skyla v Phantom on Canopy Ruins 1280x720 (DEFEAT T16), Gravitas v Volt+Warden on Skyline
  Grid 390x844 (DEFEAT T5), Ricochet in a 4p teams game on Glacier Fortress 1280x720 (SHARED WIN to Juno+Kilo, T8),
  Magmaw v Bulwark on Cloud Steps 390x844 (DEFEAT T8), Phantom v five on Magma Works 1280x720 (SHARED WIN Mira+Ozzy,
  T9). All five reached results with no page errors. Repeats: QA-5 (turn label wraps, 2/2 phone matches), QA-4
  (results Player/Died columns off-screen at 390x844, 2/2), QA-13 ("You (you)", 5/5), QA-8 (results say one turn more
  than the last death, 5/5), QA-24 (SHARED WIN headline for the eliminated player, 2/2 shared wins), QA-23 (a Glacier
  Fortress ledge shows through Nova's row on the results table; birds across "Taken" on Cloud Steps), QA-34 (Gravitas
  nameplate cut at the top edge in playback, Magma Works T2, `m5-magmaworks-1280x720-resolve-T2.jpg`), QA-48 (aim line
  over Gravitas' own "10" HP chip, Skyline Grid phone T5, `m2-skylinegrid-390x844-plan-T5.jpg`).
  **New:** QA-49 — in the Glacier Fortress teams game the last blue bot (Juno) and last orange bot (Kilo) died on the
  same turn and were named co-winners of one shared win; the local player, Juno's teammate, got DEFEAT and a loss
  (`m3-glacierfort-1280x720-result.jpg`). `Match.checkWin`'s `standing === 0` branch ignores teams. Reproduced
  headless with the new report test `test/teams-wipe.mjs` (seed 49001, 6p Magma Works).
- **Filed:** QA-49 (P1, gameplay, M1). **Tests added:** `test/teams-wipe.mjs` (report; `STRICT=1` fails today).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30; online-8p failed again), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-11-25b — builder run (producer)
- **Main:** 71c84d8 (QA nightly 2026-11-25, #185). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (34 s), rules, spawns — all pass.
- **Backlog:** unchanged except the new QA-49 (M1, parked). M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04),
  M0-09 (depends on M0-06), QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8 and #16 re-checked: still open with
  `hold`, last activity 10-14/10-15. No HUMAN_QUEUE item marked DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-25c — builder run (producer)
- **Main:** fe23fbd (run log 2026-11-25b, #186). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (49 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8 and #16 re-checked: still open with `hold`, last activity
  10-14/10-15. HUMAN_QUEUE unchanged since 11-13; no item marked DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-26 — builder run (producer)
- **Main:** 817773d (run log 2026-11-25c, #187). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (39 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8 and #16 re-checked: still open with `hold`, last activity
  10-14/10-15. HUMAN_QUEUE unchanged since 11-12; no item marked DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-26 (night) — nightly QA (qa)
- **Main:** c8dfac9 (run log 2026-11-26, #188). Since the 2026-11-25 nightly only run-log commits and the new
  report test `test/teams-wipe.mjs`; no `src/`, `server/` or gate change, so every seeded suite matches last night.
  Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, four lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 283 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1292 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 225 s |
| features | pass (no specials, power-ups or events missing) | 552 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 411 s |
| balance 4 | pass (report) | 296 s |
| balance-gate 2 (CI) | pass | 95 s |
| online | pass | 50 s |
| online-browser | pass | 126 s |
| online-maps | pass | 6 s |
| online-settings-layout | pass | 13 s |
| browser (static :8123) | pass, no page errors | 55 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | pass tonight (8 bots, 4 scripted clients, Nimbus, 13 turns) — seed luck, QA-1 is not fixed | 45 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 63 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–2 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 4 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 3–37 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 133 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed (not in CI) | pass | 134 / 138 / 45 / 38 / 70 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 95 s |
| ringout-credit (report) | ring-outs still give the pusher no KO (QA-27, unchanged) | 226 s |
| teams-wipe 1 (report) | 1 same-turn wipe in 30, shared across opposing teams (QA-49, unchanged) | 114 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 209 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass — 5.4% overkill; 776 bot-turn HP checks clean | 61 / 57 s |
| **pause-freeze (new)** | pass — pause freezes the plan timer and sim, blocks FIRE underneath, Resume restarts the clock (390x844, 1280x720) | 22 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 11-25 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (`QA_SET=1 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-26`; set 1 last ran 11-23; four
  screenshots kept as JPEG): Volt v Magmaw on Ember Pit 390x844 (DEFEAT T9), Bulwark v Phantom+Skyla on Frozen Keel
  1280x720 (VICTORY T7), Ricochet v Gravitas on Canopy Ruins 390x844 (DEFEAT T9), Warden in a 6p teams game on Temple
  Crossing 1280x720 (VICTORY Blue team T5), Skyla v three on Neon Alley 390x844 (VICTORY on turn cap, HP 37 v 19).
  All five reached results with no page errors. Repeats only: QA-5 (turn label wraps, 3/3 phone matches), QA-4
  (results Player/Died columns off-screen at 390x844, 3/3), QA-13 ("You (you)", 5/5), QA-8 (results say one turn more
  than the last death, 5/5; "21 turns · turn cap" on a 20-turn cap), QA-10 (You/Nova nameplates and HP chips stacked,
  `m1-emberpit-390x844-plan-T5.jpg`), QA-16 (damage "18" over Bulwark's nameplate) and QA-14 (pale "AIR STRIKE") in
  `m2-frozenkeel-1280x720-resolve-T6.jpg`, QA-21 ("Thrusters"/"Friendly" over Ozzy and Mira's tags,
  `m4-templecrossing-1280x720-resolve-T2.jpg`), QA-26 (UPDRAFT / BASTION WALL pills fading to grey tiles on the
  casters' tags, `m5-neonalley-390x844-resolve-T6.jpg`), QA-3 (AI Skyla dead T1 with 0 damage taken in the teams game),
  QA-22/18 (nameplates cut at the phone edge on Ember Pit and Neon Alley).
  Exploratory probe of the pause menu (plan and playback, both viewports): timer and bots freeze, overlay blocks the
  action bar, Resume works — no bug; kept as `test/pause-freeze.mjs`.
- **Filed:** none (nothing new found). **Tests added:** `test/pause-freeze.mjs` (passes).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-11-26b — builder run (producer)
- **Main:** c43c459 (QA nightly 2026-11-26, #189). Only a new report test (`test/pause-freeze.mjs`) and run logs
  since the last builder run; no `src/`, `server/` or gate change. npm install, determinism 6 (39 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8 and #16 re-checked: still open with `hold`, no activity since
  10-14/10-15. HUMAN_QUEUE unchanged since 11-14; no item marked DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-26c — builder run (producer)
- **Main:** f98a8c3 (run log 2026-11-26b, #190). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (43 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8 and #16 re-checked: still open with `hold`, last activity
  10-14/10-15. HUMAN_QUEUE unchanged since 11-13; no item marked DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-27 — builder run (producer)
- **Main:** 708d3c4 (run log 2026-11-26c, #191). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (45 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8 and #16 re-checked: still open with `hold`, last activity
  10-14/10-15. HUMAN_QUEUE unchanged since 11-14; no item marked DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-27 (night) — nightly QA (qa)
- **Main:** b9b2233 (run log 2026-11-27, #192). Since the 2026-11-26 nightly only run-log commits and the report test
  `test/pause-freeze.mjs`; no `src/`, `server/` or gate change, so every seeded suite matches last night.
  Chromium 1243 (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, four lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 281 s |
| rules | pass | 2 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1363 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 477 s |
| features | pass (no specials, power-ups or events missing) | 768 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 262 s |
| balance 4 | pass (report) | 431 s |
| balance-gate 2 (CI) | pass | 249 s |
| online | pass | 50 s |
| online-browser | pass | 121 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 11 s |
| browser (static :8123) | pass, no page errors | 49 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | **FAIL** — 8-bot Nimbus, all 4 clients drift from the server digest at T4–T5 (known P0 QA-1; passed last night by seed luck, the server seed is random) | 43 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 106 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–2 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 3 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 2–29 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 106 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 113 / 169 / 53 / 40 / 41 / 21 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 67 s |
| ringout-credit (report) | ring-outs still give the pusher no KO (QA-27, unchanged) | 176 s |
| teams-wipe 1 (report) | 1 same-turn wipe in 30, shared across opposing teams (QA-49, unchanged) | 90 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 174 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass — 5.4% overkill; 776 bot-turn HP checks clean | 57 / 52 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 11-26 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-27`; set 2 last ran 11-24; four
  screenshots kept as JPEG): Magmaw v Ricochet on Magma Works 1280x720 (DEFEAT T9), Phantom v Warden+Volt on Glacier
  Fortress 390x844 (DEFEAT T9), Gravitas v Skyla on Cloud Steps 1280x720 (VICTORY T7), Bulwark in a 4p teams game on
  Nimbus Reach 390x844 (DEFEAT, Orange team T13), Volt v four on Skyline Grid 1280x720 (DEFEAT T11). All five reached
  results with no page errors. Repeats only: QA-5 (turn label wraps, 2/2 phone matches), QA-4 (results Player/Died
  columns off-screen at 390x844, 2/2), QA-13 ("You (you)", 5/5), QA-8 (results say one turn more than the last death,
  5/5), QA-20 (Magmaw hidden under the explosion cloud, `m1-magmaworks-1280x720-resolve-T6.jpg`), QA-14 (pale
  "AIR STRIKE") and QA-9 (SKIP unreadable on the bright sky) in `m3-cloudsteps-1280x720-resolve-T6.jpg`, QA-3 (AI
  Skyla dead T6 on Cloud Steps with 0 damage taken), QA-15/QA-10 (phone playback zoomed far out, You/Kilo nameplates
  stacked, `m4-nimbus-390x844-resolve-T2.jpg`), QA-21 ("Repair Kit" over Mira's tag), QA-19 ("TOXIN!" cut at the left
  edge) and QA-22 (You nameplate cut at the right edge) in `m5-skylinegrid-1280x720-resolve-T6.jpg`.
- **Filed:** none (nothing new found). **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30; online-8p failed again tonight), unchanged;
  waiting on Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-11-27b — builder run (producer)
- **Main:** f59cefd (QA nightly 2026-11-27, #193). No `src/`, `server/` or gate change since the last builder run.
  npm install, determinism 6 (66 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8 and #16 re-checked: still open with `hold`, last activity
  10-14/10-15. HUMAN_QUEUE unchanged since 11-14; no item marked DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-27c — builder run (producer)
- **Main:** 7cf87be (run log #194); CI on main green. npm install, determinism 6 (31 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked: still open with `hold`, no activity since
  10-14/10-15. HUMAN_QUEUE unchanged since 11-14; no item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-28 — builder run (producer)
- **Main:** 30d30b2 (run log #195); CI on main green. npm install, determinism 6 (40 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked: still open with `hold`, no activity since
  10-14/10-15. HUMAN_QUEUE unchanged since 11-14; no item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-28 (night) — nightly QA (qa)
- **Main:** c8749d1 (run log 2026-11-28, #196). Since the 2026-11-27 nightly only run-log/QA-artifact commits; no `src/`,
  `server/` or gate change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, four lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 302 s |
| rules | pass | 2 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1228 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 424 s |
| features | pass (no specials, power-ups or events missing) | 605 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 240 s |
| balance 4 | pass (report) | 370 s |
| balance-gate 2 (CI) | pass | 87 s |
| online | pass | 51 s |
| online-browser | pass | 116 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 10 s |
| browser (static :8123) | pass, no page errors | 44 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass tonight (8-bot Nimbus, 6 turns) — seed luck, the server seed is random; QA-1 still open | 23 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 78 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–3 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 4 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 2–33 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 125 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 126 / 111 / 47 / 37 / 46 / 22 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 81 s |
| ringout-credit (report) | ring-outs still give the pusher no KO (QA-27, unchanged) | 209 s |
| teams-wipe 1 (report) | 1 same-turn wipe in 30, shared across opposing teams (QA-49, unchanged) | 106 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 210 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass — 5.4% overkill; 776 bot-turn HP checks clean | 62 / 60 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 11-27 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (`QA_SET=3 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-28`; set 3 last ran 11-25; four
  screenshots kept as JPEG): Skyla v Phantom on Canopy Ruins 1280x720 (DEFEAT T11), Gravitas v Volt+Warden on Skyline
  Grid 390x844 (DEFEAT T4), Ricochet in a 4p teams game on Glacier Fortress 1280x720 (DEFEAT, Orange team T6), Magmaw v
  Bulwark on Cloud Steps 390x844 (DEFEAT T12), Phantom v five on Magma Works 1280x720 (DEFEAT T14). All five reached
  results with no page errors. Extra: `QA_SET=4` landscape 844x390 (Warden v Skyla on Neon Alley VICTORY T8; Volt v
  three on Temple Crossing, FFA "SHARED WIN" Juno+Kilo T14), no page errors, screenshots not kept.
  Repeats only: QA-5 (turn label wraps, 2/2 portrait phone matches), QA-4 (results Player/Died columns off-screen at
  390x844, 2/2, `m4-cloudsteps-390x844-result.jpg`), QA-23 (birds drawn over the results table, same shot), QA-13
  ("You (you)", 7/7), QA-8 (results say one turn more than the last death), QA-15/QA-10 (phone playback zoomed far out,
  `m2-skylinegrid-390x844-resolve-T2.jpg`) with QA-22 (You nameplate HP cut at the left edge) and QA-21 (Juno's tag over a
  pickup label) in the same shot, QA-29 (Kilo/You nameplates stacked, `m5-magmaworks-1280x720-plan-T5.jpg`), QA-9 (disabled
  FIRE unreadable on Cloud Steps sky, 390x844 plan T5), QA-31 (aim readout under the action bar at 844x390), QA-24
  ("SHARED WIN" shown in red to a loser at 844x390).
- **Filed:** none (nothing new found). **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main and no new crash or desync was found.

## 2026-11-28b — builder run (producer)
- **Main:** 3fdbab9 (QA nightly #197); Pages deploy on main green. npm install, determinism 6 (37 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked: still open with `hold`, no activity since
  10-14/10-15. HUMAN_QUEUE unchanged since 11-15; no item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-28c — builder run (producer)
- **Main:** 2375c62 (run log #198). npm install, determinism 6 (29 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked: still open with `hold`, no activity since
  10-14/10-15. HUMAN_QUEUE unchanged since 11-15; no item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-29 — builder run (producer)
- **Main:** 355b6a2 (run log #199). npm install, determinism 6 (39 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked: still open with `hold`, no activity since
  10-14/10-15. HUMAN_QUEUE unchanged since 11-16; no item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-29 (night) — nightly QA (qa)
- **Main:** 6744121 (run log 2026-11-29, #200). Since the 2026-11-28 nightly only run-log commits; no `src/`, `server/`
  or gate change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three to four lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 347 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1432 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 493 s |
| features | pass (no specials, power-ups or events missing) | 658 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 279 s |
| balance 4 | pass (report) | 346 s |
| balance-gate 2 (CI) | pass | 173 s |
| online | pass | 50 s |
| online-browser | pass | 100 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 7 s |
| browser (static :8123) | pass, no page errors | 54 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | pass tonight (8-bot Nimbus, 18 turns) — seed luck, the server seed is random; QA-1 still open | 61 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 55 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 2–3 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 5 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 6–63 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 301 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 303 / 149 / 46 / 39 / 57 / 22 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 196 s |
| ringout-credit (report) | ring-outs still give the pusher no KO (QA-27, unchanged) | 262 s |
| teams-wipe 1 (report) | 1 same-turn wipe in 30, shared across opposing teams (QA-49, unchanged) | 120 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 229 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass — 5.4% overkill; 776 bot-turn HP checks clean | 70 / 58 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 11-28 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (`QA_SET=1 node test/qa-playthrough.mjs docs/alpha/qa/2026-11-29`; set 1 last ran 11-26; four
  screenshots kept as JPEG): Volt v Magmaw on Ember Pit 390x844 (DEFEAT T12), Bulwark v Phantom+Skyla on Frozen Keel
  1280x720 (DEFEAT T14), Ricochet v Gravitas on Canopy Ruins 390x844 (VICTORY T19), Warden in a 6p teams game on Temple
  Crossing 1280x720 (DEFEAT, Orange team T7), Skyla v three on Neon Alley 390x844 (DEFEAT T9). All five reached results
  with no page errors; no non-finite or off-map bots.
  Repeats only: QA-5 (turn label wraps, 3/3 portrait phone matches, `m3-canopyruins-390x844-plan-T5.jpg`), QA-4 (results
  Player/Died columns off-screen at 390x844, 3/3, `m1-emberpit-390x844-result.jpg`), QA-13 ("You (you)", 5/5), QA-8
  (results say one turn more than the last death, 5/5), QA-28 (Orange team win highlights only survivor Ozzy, not dead
  teammate Nova; 5 deaths and 0 KOs credited — QA-27/QA-47, `m4-templecrossing-1280x720-result.jpg`), QA-3 (Mira/Phantom
  eliminated T2 with 0 damage taken), QA-26 (faded "Rally Beacon" callout left floating beside Nova,
  `m4-templecrossing-1280x720-resolve-T6.jpg`).
- **Filed:** none (nothing new found). **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main and no new crash or desync was found.

## 2026-11-29b — builder run (producer)
- **Main:** db98377 (QA nightly #201). npm install, determinism 6 (38 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked: still open with `hold`, no activity since
  10-14/10-15. HUMAN_QUEUE unchanged since 11-16; no item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-29c — builder run (producer)
- **Main:** 1fea479 (run log #202). npm install, determinism 6 (40 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked: still open with `hold`, no activity since
  10-14/10-15. HUMAN_QUEUE unchanged since 11-17; no item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-30 — builder run (producer)
- **Main:** 084a76d (run log #203). npm install, determinism 6 (48 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked: still open with `hold`, no activity since
  10-14/10-15. HUMAN_QUEUE unchanged since 11-17; no item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-30 (night) — nightly QA (qa)
- **Main:** ed788e7 (run log 2026-11-30, #204). Since the 2026-11-29 nightly only run-log/QA-doc commits; no `src/`,
  `server/` or gate change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 282 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1825 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 400 s |
| features | pass (no specials, power-ups or events missing; 90 matches, 0 errors) | 517 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 372 s |
| balance 4 | pass (report) | 452 s |
| balance-gate 2 (CI) | pass | 303 s |
| online | pass | 51 s |
| online-browser | pass | 126 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 10 s |
| browser (static :8123) | pass, no page errors | 57 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | pass tonight (8-bot Nimbus, 12 turns, 4 client digests equal) — seed luck, QA-1 still open | 44 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 76 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 2–3 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 5 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 3–44 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 177 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 159 / 170 / 46 / 39 / 68 / 23 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 124 s |
| ringout-credit (report) | 39/39 ring-outs give the pusher no KO; 48.4% of winners show 0 KOs (QA-27, unchanged) | 345 s |
| teams-wipe 1 (report) | 1 same-turn wipe in 30, shared across opposing teams (QA-49, unchanged) | 149 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 302 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass — 5.4% overkill; 776 bot-turn HP checks clean | 75 / 71 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 11-29 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs`; set 2 last ran 11-27; four screenshots kept as JPEG in
  `docs/alpha/qa/2026-11-30/`): Magmaw v Ricochet on Magma Works 1280x720 (VICTORY T5), Phantom v Warden+Volt on Glacier
  Fortress 390x844 (DEFEAT T8), Gravitas v Skyla on Cloud Steps 1280x720 (VICTORY T8), Bulwark in a 4p teams game on
  Nimbus Reach 390x844 (DEFEAT, Orange team T13), Volt v four on Skyline Grid 1280x720 (DEFEAT, Mira/Bulwark T21).
  All five reached results with no page errors; no non-finite or off-map bots.
  Repeats only: QA-5 (turn label wraps, 2/2 portrait phone matches), QA-4 (results Player/Died columns off-screen at
  390x844, 2/2), QA-13 ("You (you)", 5/5), QA-8 (Skyline Grid says 21 turns, last death T20), QA-33 (banner wraps,
  `m5-skylinegrid-1280x720-plan-T5.jpg`), QA-9 (SKIP near-invisible on Nimbus sky, `m4-nimbus-390x844-resolve-T6.jpg`),
  QA-10/QA-29 (Kilo and Nova nameplates overprint, same shot), QA-26 (blank faded callout tile floating between the bots,
  `m3-cloudsteps-1280x720-resolve-T6.jpg`), QA-21 (pickup label over Juno's tag, `m2-glacierfort-390x844-plan-T5.jpg`),
  QA-18 (Magma Works "-35" clipped at the left edge), QA-27 (Cloud Steps: Skyla took 90, Gravitas credited 0 dealt / 0 KOs;
  Magma Works: Ricochet ringed out with 35 taken, Magmaw 0 KOs), QA-3 (Skyline Grid: Kilo/Skyla out on T1, 0 dealt).
- **Filed:** none (nothing new found). **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main and no new crash or desync was found.

## 2026-11-30b — builder run (producer)
- **Main:** d670fee (QA nightly #205). npm install, determinism 6 (40 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked: still open with `hold`, last activity
  10-14/10-15. HUMAN_QUEUE: no item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-11-30c — builder run (producer)
- **Main:** 806391d (run log #206). npm install, determinism 6 (38 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked: still open with `hold`, no activity since
  10-14/10-15 (#16 now conflicts with main). HUMAN_QUEUE: no item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-01 — builder run (producer)
- **Main:** 9324230 (run log #207). npm install, determinism 6 (43 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked: still open with `hold`, no activity since
  10-14/10-15. HUMAN_QUEUE: no item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-01 (night) — nightly QA (qa)
- **Main:** 92592af (run log 2026-12-01, #208). Since the 11-30 nightly only run-log/QA-doc commits; no `src/`,
  `server/` or gate change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 289 s |
| rules | pass | 1 s |
| spawns | pass | 1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1938 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 478 s |
| features | pass (no specials, power-ups or events missing) | 595 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 411 s |
| balance 4 | pass (report) | 723 s |
| balance-gate 2 (CI) | pass | 179 s |
| online | pass | 50 s |
| online-browser | pass | 125 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 12 s |
| browser (static :8123) | pass, no page errors | 39 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | pass (8-bot Nimbus, 10 turns, 4 client digests equal) — QA-1 still open | 33 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 79 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–3 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 5 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 4–45 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 262 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 229 / 138 / 49 / 39 / 92 / 24 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 163 s |
| ringout-credit (report) | ring-outs give the pusher no KO; 48.4% of winners show 0 KOs (QA-27, unchanged) | 318 s |
| teams-wipe 1 (report) | 1 same-turn wipe in 30, shared across opposing teams (QA-49, unchanged) | 134 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 266 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass — 5.4% overkill; 776 bot-turn HP checks clean | 86 / 80 s |
| **wrap-bounds 10 (new tonight)** | **FAIL** — Temple Crossing seed 787: Magmaw ends T2 at x=-0.323 (QA-50) | 205 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 11-30 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (`QA_SET=1 node test/qa-playthrough.mjs`; four screenshots kept as JPEG in
  `docs/alpha/qa/2026-12-01/`): Volt v Magmaw on Ember Pit 390x844 (VICTORY T3), Bulwark v Phantom+Skyla on Frozen Keel
  1280x720 (VICTORY T10), Ricochet v Gravitas on Canopy Ruins 390x844 (DEFEAT T13), Warden in a 6p Teams game on
  Temple Crossing 1280x720 (DEFEAT, Blue team T7), Skyla v three on Neon Alley 390x844 (DEFEAT, Kilo/Warden T9).
  All five reached results with no page errors and no non-finite bots.
  **New:** Temple Crossing T3 `bot Nova alive outside map x=-0.249` → reproduced headless and filed as QA-50.
  Repeats only: QA-5 (turn label wraps, 3/3 portrait phone matches), QA-4 (results Player/Died columns off-screen at
  390x844), QA-13 ("You (you)", 5/5), QA-8 (Ember Pit says 4 turns, last death T3), QA-28 (Temple Crossing: Blue team
  wins, local Warden on Blue shows DEFEAT, `m4-templecrossing-1280x720-result.jpg`), QA-15 (Canopy Ruins portrait
  playback: map in the bottom third, bots ~10px, `m3-canopyruins-390x844-resolve-T6.jpg`), QA-21/QA-29 (callout over
  Mira's tag, `m4-templecrossing-1280x720-resolve-T2.jpg`), QA-26 (READY! callouts over nameplates,
  `m5-neonalley-390x844-plan-T5.jpg`), QA-3/QA-27 (Ember Pit: Magmaw out on T3 with 0 taken, Volt 0 KOs).
- **Filed:** QA-50 (P2, gameplay, M1) — on wrap maps `separateBots()` runs after the edge wrap and can leave a living
  bot at x < 0. **Tests added:** `test/wrap-bounds.mjs` (new file; exits 1 today on the seed-787 repro).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main and no new crash or desync was found.

## 2026-12-01b — builder run (producer)
- **Main:** df8ef4f (QA nightly #209). npm install, determinism 6 (47 s), rules (1 s), spawns (0 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, no activity since
  10-14/10-15. HUMAN_QUEUE: no item DONE; D-7 still "no", so M1 (incl. new QA-50) stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-01c — builder run (producer)
- **Main:** 50f5979 (run log #210). npm install, determinism 6 (45 s), rules (1 s), spawns (0 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. HUMAN_QUEUE unchanged since 11-18; no item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-02 — builder run (producer)
- **Main:** 61cbb4e (run log #211). npm install, determinism 6 (39 s), rules (1 s), spawns (0 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. HUMAN_QUEUE unchanged since 11-19; no item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-02 (night) — nightly QA (qa)
- **Main:** a20c27d (run log 2026-12-02, #212). Since the 12-01 nightly only run-log commits (#210–#212); no `src/`,
  `server/` or gate change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, four lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 399 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1588 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 513 s |
| features | pass (no specials, power-ups or events missing) | 721 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 218 s |
| balance 4 | pass (report) | 194 s |
| balance-gate 2 (CI) | pass | 136 s |
| online | pass | 51 s |
| online-browser | pass | 166 s |
| online-maps | pass | 6 s |
| online-settings-layout | pass | 12 s |
| browser (static :8123) | pass, no page errors | 57 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass (8-bot Nimbus, 13 turns, client digests equal) — QA-1 still open | 47 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 87 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–4 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 4 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 5–51 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 108 s |
| wrap-bounds 10 (not in CI) | **FAIL**, unchanged — Temple Crossing seed 787, Magmaw at x=-0.323 (QA-50) | 268 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 177 / 205 / 46 / 39 / 53 / 23 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 149 s |
| ringout-credit (report) | ring-outs give the pusher no KO; 48.4% of winners show 0 KOs (QA-27, unchanged) | 178 s |
| teams-wipe 1 (report) | 1 same-turn wipe in 30, shared across opposing teams (QA-49, unchanged) | 102 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 318 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass — 5.4% overkill; 776 bot-turn HP checks clean | 109 / 103 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 12-01 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs`, 279 s; four screenshots kept as JPEG in
  `docs/alpha/qa/2026-12-02/`): Magmaw v Ricochet on Magma Works 1280x720 (DEFEAT, Nova T8), Phantom v Warden+Volt on
  Glacier Fortress 390x844 (DEFEAT, Nova T7), Gravitas v Skyla on Cloud Steps 1280x720 (VICTORY T7), Bulwark in a 4p
  Teams game on Nimbus Reach 390x844 (DEFEAT, Orange team T7), Volt v four on Skyline Grid 1280x720 (DEFEAT, Nova T20).
  All five reached results with no page errors and no non-finite or off-map bots. **No new bugs.**
  Repeats only: QA-5 (turn label wraps, 2/2 portrait phone matches, `m2-glacierfort-390x844-plan-T5.jpg`), QA-4
  (results Player/Died columns off-screen at 390x844) and QA-23 (results table see-through, birds drawn over it,
  `m4-nimbus-390x844-result.jpg`), QA-9 (SKIP near-invisible on the Nimbus sky, `m4-nimbus-390x844-resolve-T6.jpg`;
  also on Cloud Steps), QA-13 ("You (you)", 5/5), QA-7 (roster over the Skyline Grid playfield; a world item shows
  through the faded dead "Kilo" row) and QA-21/29 (SIEGE SHELL callout over Mira's tag), both in
  `m5-skylinegrid-1280x720-plan-T5.jpg`, QA-26 (READY! over Nova's nameplate, Glacier Fortress), QA-8 (+1 on all five
  headers; Skyline Grid ended on the T20 cap and the header reads "21 turns" against the "TURN x / 20" label).
  Observation only, not filed: Skyline Grid's Mira (Bulwark, 140 HP) shows Taken 235 over 20 turns; overkill-stats
  finds no Taken above max HP + 60 in its seeded sample, so this is most likely repair/plating heals over a long game.
- **Filed:** nothing new. **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main and no new crash or desync was found.

## 2026-12-02b — builder run (producer)
- **Main:** aee6f71 (QA nightly #213). npm install, determinism 6 (32 s), rules (1 s), spawns (0 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. HUMAN_QUEUE last changed 11-20; no item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-02c — builder run (producer)
- **Main:** 2c0f57b (run log #214). npm install, determinism 6 (41 s), rules (1 s), spawns (0 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. HUMAN_QUEUE last changed 11-19; no item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-03 — builder run (producer)
- **Main:** 9468da9 (run log #215). npm install, determinism 6 (42 s), rules (1 s), spawns (0 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. HUMAN_QUEUE last changed 11-20; no item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-03 (night) — nightly QA (qa)
- **Main:** c722d18 (run log 2026-12-03, #216). Since the 12-02 nightly only run-log/QA-evidence commits (#213–#216); no
  `src/`, `server/` or gate change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, four to five lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 407 s |
| rules | pass | 2 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 2219 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 621 s |
| features | pass (no specials, power-ups or events missing) | 1369 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 527 s |
| balance 4 | pass (report) | 678 s |
| balance-gate 2 (CI) | pass | 378 s |
| online | pass | 50 s |
| online-browser | pass | 81 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 11 s |
| browser (static :8123) | pass, no page errors | 54 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | pass (8-bot Nimbus, 10 turns) — QA-1 still open | 44 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 101 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 2–3 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 4 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 2–39 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 146 s |
| wrap-bounds 10 (not in CI) | **FAIL**, unchanged — Temple Crossing seed 787, Magmaw at x=-0.323 (QA-50) | 183 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 172 / 155 / 49 / 38 / 58 / 22 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 93 s |
| ringout-credit (report) | ring-outs give the pusher no KO; 48.4% of winners show 0 KOs (QA-27, unchanged) | 246 s |
| teams-wipe 1 (report) | 1 same-turn wipe in 30, shared across opposing teams (QA-49, unchanged) | 116 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 250 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass — 0 Taken above max HP + 60; 776 bot-turn HP checks clean | 75 / 72 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 12-02 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (`QA_SET=3 node test/qa-playthrough.mjs`, 212 s; four screenshots kept as JPEG in
  `docs/alpha/qa/2026-12-03/`): Skyla v Phantom on Canopy Ruins 1280x720 (DEFEAT, Nova T7), Gravitas v Volt+Warden on
  Skyline Grid 390x844 (SHARED WIN with Juno, both KO'd on T9 — correct, the player is one of the sharers), Ricochet in a
  4p Teams game on Glacier Fortress 1280x720 (DEFEAT, Orange team T6), Magmaw v Bulwark on Cloud Steps 390x844 (DEFEAT,
  Nova T7), Phantom v five on Magma Works 1280x720 (DEFEAT, Juno T10). All five reached results with no page errors and
  no non-finite or off-map bots. **No new bugs.**
  Repeats only: QA-5 (turn label wraps, 2/2 portrait phone matches, `m2-skylinegrid-390x844-plan-T5.jpg`), QA-4
  (results Player/Died columns off-screen at 390x844, `m2-skylinegrid-390x844-result.jpg`), QA-23 (results table
  see-through, a Magma Works platform drawn across the Ozzy row, `m5-magmaworks-1280x720-result.jpg`), QA-9 (SKIP
  near-invisible on the Cloud Steps sky) with QA-17/QA-16 ("You KO" over the -55 damage number) and QA-25 (square smoke
  puffs), all in `m4-cloudsteps-390x844-resolve-T6.jpg`, QA-13 ("You (you)", 5/5), QA-8 (+1 on all five headers), and
  QA-27/47 (Magma Works: 5 bots died, results credit 3 KOs).
- **Filed:** nothing new. **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main and no new crash or desync was found.

## 2026-12-03b — builder run (producer)
- **Main:** f12cc33 (QA nightly #217), CI green. npm install, determinism 6 (32 s), rules (1 s), spawns (0 s) — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-03c — builder run (producer)
- **Main:** fef0317 (run log #218), CI green. npm install, determinism 6 (42 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-04 — builder run (producer)
- **Main:** 1d51ec3 (run log #219). CI green on the merged PR. npm install, determinism 6 (44 s), rules (0 s), spawns (1 s) — all pass.
- **Pages:** the "Deploy to GitHub Pages" run for 1d51ec3 failed in `actions/deploy-pages` with "Fetching artifact metadata
  failed … No artifacts named github-pages" — a GitHub artifact-API error, not a code or gate failure. The next merge to
  main redeploys Pages; if that one fails too, it goes to Ganesh.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-04 (night) — nightly QA (qa)
- **Main:** 9cb163f (run log 2026-12-04, #220). Since the 12-03 nightly only run-log/QA-evidence commits (#217–#220); no
  `src/`, `server/`, `test/` or `scripts/ci/` change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, four to five lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 383 s |
| rules | pass | 2 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1620 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 547 s |
| features | pass (no specials, power-ups or events missing) | 1024 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 424 s |
| balance 4 | pass (report) | 560 s |
| balance-gate 2 (CI) | pass | 248 s |
| online | pass | 50 s |
| online-browser | pass | 140 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 10 s |
| browser (static :8123) | pass, no page errors | 54 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | pass (8-bot, 4 scripted clients) — QA-1 still open | 40 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 88 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–3 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 4 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 2–35 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 149 s |
| wrap-bounds 10 (not in CI) | **FAIL**, unchanged — Temple Crossing seed 787, Magmaw at x=-0.323 (QA-50) | 260 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 137 / 144 / 47 / 37 / 50 / 23 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 90 s |
| ringout-credit (report) | ring-outs give the pusher no KO; 124/256 = 48.4% of winners show 0 KOs (QA-27, unchanged) | 275 s |
| teams-wipe 1 (report) | 1 same-turn wipe in 30, shared across opposing teams (QA-49, unchanged) | 110 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 218 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass — 0 Taken above max HP + 60; 776 bot-turn HP checks clean | 68 / 76 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 12-03 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (`QA_SET=1 node test/qa-playthrough.mjs`, 231 s; four screenshots kept as JPEG plus `report.json` in
  `docs/alpha/qa/2026-12-04/`): Volt v Magmaw on Ember Pit 390x844 (DEFEAT, Nova T12), Bulwark v Phantom+Skyla on Frozen
  Keel 1280x720 (DEFEAT, Nova T6), Ricochet v Gravitas on Canopy Ruins 390x844 (DEFEAT, Nova T9), Warden in a 6p Teams
  game on Temple Crossing 1280x720 (DEFEAT, Orange team T5), Skyla v three on Neon Alley 390x844 (VICTORY T10). All five
  reached results with no page errors and no non-finite or off-map bots. **No new bugs.**
  Repeats only: QA-5 (turn label wraps, 3/3 portrait phone matches, `m1-emberpit-390x844-plan-T5.jpg`), QA-22 (Nova's
  nameplate clipped at the right edge, same shot), QA-4 (results Player/Died columns off-screen at 390x844,
  `m5-neonalley-390x844-result.jpg`), QA-15 (portrait playback camera too wide) with QA-10 (You/Nova tags overlap) and
  QA-25 (square smoke puffs) in `m3-canopyruins-390x844-resolve-T6.jpg`, QA-25 again beside the -25 in
  `m4-templecrossing-1280x720-resolve-T2.jpg`, QA-9 (SKIP near-invisible on the Frozen Keel ice), QA-13 ("You (you)", 5/5),
  QA-8 (+1/+2 on the results headers), and QA-27/47 (Neon Alley: three bots die on T9 and no one is credited a KO;
  Temple Crossing: 3 deaths, 1 KO credited).
- **Filed:** nothing new. **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main and no new crash or desync was found.

## 2026-12-04b — builder run (producer)
- **Main:** b8f42a5 (QA nightly #221). npm install, determinism 6 (33 s), rules, spawns — all pass. "Deploy to GitHub
  Pages" succeeded on b8f42a5, so the artifact-API failures on 1d51ec3/9cb163f were transient; nothing for Ganesh.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-04c — builder run (producer)
- **Main:** 7af4a11 (run log #222). npm install, determinism 6 (50 s), rules, spawns — all pass. Pages deploy green on 7af4a11.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-05 — builder run (producer)
- **Main:** 828cb4f (run log #223). npm install, determinism 6 (33 s), rules, spawns — all pass. Pages deploy green on 828cb4f.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-05 (night) — nightly QA (qa)
- **Main:** 0b48ffc (run log 2026-12-05, #224). Since the 12-04 nightly only run-log commits (#221–#224); no `src/`,
  `server/`, `test/` or `scripts/ci/` change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, four to five lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 523 s |
| rules | pass | 2 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 2729 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 959 s |
| features | pass (no specials, power-ups or events missing) | 1922 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 803 s |
| balance 4 | pass (report) | 1187 s |
| balance-gate 2 (CI) | pass | 697 s |
| online | pass | 51 s |
| online-browser | pass | 79 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 12 s |
| browser (static :8123) | pass, no page errors | 58 s |
| mapid | pass | 3 s |
| online-8p (not in CI) | **FAIL** tonight — 8-bot Nimbus, all 4 clients drift from the server digest at T6 (Bulwark HP 65 vs 82); the server seed is random, so this is QA-1 again, not a regression | 63 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 143 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–3 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 6 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 3–46 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 176 s |
| wrap-bounds 10 (not in CI) | **FAIL**, unchanged — Temple Crossing seed 787, Magmaw at x=-0.323 (QA-50) | 262 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 190 / 137 / 49 / 39 / 57 / 22 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 141 s |
| ringout-credit (report) | ring-outs give the pusher no KO; 124/256 = 48.4% of winners show 0 KOs (QA-27, unchanged) | 447 s |
| teams-wipe 1 (report) | 1 same-turn wipe in 30, shared across opposing teams (QA-49, unchanged) | 178 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 342 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass — 0 Taken above max HP + 60; 776 bot-turn HP checks clean | 85 / 76 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 12-04 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs`, 304 s; four screenshots kept as JPEG plus `report.json` in
  `docs/alpha/qa/2026-12-05/`): Magmaw v Ricochet on Magma Works 1280x720 (DEFEAT, Nova T13), Phantom v Warden+Volt on
  Glacier Fortress 390x844 (DEFEAT, Juno T7), Gravitas v Skyla on Cloud Steps 1280x720 (VICTORY T9), Bulwark in a 4p
  Teams game on Nimbus Reach 390x844 (DEFEAT, Orange team T8), Volt v four on Skyline Grid 1280x720 (DEFEAT, Juno T14).
  All five reached results with no page errors and no non-finite or off-map bots. **No new bugs.**
  Repeats only: QA-5 (turn label wraps, 2/2 portrait phone matches) with QA-9 (disabled FIRE near-invisible on the sky) in
  `m4-nimbus-390x844-plan-T5.jpg`; QA-9 (SKIP) and QA-14 (pale "AIR STRIKE" on the white sky) in
  `m3-cloudsteps-1280x720-resolve-T6.jpg`; QA-10 (Juno/You tags overlap) and QA-15 (portrait playback camera too wide) in
  `m2-glacierfort-390x844-resolve-T2.jpg`; QA-7 (the aim-arc end marker shows through a dead bot's faded roster row) and
  QA-13 ("You (you)", 5/5) in `m5-skylinegrid-1280x720-plan-T5.jpg`; QA-4 (results Player/Died columns off-screen at
  390x844, 2/2), QA-23 (results table see-through), QA-25 (square smoke puffs), QA-8 (+1 on the results turn count), and
  QA-27/47 (Skyline Grid: 4 deaths, 2 KOs credited; Glacier Fortress: 2 deaths, 1 KO; Cloud Steps: Skyla dies with 0 Taken).
- **Filed:** nothing new. **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30; online-8p failed again tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-12-05b — builder run (producer)
- **Main:** 4612571 (QA nightly #225). npm install, determinism 6 (34 s), rules, spawns — all pass. Pages deploy green on 4612571.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-05c — builder run (producer)
- **Main:** 523b8f8 (run log #226). npm install, determinism 6 (37 s), rules, spawns — all pass. Pages deploy green on 523b8f8.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-06 — builder run (producer)
- **Main:** ef89cfb (run log #227). npm install, determinism 6 (32 s), rules, spawns — all pass. Pages deploy green on ef89cfb.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-06 (night) — nightly QA (qa)
- **Main:** 118342e (run log 2026-12-06, #228). Since the 12-05 nightly only run-log commits (#225–#228); no `src/`,
  `server/`, `test/` or `scripts/ci/` change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, four lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 350 s |
| rules | pass | 2 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1605 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 445 s |
| features | pass (no specials, power-ups or events missing) | 854 s |
| headless 60 | pass (0 errors, 4 draws, 0 sudden death) | 451 s |
| balance 4 | pass (report) | 516 s |
| online | pass | 50 s |
| online-browser | pass | 125 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 11 s |
| browser (static :8123) | pass, no page errors | 44 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | **FAIL** — 8-bot Nimbus, all 4 clients drift from the server digest at T5 (bot 6 HP 47 vs 60); random server seed, QA-1 again, not a regression | 29 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 48 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–4 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 6 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 2–42 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 128 s |
| wrap-bounds 10 (not in CI) | **FAIL**, unchanged — Temple Crossing seed 787, Magmaw at x=-0.323 (QA-50) | 163 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 134 / 138 / 46 / 40 / 71 / 23 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 83 s |
| ringout-credit (report) | ring-outs give the pusher no KO; 124/256 = 48.4% of winners show 0 KOs (QA-27, unchanged) | 216 s |
| teams-wipe 1 (report) | 1 same-turn wipe in 30, shared across opposing teams (QA-49, unchanged) | 108 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 238 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass | 62 / 66 s |

  balance-gate 2 was not re-run tonight (not in the nightly list; no `defs.js` change since it last passed). No perf,
  swarm or ai-usage tests exist in `test/` yet. Every CI gate run tonight is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 12-05 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (`QA_SET=1 node test/qa-playthrough.mjs`, 356 s; four screenshots kept as JPEG plus `report.json` in
  `docs/alpha/qa/2026-12-06/`): Volt v Magmaw on Ember Pit 390x844 (DEFEAT, Nova T12), Bulwark v Phantom+Skyla on Frozen
  Keel 1280x720 (VICTORY T16), Ricochet v Gravitas on Canopy Ruins 390x844 (DEFEAT, Nova T15), Warden in a 6p Teams game
  on Temple Crossing 1280x720 (DEFEAT, Orange team T6), Skyla v three on Neon Alley 390x844 (DEFEAT, Nova T14).
  All five reached results with no page errors and no non-finite or off-map bots. **No new bugs.**
  Repeats only: QA-5 (turn label wraps, 3/3 portrait phone matches), QA-19 ("Burning ground next turn" callout wraps) and
  QA-22 (Nova's nameplate clipped at the right edge) in `m1-emberpit-390x844-plan-T5.jpg`; QA-13 ("You (you)") and
  QA-21 (READY! tag on the power-up badge) in `m2-frozenkeel-1280x720-plan-T5.jpg`; QA-4 (results Player/Died columns
  off-screen at 390x844, 3/3) and QA-15 (portrait playback camera too wide) in `m3-canopyruins-390x844-result.jpg`;
  QA-25 (square smoke puffs), QA-29 (ghost "Arm" label stacked on Mira) and QA-23 (results table see-through) in
  `m4-templecrossing-1280x720-resolve-T2.jpg` and its result screen; QA-27/47 (Temple Crossing: 3 deaths, 2 KOs; Neon
  Alley: 3 deaths, 2 KOs; Mira/Phantom dies T3 with 25 Taken).
- **Filed:** nothing new. **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30; online-8p failed again tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-12-06b — builder run (producer)
- **Main:** 475c9fa (QA nightly #229). npm install, determinism 6 (53 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-06c — builder run (producer)
- **Main:** 7282488 (run log #230). npm install, determinism 6 (37 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, mergeable_state `dirty`, waits on H-05). PRs #8/#16 re-checked via REST: still open with
  `hold`, last activity 10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-07 — builder run (producer)
- **Main:** 7eb3226 (run log #231). npm install, determinism 6 (39 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, no activity since
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-07 (night) — nightly QA (qa)
- **Main:** 3f95c53 (run log 2026-12-07, #232). Since the 12-06 nightly only run-log commits (#229–#232); no `src/`,
  `server/`, `test/` or `scripts/ci/` change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, up to three lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 180 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1052 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 286 s |
| features | pass (no specials, power-ups or events missing) | 484 s |
| headless 60 | pass (0 errors) | 211 s |
| balance 4 | pass (report) | 262 s |
| online | pass | 50 s |
| online-browser | pass | 125 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 10 s |
| browser (static :8123) | pass, no page errors | 60 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass — 8-bot Nimbus, 16 turns, all 4 clients digest-identical (random server seed; QA-1 still open) | 47 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 49 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–3 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 4 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 2–37 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 197 s |
| wrap-bounds 10 (not in CI) | **FAIL**, unchanged — Temple Crossing seed 787, Magmaw at x=-0.323 (QA-50) | 232 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 197 / 140 / 46 / 38 / 68 / 22 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 113 s |
| ringout-credit (report) | 124/256 = 48.4% of winners show 0 KOs (QA-27, unchanged) | 300 s |
| teams-wipe 1 (report) | 1 same-turn wipe in 30, shared across opposing teams (QA-49, unchanged) | 150 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 308 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass | 92 / 89 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate run tonight is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 12-06 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (`QA_SET=3 node test/qa-playthrough.mjs`, 355 s; four screenshots kept as JPEG plus `report.json` in
  `docs/alpha/qa/2026-12-07/`): Skyla v Phantom on Canopy Ruins 1280x720 (DEFEAT on turn cap), Gravitas v Volt+Warden on
  Skyline Grid 390x844 (Nova+Juno SHARED WIN T9), Ricochet in a 4p Teams game on Glacier Fortress 1280x720 (DEFEAT, Orange
  team T4), Magmaw v Bulwark on Cloud Steps 390x844 (SHARED WIN, mutual KO T10), Phantom v five on Magma Works 1280x720
  (DEFEAT, Nova T11). All five reached results with no page errors and no non-finite or off-map bots. **No new bugs.**
  Repeats only: QA-5 (turn label wraps, 2/2 portrait phone matches) in `m4-cloudsteps-390x844-plan-T5.jpg`; QA-4 (results
  Player/Died columns off-screen at 390x844, 2/2) and QA-24 (Gravitas, out on T6, sees "SHARED WIN") in
  `m2-skylinegrid-390x844-result.jpg`; QA-8 (Canopy Ruins result says "21 turns · turn cap" on a 20-turn cap);
  QA-10/QA-25 (Juno at 15 HP stands where You does and has no visible bot or nameplate under the square smoke) in
  `m3-glacierfort-1280x720-resolve-T2.jpg`; QA-10/QA-21 (Ozzy draws over Mira's nameplate, "Repair Kit" label on Juno's)
  in `m5-magmaworks-1280x720-resolve-T2.jpg`; QA-27/47 (Glacier Fortress: 3 deaths, 1 KO; Magma Works: 5 deaths, 3 KOs).
- **Filed:** nothing new. **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main and no new crash or desync was found.

## 2026-12-07b — builder run (producer)
- **Main:** 30c63a6 (QA nightly #233). npm install, determinism 6 (41 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, no activity since
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-07c — builder run (producer)
- **Main:** f2b1a7a (run log #234). npm install, determinism 6 (41 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, no activity since
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-08 (night) — nightly QA (qa)
- **Main:** e9e5936 (run log 2026-12-07c, #235). Since the 12-07 nightly only run-log commits (#233–#235); no `src/`,
  `server/`, `test/` or `scripts/ci/` change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 299 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 2005 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 451 s |
| features | pass (90 matches, no specials, power-ups or events missing) | 916 s |
| headless 60 | pass (0 errors, 4 draws) | 351 s |
| balance 4 | pass (report) | 583 s |
| online | pass | 51 s |
| online-browser | pass | 133 s |
| online-maps | pass | 6 s |
| online-settings-layout | pass | 14 s |
| browser (static :8123) | pass, no page errors | 66 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | pass — 8-bot Nimbus, 17 turns, all 4 clients digest-identical | 64 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 83 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 2–4 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 6 / 3 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 4–48 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 160 s |
| wrap-bounds 10 (not in CI) | **FAIL**, unchanged — Temple Crossing seed 787, Magmaw at x=-0.323 (QA-50) | 199 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 166 / 147 / 48 / 43 / 68 / 25 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 132 s |
| ringout-credit (report) | 124/256 = 48.4% of winners show 0 KOs (QA-27, unchanged) | 312 s |
| teams-wipe 1 (report) | 1 same-turn wipe in 30, shared across opposing teams (QA-49, unchanged) | 144 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 246 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass | 73 / 77 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate run tonight is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 12-07 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs`, 221 s; four screenshots kept as JPEG plus `report.json` in
  `docs/alpha/qa/2026-12-08/`): Magmaw v Ricochet on Magma Works 1280x720 (DEFEAT, Nova T8), Phantom v Warden+Volt on
  Glacier Fortress 390x844 (DEFEAT, Nova T7), Gravitas v Skyla on Cloud Steps 1280x720 (SHARED WIN, mutual KO T7),
  Bulwark in a 4p Teams game on Nimbus Reach 390x844 (DEFEAT, Orange team T6), Volt v four on Skyline Grid 1280x720
  (DEFEAT, Nova T8). All five reached results with no page errors and no non-finite or off-map bots. **No new bugs.**
  Repeats only: QA-5 (turn label wraps, 2/2 portrait matches) and QA-6 (no opponent on screen while planning) in
  `m2-glacierfort-390x844-plan-T5.jpg`; QA-15 (portrait playback frames Nimbus so wide the bots are tiny, You's nameplate
  cut at the left edge) in `m4-nimbus-390x844-resolve-T2.jpg`; QA-4 (results Player/Died columns off-screen at 390x844,
  2/2) in `m4-nimbus-390x844-result.jpg`; QA-21 ("Shockwire" callout on Mira's nameplate) in
  `m5-skylinegrid-1280x720-resolve-T2.jpg`, and "Repair Kit" over You on Magma Works; QA-8 (every result says one turn
  more than the last death turn); QA-27 (Magma Works/Skyline Grid winners with 0 KOs); QA-3 (Volt on Glacier Fortress and
  Phantom on Nimbus eliminated with 0 damage taken).
- **Filed:** nothing new. **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main and no new crash or desync was found.

## 2026-12-08 — builder run (producer)
- **Main:** e9e5936 (run log #235). npm install, determinism 6 (30 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, no activity since
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-08b — builder run (producer)
- **Main:** 6716ef5 (run log #236). npm install, determinism 6 (48 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-08c — builder run (producer)
- **Main:** f393d48 (run log #238). npm install, determinism 6 (50 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-09 — builder run (producer)
- **Main:** 5b893d3 (run log #239). npm install, determinism 6 (50 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-09 (night) — nightly QA (qa)
- **Main:** db87ade (run log 2026-12-09, #240). Since the 12-08 nightly only docs/run-log commits (#236–#240); no `src/`,
  `server/`, `test/` or `scripts/ci/` change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 381 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1580 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 414 s |
| features | pass (90 matches, 0 errors; no specials, power-ups or events missing) | 873 s |
| headless 60 | pass (0 errors, 4 draws) | 382 s |
| balance 4 | pass (report) | 257 s |
| online | pass | 50 s |
| online-browser | pass | 134 s |
| online-maps | pass | 6 s |
| online-settings-layout | pass | 14 s |
| browser (static :8123) | pass, no page errors | 65 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | **FAIL** — 8-bot Nimbus, all 4 clients drift from the server digest at T4 (bot 6 y 1439 vs 1725); random server seed, so this is QA-1 again, not a regression (passed 12-07/12-08) | 101 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 72 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 3–6 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 9 / 4 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 3–45 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 197 s |
| wrap-bounds 10 (not in CI) | **FAIL**, unchanged — Temple Crossing seed 787, Magmaw at x=-0.323 (QA-50) | 222 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 177 / 207 / 46 / 41 / 72 / 23 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 132 s |
| ringout-credit (report) | 124/256 = 48.4% of winners show 0 KOs (QA-27, unchanged) | 320 s |
| teams-wipe 1 (report) | 1 same-turn wipe in 30, shared across opposing teams (QA-49, unchanged) | 150 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 267 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass | 77 / 70 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate run tonight is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 12-08 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (`QA_SET=1 node test/qa-playthrough.mjs`, 339 s; four screenshots kept as JPEG plus `report.json` in
  `docs/alpha/qa/2026-12-09/`): Volt v Magmaw on Ember Pit 390x844 (DEFEAT, Nova T9), Bulwark v Phantom+Skyla on Frozen
  Keel 1280x720 (VICTORY), Ricochet v Gravitas on Canopy Ruins 390x844 (DEFEAT, Nova T13), Warden in a 6p Teams game on
  Temple Crossing 1280x720 (DEFEAT, Orange team T8), Skyla v three on Neon Alley 390x844 (DEFEAT, Kilo T14). All five
  reached results with no page errors and no non-finite or off-map bots. **No new bugs.** Repeats only: QA-5 (turn label
  wraps, 3/3 portrait matches) in `m1-emberpit-390x844-plan-T5.jpg`, where QA-6/QA-22 also show (Nova off the right edge,
  only "REA…" of its READY tag visible); QA-4 (results Player/Died columns off-screen at 390x844, 3/3) in
  `m3-canopyruins-390x844-result.jpg`; QA-7 (desktop roster over the right-hand terrain and a Static Field arc) and QA-21
  ("TOXIN!" callout on Nova's nameplate) in `m4-templecrossing-1280x720-resolve-T6.jpg`; QA-15 (portrait playback frames
  Neon Alley so wide the bots are tiny) and QA-29 (faded callout under Nova's nameplate) in
  `m5-neonalley-390x844-resolve-T6.jpg`; QA-20 (Toxin cloud hides Juno's nameplate on Frozen Keel); QA-8 (every result
  says one turn more than the last death turn); QA-27/QA-3 (Frozen Keel winner Bulwark with 0 KOs and 25 dealt; Neon
  Alley's Bulwark dead T3 with 0 dealt).
- **Filed:** nothing new. **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30; online-8p failed again tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-12-09b — builder run (producer)
- **Main:** 653fa45 (QA nightly #241). npm install, determinism 6 (29 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-09c — builder run (producer)
- **Main:** 3f18b9b (run log #242). npm install, determinism 6 (48 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15, no new comments. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-10 — builder run (producer)
- **Main:** 43b52cf (run log #243). npm install, determinism 6 (43 s), rules, spawns — all pass.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15, no new comments. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-10 (night) — nightly QA (qa)
- **Main:** 3781927 (run log 2026-12-10, #244). Since the 12-09 nightly only run-log commits (#242–#244); no `src/`,
  `server/`, `test/` or `scripts/ci/` change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 192 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1003 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 206 s |
| features | pass (0 errors; no specials, power-ups or events missing) | 535 s |
| headless 60 | pass (0 errors) | 266 s |
| balance 4 | pass (report) | 180 s |
| balance-gate 2 | pass | 138 s |
| online | pass | 49 s |
| online-browser | pass | 74 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 12 s |
| browser (static :8123) | pass, no page errors | 58 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | **FAIL** — 8-bot Nimbus, all 4 clients drift from the server digest at T4; random server seed, QA-1 again (failed 12-09 too) | 26 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync (known P0 QA-1; fix on held PR #16) | 56 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 2–3 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 5 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 3–33 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 140 s |
| wrap-bounds 10 (not in CI) | **FAIL**, unchanged — Temple Crossing seed 787, Magmaw at x=-0.323 (QA-50) | 163 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 128 / 147 / 44 / 36 / 42 / 21 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 73 s |
| ringout-credit (report) | 124/256 = 48.4% of winners show 0 KOs (QA-27, unchanged) | 200 s |
| teams-wipe 1 (report) | 1 same-turn wipe in 30, shared across opposing teams (QA-49, unchanged) | 98 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 197 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass | 59 / 55 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate run tonight is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 12-09 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (`QA_SET=2 node test/qa-playthrough.mjs`, 179 s; four screenshots kept as JPEG plus `report.json` in
  `docs/alpha/qa/2026-12-10/`): Magmaw v Ricochet on Magma Works 1280x720 (DEFEAT, Nova T7), Phantom v Warden+Volt on
  Glacier Fortress 390x844 (DEFEAT, Nova T7), Gravitas v Skyla on Cloud Steps 1280x720 (VICTORY T3), Bulwark in a 4p Teams
  game on Nimbus Reach 390x844 (DEFEAT, Orange team T7), Volt v four on Skyline Grid 1280x720 (DEFEAT, Mira T9). All five
  reached results with no page errors and no non-finite or off-map bots. **No new bugs.** Repeats only: QA-5 (turn label
  wraps, 2/2 portrait matches) in `m2-glacierfort-390x844-plan-T5.jpg`; QA-4 (results Player/Died columns off-screen at
  390x844, 2/2); QA-15 (portrait playback frames Nimbus so wide the whole level sits in the bottom sixth, bots tiny) and
  QA-9 (SKIP nearly invisible on the bright sky) in `m4-nimbus-390x844-resolve-T2.jpg`; QA-9 again on Cloud Steps
  1280x720 in `m3-cloudsteps-1280x720-resolve-T2.jpg`; QA-3 (Skyline Grid's Nova/Gravitas dies T2 with 0 dealt and 0 taken)
  and QA-7 (desktop roster over the right-hand buildings) in `m5-skylinegrid-1280x720-resolve-T2.jpg`; QA-8 (every result
  says one turn more than the last death turn); QA-27 (Skyline Grid winner Mira credited 1 KO for 4 deaths).
- **Filed:** nothing new. **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30; online-8p failed again tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-12-10b — builder run (producer)
- **Main:** d70481c (QA nightly #245). npm install, determinism 6, rules, spawns — all pass (29 s together).
  Latest main Pages deploy green.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last activity
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-10c — builder run (producer)
- **Main:** 0ff16b6 (run log #246). npm install, determinism 6, rules, spawns — all pass (29 s together).
  Latest main Pages deploy green.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, no activity
  since 10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-11 — builder run (producer)
- **Main:** 4f878f4 (run log #247). npm install, determinism 6, rules, spawns — all pass (41 s together).
  Latest main Pages deploy green.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, no activity
  since 10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-11 (night) — nightly QA (qa)
- **Main:** 7d13840 (run log 2026-12-11, #248). Since the 12-10 nightly only run-log commits (#245–#248); no `src/`,
  `server/`, `test/` or `scripts/ci/` change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 244 s |
| rules | pass | 2 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1277 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 380 s |
| features | pass (0 errors; no specials, power-ups or events missing) | 668 s |
| headless 60 | pass (0 errors) | 243 s |
| balance 4 | pass (report) | 248 s |
| balance-gate 2 | pass | 163 s |
| online | pass | 50 s |
| online-browser | pass | 115 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 8 s |
| browser (static :8123) | pass, no page errors | 51 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass tonight — 8-bot Nimbus, 7 turns, all 4 clients digest-identical (random server seed; failed 12-09 and 12-10, so QA-1 is not fixed) | 21 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync, same as last night (known P0 QA-1; fix on held PR #16) | 38 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 2–3 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 6 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 3–33 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 122 s |
| wrap-bounds 10 (not in CI) | **FAIL**, unchanged — Temple Crossing seed 787, Magmaw at x=-0.323 (QA-50) | 156 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 141 / 130 / 46 / 38 / 64 / 22 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 109 s |
| ringout-credit (report) | 124/256 = 48.4% of winners show 0 KOs (QA-27, unchanged) | 291 s |
| teams-wipe 1 (report) | 1 same-turn wipe in 30, shared across opposing teams (QA-49, unchanged) | 136 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 267 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass | 67 / 59 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate run tonight is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 12-10 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (set 1, `node test/qa-playthrough.mjs`, 323 s; four screenshots kept as JPEG plus `report.json` in
  `docs/alpha/qa/2026-12-11/`): Volt v Magmaw on Ember Pit 390x844 (DEFEAT, Nova T13), Bulwark v Phantom+Skyla on Frozen
  Keel 1280x720 (VICTORY T11), Ricochet v Gravitas on Canopy Ruins 390x844 (DEFEAT, Nova T14), Warden in a 6p Teams game on
  Temple Crossing 1280x720 (DEFEAT, Orange team T8), Skyla v three on Neon Alley 390x844 (DEFEAT, Kilo T9). All five reached
  results with no page errors and no non-finite or off-map bots. **No new bugs.** Repeats only: QA-5 (turn label wraps,
  3/3 portrait matches) in `m5-neonalley-390x844-plan-T5.jpg`; QA-4 (results Player/Died columns off-screen at 390x844,
  3/3); QA-15 (portrait playback frames Ember Pit so the level sits in the bottom fifth) in
  `m1-emberpit-390x844-resolve-T6.jpg`; QA-13 ("You (you)") in `m4-templecrossing-1280x720-plan-T5.jpg`; QA-23
  (see-through results table) and QA-27 (Temple Crossing: 4 deaths, 1 KO credited; Volt dealt 120 for 0 KOs) in
  `m4-templecrossing-1280x720-result.jpg`; QA-3 (Frozen Keel's Nova/Phantom dies T4 with 0 dealt, Temple Crossing's
  Juno/Magmaw dies T2 having taken 15); QA-8 (every result says one turn more than the last death turn).
- **Filed:** nothing new. **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main and no new crash or desync was found.

## 2026-12-11b — builder run (producer)
- **Main:** 04ecd12 (QA nightly #249). npm install, determinism 6, rules, spawns — all pass (38 s together).
  Latest main Pages deploy green.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, no activity
  since 10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-11c — builder run (producer)
- **Main:** 51e24c7 (run log #250). npm install, determinism 6, rules, spawns — all pass (31 s together).
  Latest main Pages deploy green.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, no activity
  since 10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-12 — builder run (producer)
- **Main:** 90a1d5c (run log #251). npm install, determinism 6, rules, spawns — all pass (50 s together).
  Latest main Pages deploy green.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, no activity
  since 10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-12 (night) — nightly QA (qa)
- **Main:** be4a70b (run log 2026-12-12, #252). Since the 12-11 nightly only run-log commits (#249–#252); no `src/`,
  `server/`, `test/` or `scripts/ci/` change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three to five lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 233 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1170 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 359 s |
| features | pass (0 errors; no specials, power-ups or events missing) | 636 s |
| headless 60 | pass (0 errors) | 257 s |
| balance 4 | pass (report) | 218 s |
| balance-gate 2 | pass | 90 s |
| online | pass | 50 s |
| online-browser | pass | 139 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 14 s |
| browser (static :8123) | pass, no page errors | 69 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL** tonight — 8-bot Nimbus, all 4 clients diverge from the server at turn 3 (bot 2 HP 105 vs 120), then converge on the final digest (random server seed; passed 12-11, failed 12-09/12-10 — QA-1) | 100 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync, same as last night (known P0 QA-1; fix on held PR #16) | 39 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–3 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 4 / 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 4–58 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 160 s |
| wrap-bounds 10 (not in CI) | **FAIL**, unchanged — Temple Crossing seed 787, Magmaw at x=-0.323 (QA-50) | 196 s |
| roster-dead-row (new tonight, not in CI) | **FAIL** — dead roster row backing alpha 0.36 (QA-51) | 0 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 140 / 148 / 49 / 46 / 56 / 22 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 111 s |
| ringout-credit (report) | 124/256 = 48.4% of winners show 0 KOs (QA-27, unchanged) | 233 s |
| teams-wipe 1 (report) | 1 same-turn wipe in 30, shared across opposing teams (QA-49, unchanged) | 104 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 219 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass | 65 / 61 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate run tonight is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 12-11 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (set 2, `QA_SET=2 node test/qa-playthrough.mjs`, 300 s; four screenshots kept as JPEG plus
  `report.json` in `docs/alpha/qa/2026-12-12/`): Magmaw v Ricochet on Magma Works 1280x720 (VICTORY T8), Phantom v
  Warden+Volt on Glacier Fortress 390x844 (DEFEAT, Juno T11), Gravitas v Skyla on Cloud Steps 1280x720 (VICTORY T12),
  Bulwark in a 4p Teams game on Nimbus Reach 390x844 (DEFEAT, Orange team T10), Volt v four on Skyline Grid 1280x720
  (DEFEAT, Mira T9). All five reached results with no page errors and no non-finite or off-map bots.
  **New: QA-51** (P3, client-ui) — eliminated bots' roster rows fade the whole row to `opacity: 0.4`, so the panel
  drops to 0.36 alpha and Skyline Grid's string lights and a lit sign show through "Juno"/"Kilo"
  (`m5-skylinegrid-1280x720-plan-T5.jpg`). Repeats only otherwise: QA-5 (turn label wraps, 2/2 portrait matches);
  QA-4 (results Player/Died columns off-screen at 390x844, 2/2; `m4-nimbus-390x844-result.jpg`); QA-33 (ELIMINATED ·
  SPECTATING orphan dot) and QA-15 (portrait playback framing) in `m2-glacierfort-390x844-plan-T5.jpg`; QA-21 ("Repair
  Kit" label over Nova's nameplate) in `m3-cloudsteps-1280x720-resolve-T6.jpg`; QA-20 (Magma Works explosion hides
  the player's bot, resolve T6); QA-13 ("You (you)"); QA-3 (Nimbus's Juno/Phantom dies T3 with 0 taken, Skyline's
  Juno/Warden dies T2 with 0 taken); QA-8 (every result says one turn more than the last death turn).
- **Filed:** QA-51. **Tests added:** `test/roster-dead-row.mjs` (fails on main until QA-51 lands).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, online-8p failed tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-12-12b — builder run (producer)
- **Main:** 573851a (QA nightly #253). npm install, determinism 6, rules, spawns — all pass (35 s together).
  Latest main Pages deploy green.
- **Backlog:** unchanged apart from tonight's QA-51 (M1, P3). M0 open: M0-06 (blocked, PR #8 `hold`, waits on
  H-04), M0-09 (depends on M0-06), QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still
  open with `hold`, no activity since 10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-12c — builder run (producer)
- **Main:** 89226da (run log #254). npm install, determinism 6, rules, spawns — all pass (43 s together).
  Latest main Pages deploy green.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, no activity
  since 10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-13 — builder run (producer)
- **Main:** 1ff4abc (run log #255). npm install, determinism 6, rules, spawns — all pass (31 s together).
  Latest main Pages deploy green.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, no activity
  since 10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-13 (night) — nightly QA (qa)
- **Main:** 87466e4 (run log 2026-12-13, #256). Since the 12-12 nightly only run-log commits (#254–#256); no `src/`,
  `server/`, `test/` or `scripts/ci/` change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three to four lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 200 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1215 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 295 s |
| features | pass (0 errors; no specials, power-ups or events missing) | 652 s |
| headless 60 | pass (0 errors) | 223 s |
| balance 4 | pass (report) | 393 s |
| balance-gate 2 | pass | 146 s |
| online | pass | 50 s |
| online-browser | pass | 83 s |
| online-maps | pass | 6 s |
| online-settings-layout | pass | 11 s |
| browser (static :8123) | pass, no page errors | 58 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL** — 8-bot Nimbus, all 4 clients diverge from the server at turn 9, then converge on the final digest (random server seed; QA-1) | 55 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync, unchanged (known P0 QA-1; fix on held PR #16) | 35 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 2–4 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 6 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 2–33 s |
| roster-dead-row (not in CI) | **FAIL**, unchanged (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 103 s |
| wrap-bounds 10 (not in CI) | **FAIL**, unchanged — Temple Crossing seed 787, Magmaw at x=-0.323 (QA-50) | 138 s |
| terrain-embed / rematch-record / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 110 / 147 / 47 / 36 / 39 / 21 s |
| team-win-credit (report) | 18 of 23 team wins leave out 34 dead teammates (QA-28, unchanged) | 78 s |
| ringout-credit (report) | 124/256 = 48.4% of winners show 0 KOs (QA-27, unchanged) | 176 s |
| teams-wipe 1 (report) | 1 same-turn wipe in 30, shared across opposing teams (QA-49, unchanged) | 85 s |
| ai-selfkill 1 (report) | 58/280 undamaged self-eliminations (20.7%, unchanged) — QA-3 | 173 s |
| overkill-stats 1 / hp-bounds 1 (not in CI) | pass | 55 / 52 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate run tonight is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 12-12 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (set 3, `QA_SET=3 node test/qa-playthrough.mjs`, 244 s; four screenshots kept as JPEG plus
  `report.json` in `docs/alpha/qa/2026-12-13/`): Skyla v Phantom on Canopy Ruins 1280x720 (DEFEAT, Nova T11), Gravitas
  v Volt+Warden on Skyline Grid 390x844 (DEFEAT, Nova T9), Ricochet in a 4p Teams game on Glacier Fortress 1280x720
  (DEFEAT, Orange team T4), Magmaw v Bulwark on Cloud Steps 390x844 (DEFEAT, Nova T7), Phantom v five on Magma Works
  1280x720 (DEFEAT, Mira T9). All five reached results with no page errors and no non-finite or off-map bots.
  An extra probe of Main / Botpedia / How to Play / Friends / Online at 390x844 and 1280x720 found no off-screen,
  clipped or sub-11px text and no page errors.
  **No new bugs.** Repeats only: QA-20 (Toxic cloud hides "You", `m1-canopyruins-1280x720-resolve-T6.jpg`); QA-14's
  faded "AIR STRIKE" callout now also seen on Canopy Ruins (same shot); QA-10 (Juno's HP bar over "You", and QA-25
  square smoke, `m3-glacierfort-1280x720-resolve-T2.jpg`); QA-9 (SKIP near-invisible on Cloud Steps) and QA-17
  ("You KO") in `m4-cloudsteps-390x844-resolve-T6.jpg`; QA-7 (the six-row roster covers Ozzy's nameplate on Magma
  Works, `m5-magmaworks-1280x720-resolve-T2.jpg`); QA-5 (turn label wraps, 2/2 portrait matches); QA-4 (results
  Player/Died columns off-screen at 390x844, 2/2); QA-6, QA-15, QA-18 (portrait plan/playback framing); QA-23 (birds
  and a power-up show through the results table); QA-13 ("You (you)"); QA-8 (results say one turn more than the last
  death turn, 5/5); QA-27/47 (Magma Works winner Mira shows 0 KOs, 3 of 5 deaths credited).
- **Filed:** none. **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, online-8p failed tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-12-13b — builder run (producer)
- **Main:** c557364 (QA nightly #257). npm install, determinism 6, rules, spawns — all pass (31 s together).
  Latest main Pages deploy green.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last update
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-13c — builder run (producer)
- **Main:** 5dc3a96 (run log #258). npm install, determinism 6, rules, spawns — all pass (30 s together).
  Latest main Pages deploy green.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last update
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-14 — builder run (producer)
- **Main:** 5e5dec5 (run log #259). npm install, determinism 6, rules, spawns — all pass (30 s together).
  Latest main Pages deploy green.
- **Backlog:** unchanged. M0 open: M0-06 (blocked, PR #8 `hold`, waits on H-04), M0-09 (depends on M0-06),
  QA-1 (P0, PR #16 `hold`, waits on H-05). PRs #8/#16 re-checked via REST: still open with `hold`, last update
  10-14/10-15. No HUMAN_QUEUE item DONE; D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 + "Update branch"), H-04 (`human-approved` on #8), or D-7 → yes.

## 2026-12-14 (night) — nightly QA (qa)
- **Main:** 5bed298 (run log 2026-12-14, #260). Since the 12-13 nightly only run-log commits (#258–#260); no `src/`,
  `server/`, `test/` or `scripts/ci/` change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three to four lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 286 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1212 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 357 s |
| features | pass (0 errors; no specials, power-ups or events missing) | 691 s |
| headless 60 | pass (0 errors) | 286 s |
| balance 4 | pass (report) | 349 s |
| balance-gate 2 | pass | 77 s |
| online | pass | 50 s |
| online-browser | pass | 99 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 11 s |
| browser (static :8123) | pass, no page errors | 59 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | **FAIL** — 8-bot Nimbus, all 4 clients diverge from the server at turn 5, then converge on the final digest (random server seed; QA-1) | 141 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync, unchanged (known P0 QA-1; fix on held PR #16) | 79 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–3 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 4 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 1–23 s |
| roster-dead-row (not in CI) | **FAIL**, unchanged (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 120 s |
| wrap-bounds 10 (not in CI) | **FAIL**, unchanged — Temple Crossing seed 787, Magmaw at x=-0.323 (QA-50) | 137 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 110 / 45 / 36 / 39 / 21 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Report-only suites not re-run tonight (team-win-credit,
  ringout-credit, teams-wipe, ai-selfkill, overkill-stats, hp-bounds, rematch-record): seeded, and no code changed since
  their 12-13 run. Every CI gate run tonight is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 12-13 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (set 1, `node test/qa-playthrough.mjs`, 296 s; four screenshots kept as JPEG plus `report.json` in
  `docs/alpha/qa/2026-12-14/`): Volt v Magmaw on Ember Pit 390x844 (DEFEAT, Nova T13), Bulwark v Phantom+Skyla on Frozen
  Keel 1280x720 (DEFEAT, Juno T9), Ricochet v Gravitas on Canopy Ruins 390x844 (DEFEAT, Nova T8), Warden in a 6p Teams
  game on Temple Crossing 1280x720 (DEFEAT, Orange team T14), Skyla v three on Neon Alley 390x844 (DEFEAT, Juno T9).
  All five reached results with no page errors and no non-finite bots. One off-map bot: Temple Crossing T2,
  "You" (Warden) alive at x=46.543 on a width-46 map — the right-edge side of **QA-50** (so far only x < 0 was seen);
  noted in QA-50's log with `m4-templecrossing-1280x720-resolve-T2.jpg`. A 150-seed headless scan of that lineup found
  no seeded right-edge repro.
  Other repeats only: QA-16 (Juno's "-25" over her HP number), QA-26/29 ("SHOCKWIRE!" pill and "Shockwire" label
  stacked on Nova's nameplate) and QA-25 (square smoke) in `m2-frozenkeel-1280x720-resolve-T6.jpg`; QA-5 (turn label
  wraps, 3/3 portrait matches), QA-6/22 (Nova, "You" and READY! piled up at the right edge) in
  `m3-canopyruins-390x844-plan-T5.jpg`; QA-4 (results Player/Died columns off-screen at 390x844, 3/3); QA-15 (Ember Pit
  portrait playback leaves the level in the bottom fifth) and QA-14 (faded "AIR STRIKE"); QA-51 (dead roster rows
  see-through on Temple Crossing T5); QA-23 (see-through results table), QA-27 (Temple Crossing: 5 deaths, 1 KO
  credited) and QA-3 (Juno/Magmaw dies T2 having dealt 25 and taken 0) in `m4-templecrossing-1280x720-result.jpg`;
  QA-13 ("You (you)"); QA-8 (every result says one turn more than the last death turn, 5/5).
- **Filed:** none (right-edge sighting appended to QA-50). **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, online-8p failed tonight), unchanged; waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-12-14b — builder run (producer)
- **Main:** b72ff51 (QA nightly #261). npm install, determinism 6, rules, spawns all pass (29 s together).
  The latest Pages deploy on main is green.
- **Backlog:** unchanged. M0 is still open: M0-06 is blocked (PR #8 has `hold` and waits on H-04), M0-09 depends
  on M0-06, and QA-1 (P0) has PR #16 on `hold` waiting on H-05. I re-checked PRs #8 and #16 through REST: both are
  still open with `hold` and were last updated on 10-14 and 10-15. No HUMAN_QUEUE item is DONE and D-7 is still
  "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16, then "Update branch"), H-04 (add `human-approved` to #8),
  or set D-7 to yes.

## 2026-12-14c — builder run (producer)
- **Main:** 7a4e057 (run log #262). npm install, determinism 6, rules, spawns all pass (32 s together).
  The latest Pages deploy on main is green.
- **Backlog:** unchanged. M0 is still open: M0-06 is blocked (PR #8 has `hold` and waits on H-04), M0-09 depends
  on M0-06, and QA-1 (P0) has PR #16 on `hold` waiting on H-05. Re-checked PRs #8 and #16 through REST: both still
  open with `hold`, last updated 10-14 and 10-15. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16, then "Update branch"), H-04 (add `human-approved` to #8),
  or set D-7 to yes.

## 2026-12-15 — builder run (producer)
- **Main:** 73c7998 (run log #263). npm install, determinism 6, rules, spawns all pass (44 s together).
  The Pages deploy for 73c7998 failed in `actions/deploy-pages` ("No artifacts named github-pages were found",
  GitHub API fetch error) after the build and upload steps succeeded — a GitHub-side hiccup, not a code fault;
  this run log's merge triggers a fresh deploy.
- **Backlog:** unchanged. M0 is still open: M0-06 is blocked (PR #8 has `hold` and waits on H-04), M0-09 depends
  on M0-06, and QA-1 (P0) has PR #16 on `hold` waiting on H-05. Re-checked PRs #8 and #16 through REST: both still
  open with `hold`, last updated 10-14 and 10-15. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16, then "Update branch"), H-04 (add `human-approved` to #8),
  or set D-7 to yes.

## 2026-12-15 (night) — nightly QA (qa)
- **Main:** 7906ea1 (run log 2026-12-15, #264). Since the 12-14 nightly only run-log commits (#261–#264); no `src/`,
  `server/`, `test/` or `scripts/ci/` change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`).
- **Suites (2 cores, three to four lanes in parallel, so wall times include contention):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 203 s |
| rules | pass | 2 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1130 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 280 s |
| features | pass (90 matches, 0 errors; no specials, power-ups or events missing) | 631 s |
| headless 60 | pass (0 errors, 4 draws) | 246 s |
| balance 4 | pass (report) | 311 s |
| balance-gate 2 | pass | 80 s |
| online | pass | 50 s |
| online-browser | pass | 121 s |
| online-maps | pass | 5 s |
| online-settings-layout | pass | 11 s |
| browser (static :8123) | pass, no page errors | 58 s |
| mapid | pass | 2 s |
| online-8p (not in CI) | pass tonight — 8-bot Nimbus, 17 turns, all 4 clients digest-identical (random server seed; it failed last night, so QA-1 is still seed-dependent) | 55 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync, unchanged (known P0 QA-1; fix on held PR #16) | 57 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–2 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 5 / 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 2–29 s |
| roster-dead-row (not in CI) | **FAIL**, unchanged (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged — 15 named KOs missing (QA-47) | 122 s |
| wrap-bounds 10 (not in CI) | **FAIL**, unchanged — Temple Crossing seed 787, Magmaw at x=-0.323 (QA-50) | 142 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze (not in CI) | pass | 123 / 45 / 37 / 42 / 21 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Report-only suites not re-run tonight (team-win-credit,
  ringout-credit, teams-wipe, ai-selfkill, overkill-stats, hp-bounds, rematch-record): seeded, and no code changed since
  their last run. Every CI gate run tonight is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 12-14 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (set 2, `QA_SET=2 node test/qa-playthrough.mjs`, 295 s; four screenshots kept as JPEG plus
  `report.json` in `docs/alpha/qa/2026-12-15/`): Magmaw v Ricochet on Magma Works 1280x720 (DEFEAT, Nova T7),
  Phantom v Warden+Volt on Glacier Fortress 390x844 (DEFEAT, Nova T13), Gravitas v Skyla on Cloud Steps 1280x720
  (VICTORY T5), Bulwark in a 4p Teams game on Nimbus Reach 390x844 (DEFEAT, Orange team T16), Volt v four on
  Skyline Grid 1280x720 (DEFEAT, Mira T8). All five reached results with no page errors, no non-finite and no
  off-map bots.
  Repeats only: QA-51 (Nova and Kilo dead rows see-through) and QA-6/22 (Mira, "You" and READY! piled at the right
  edge) in `m5-skylinegrid-1280x720-plan-T5.jpg`; QA-15 (Nimbus portrait playback leaves the level in the bottom
  fifth), QA-22 (Kilo's nameplate cut at the left edge) and QA-9 (SKIP near-invisible on bright sky; also Cloud Steps
  desktop) in `m4-nimbus-390x844-resolve-T6.jpg`; QA-3 (Juno/Volt falls into the Glacier Fortress gap T6 having taken
  0 damage; Nova/Gravitas the same on Skyline Grid T4) in `m2-glacierfort-390x844-resolve-T6.jpg`; QA-4 (results
  Player/Died columns off-screen at 390x844, 2/2 portrait matches), QA-23 (see-through results table) and QA-28 (only
  the surviving Orange player highlighted) in `m4-nimbus-390x844-result.jpg`; QA-5 (turn label wraps, 2/2 portrait
  matches); QA-25 (square smoke, Magma Works T6 and Cloud Steps T2); QA-48 (aim line over own HP chip, Magma Works T5);
  QA-27 (Skyline Grid: 4 deaths, 1 KO credited); QA-13 ("You (you)"); QA-8 (every result says one turn more than
  the last death turn, 5/5).
- **Filed:** none. **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-12-15b — builder run (producer)
- **Main:** 959d0bd (QA nightly #265). npm install, determinism 6, rules, spawns all pass (33 s together).
  The Pages deploy for 959d0bd failed again in `actions/deploy-pages` ("Fetching artifact metadata failed" /
  "No artifacts named github-pages") after build and upload succeeded — the same GitHub-side fault as 73c7998;
  the previous run log's merge (7906ea1) deployed fine, so this run log's merge should redeploy.
- **Backlog:** unchanged. M0 is still open: M0-06 is blocked (PR #8 has `hold` and waits on H-04), M0-09 depends
  on M0-06, and QA-1 (P0) has PR #16 on `hold` waiting on H-05. Re-checked PRs #8 and #16 through REST: both still
  open with `hold`, last updated 10-14 and 10-15, no new comments. No HUMAN_QUEUE item is DONE and D-7 is still
  "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16, then "Update branch"), H-04 (add `human-approved` to #8),
  or set D-7 to yes.

## 2026-12-15c — builder run (producer)
- **Main:** 5065289 (run log #266). npm install, determinism 6, rules, spawns all pass (32 s together). The Pages
  deploy for 5065289 succeeded (the 959d0bd failure was the GitHub-side artifact fault noted in 2026-12-15b).
- **Backlog:** unchanged. M0 still open: M0-06 blocked (PR #8 `hold`, waits on H-04), M0-09 depends on M0-06,
  QA-1 (P0) has PR #16 on `hold` waiting on H-05. Re-checked #8 and #16 through REST: open, `hold`, no new comments
  since 10-14 / 10-15. HUMAN_QUEUE unchanged since 12-02; no item DONE and D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16, then "Update branch"), H-04 (add `human-approved` to #8),
  or set D-7 to yes.

## 2026-12-16 — builder run (producer)
- **Main:** fd436e9 (run log #267). npm install, determinism 6, rules, spawns all pass (31 s together). The Pages
  deploy for fd436e9 failed again in `actions/deploy-pages` ("No artifacts named github-pages") — the same
  intermittent GitHub-side fault as 959d0bd; 5065289 deployed fine, so this run log's merge should redeploy.
- **Backlog:** unchanged. M0 still open: M0-06 blocked (PR #8 `hold`, waits on H-04), M0-09 depends on M0-06,
  QA-1 (P0) has PR #16 on `hold` waiting on H-05. Re-checked #8 and #16 through REST: open, `hold`, no new comments
  since 10-14 / 10-15. HUMAN_QUEUE unchanged since 12-03; no item DONE and D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16, then "Update branch"), H-04 (add `human-approved` to #8),
  or set D-7 to yes.

## 2026-12-16 (night) — nightly QA (qa)
- **Main:** 3f0cb98 (run log 2026-12-16, #268). Since the 12-15 nightly only run-log commits (#266–#268); no `src/`,
  `server/`, `test/` or `scripts/ci/` change, so every seeded suite matches last night. Chromium 1243
  (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` — note `chrome-linux64`; the `chrome-linux/chrome` glob in
  CLAUDE.md matches nothing in this image, so the first browser pass tonight ran with no browser and was re-run).
- **Suites (2 cores, run one at a time, so wall times are uncontended):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 127 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 697 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 200 s |
| features | pass (0 errors; no specials, power-ups or events missing) | 344 s |
| headless 60 | pass (0 errors, 4 draws) | 125 s |
| balance 4 | pass (report) | 148 s |
| balance-gate 2 | pass | 74 s |
| online | pass | 49 s |
| online-browser | pass | 87 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 7 s |
| browser (static :8123) | pass, no page errors | 47 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass — 8-bot Nimbus, 8 turns, all 4 clients digest-identical (random server seed) | 27 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync, unchanged (known P0 QA-1; fix on held PR #16) | 28 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–2 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 3 / 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 1–25 s |
| roster-dead-row (not in CI) | **FAIL**, unchanged (QA-51) | 0 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Not re-run tonight (seeded, no code change since their last
  run): dead-killer-credit, wrap-bounds, terrain-embed, rotate-midmatch, quit-requeue, playback-speed, pause-freeze,
  team-win-credit, ringout-credit, teams-wipe, ai-selfkill, overkill-stats, hp-bounds, rematch-record.
  Every CI gate run tonight is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 12-15 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (set 3, `QA_SET=3 node test/qa-playthrough.mjs`, 206 s; four screenshots kept as JPEG plus
  `report.json` in `docs/alpha/qa/2026-12-16/`): Skyla v Phantom on Canopy Ruins 1280x720 (DEFEAT, Nova T16),
  Gravitas v Volt+Warden on Skyline Grid 390x844 (DEFEAT, Juno T5), Ricochet in a 4p Teams game on Glacier Fortress
  1280x720 (DEFEAT, Orange team T7), Magmaw v Bulwark on Cloud Steps 390x844 (VICTORY T8), Phantom v five on
  Magma Works 1280x720 (DEFEAT, Nova T6). All five reached results with no page errors, no non-finite and no
  off-map bots.
  Repeats only: QA-3 (Kilo/Magmaw dies T1 on Glacier Fortress having dealt and taken 0; Kilo/Ricochet the same on
  Magma Works T2, "Kilo KO" in `m5-magmaworks-1280x720-resolve-T2`); QA-27/47 (Magma Works: 5 deaths, 0 KOs credited
  to anyone, `m5-magmaworks-1280x720-result.jpg`); QA-23 (see-through results table, same shot); QA-16 (damage
  numbers over Juno's and Nova's HP chips, `m3-glacierfort-1280x720-resolve-T2.jpg`); QA-29 ("-20"/"-25" over the
  "Repair Kit" label, Magma Works resolve T2); QA-51 (Kilo's dead row,
  same shot); QA-15 (Skyline Grid portrait playback leaves the level in the bottom fifth,
  `m2-skylinegrid-390x844-resolve-T2.jpg`); QA-6 (Skyline Grid portrait plan T1: both opponents off-screen);
  QA-9 (disabled FIRE near-invisible on Cloud Steps sky) and QA-5 (turn label wraps, 2/2 portrait matches) in
  `m4-cloudsteps-390x844-plan-T5.jpg`; QA-4 (results Player/Died columns off-screen at 390x844, 2/2 portrait);
  QA-13 ("You (you)"); QA-8 (every result says one turn more than the last death turn, 5/5).
- **Filed:** none. **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-12-16b — builder run (producer)
- **Main:** 4e1c049 (QA nightly #269). npm install, determinism 6, rules, spawns, features, online all pass locally.
- **Backlog:** unchanged. M0 still open: M0-06 blocked (PR #8 `hold`, waits on H-04), M0-09 depends on M0-06,
  QA-1 (P0) has PR #16 on `hold` waiting on H-05. Re-checked #8 and #16 through REST: open, `hold`, PR #16 last
  updated 2026-10-15. HUMAN_QUEUE unchanged; no item DONE and D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16, then "Update branch"), H-04 (add `human-approved` to #8),
  or set D-7 to yes.

## 2026-12-16c — builder run (producer)
- **Main:** 5ae3094 (run log #270). npm install, determinism 6 (43 s), rules, spawns, features (466 s), online (49 s)
  all pass locally.
- **Backlog:** unchanged. M0 still open: M0-06 blocked (PR #8 `hold`, waits on H-04), M0-09 depends on M0-06,
  QA-1 (P0) has PR #16 on `hold` waiting on H-05. Re-checked #8 and #16 through REST: open, `hold`, no activity
  since 2026-10-15. HUMAN_QUEUE unchanged; no item DONE and D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16, then "Update branch"), H-04 (add `human-approved` to #8),
  or set D-7 to yes.

## 2026-12-17 — builder run (producer)
- **Main:** 1ed2f2b (run log #271). npm install, determinism 6 (46 s), rules, spawns, features (470 s), online (50 s)
  all pass locally.
- **Backlog:** unchanged. M0 still open: M0-06 blocked (PR #8 `hold`, waits on H-04), M0-09 depends on M0-06,
  QA-1 (P0) has PR #16 on `hold` waiting on H-05. Re-checked #8 and #16 through REST: open, `hold`, no activity
  since 2026-10-15. HUMAN_QUEUE unchanged; no item DONE and D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16, then "Update branch"), H-04 (add `human-approved` to #8),
  or set D-7 to yes.

## 2026-12-17 (night) — nightly QA (qa)
- **Main:** 9b8b289 (run log 2026-12-17, #272). Since the 12-16 nightly only run-log commits (#270–#272); no `src/`,
  `server/`, `test/` or `scripts/ci/` change, so every seeded suite matches last night. Chromium 1243 at
  `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` (the CLAUDE.md path matches nothing; filed as QA-52).
- **Suites (2 cores, run one at a time, so wall times are uncontended):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 101 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 577 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 155 s |
| features | pass (0 errors; no specials, power-ups or events missing) | 282 s |
| headless 60 | pass (0 errors, 4 draws) | 130 s |
| balance 4 | pass (report) | 148 s |
| balance-gate 2 | pass | 67 s |
| online | pass | 49 s |
| online-browser | pass | 82 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 6 s |
| browser (static :8123) | pass, no page errors | 45 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass — 8-bot Nimbus, 9 turns, all 4 clients digest-identical (random server seed) | 29 s |
| net-parity (not in CI) | **FAIL** — 14/30 matches desync, unchanged (known P0 QA-1; fix on held PR #16) | 26 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–2 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 3 / 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 2–24 s |
| roster-dead-row (not in CI) | **FAIL**, unchanged (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged (QA-47: 15 named KOs missing from the killer's stats) | 105 s |
| wrap-bounds (not in CI) | **FAIL**, unchanged (QA-50: templecrossing teams seed 787, magmaw x=-0.323) | 255 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze / overkill-stats / hp-bounds / rematch-record (not in CI) | pass | 21–167 s |
| team-win-credit / ringout-credit / teams-wipe / ai-selfkill (not in CI, report mode) | exit 0, still report the known bugs (QA-28, 27, 49, 3) | 68–174 s |

  No perf, swarm or ai-usage tests exist in `test/` yet. Every CI gate run tonight is green on main.
- **1v1 balance (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns):** identical to 12-16 (same code, same seeds).

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden 61% just above the band; Skyla 14% and Phantom 16% far below (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (set 1, `node test/qa-playthrough.mjs`, 241 s; four screenshots kept as JPEG plus `report.json`
  in `docs/alpha/qa/2026-12-17/`): Volt v Magmaw on Ember Pit 390x844 (VICTORY T5), Bulwark v Phantom+Skyla on Frozen
  Keel 1280x720 (DEFEAT, Juno/Skyla, last death T19, shown as 20 turns), Ricochet v Gravitas on Canopy Ruins 390x844 (DEFEAT, Nova T10),
  Warden in a 6p Teams game on Temple Crossing 1280x720 (VICTORY, Blue team T7), Skyla v three on Neon Alley 390x844
  (DEFEAT, Kilo T10). All five reached results with no page errors, no non-finite and no off-map bots.
  Repeats only: QA-3 (Nova/Magmaw dies T4 on Ember Pit having taken 0; Kilo/Skyla dies T1 on Temple Crossing having
  dealt 0); QA-27/47 (Temple Crossing: 3 deaths, 0 KOs credited; Frozen Keel: 2 deaths, 0 KOs,
  `m4-templecrossing-1280x720-result.jpg`); QA-23 (see-through results table, power-up pins over the Ozzy row, same
  shot); QA-16/29 (damage numbers over "You"'s HP chip, `m5-neonalley-390x844-resolve-T2.jpg`); QA-15 (Canopy Ruins
  portrait playback leaves the level in the bottom fifth, `m3-canopyruins-390x844-resolve-T6.jpg`); QA-6 (Neon Alley
  portrait plan T5: two of three opponents off-screen); QA-7 (roster panel crowds Juno's nameplate,
  `m2-frozenkeel-1280x720-plan-T5.jpg`); QA-5 (turn label wraps, 3/3 portrait matches); QA-4 (results Player/Died
  columns off-screen at 390x844, 3/3 portrait); QA-13 ("You (you)"); QA-8 (results say one turn more than the last
  death turn, 5/5).
- **Filed:** QA-52 (P3, qa) — CLAUDE.md's Chromium path/glob matches nothing in the cloud image; browser gates fail
  loudly (exit 1), CI unaffected. **Tests added:** none.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), unchanged; waiting on Ganesh's call on PR #16
  (H-05). No CI gate is red on main and no new crash or desync was found.

## 2026-12-17b — builder run (producer)
- **Main:** 3ca8bcc (QA nightly #273). npm install, determinism 6 (45 s), rules, spawns, online (50 s) all pass locally.
- **Backlog:** unchanged. M0 still open: M0-06 blocked (PR #8 `hold`, waits on H-04), M0-09 depends on M0-06,
  QA-1 (P0) has PR #16 on `hold` waiting on H-05. Re-checked #8 and #16 through REST: open, `hold`, no activity
  since 2026-10-15. HUMAN_QUEUE unchanged; no item DONE and D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16, then "Update branch"), H-04 (add `human-approved` to #8),
  or set D-7 to yes.

## 2026-12-17c — builder run (producer)
- **Main:** 5959d73 (run log #274). npm install, determinism 6 (45 s), rules, spawns all pass locally; latest main
  workflow runs green.
- **Backlog:** unchanged. M0 still open: M0-06 blocked (PR #8 `hold`, waits on H-04), M0-09 depends on M0-06,
  QA-1 (P0) has PR #16 on `hold` waiting on H-05. Re-checked #8 and #16 through REST: open, `hold`, no activity
  since 2026-10-15. HUMAN_QUEUE unchanged; no item DONE and D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16, then "Update branch"), H-04 (add `human-approved` to #8),
  or set D-7 to yes.

## 2026-12-18 — builder run (producer)
- **Main:** 8b0be0c (run log #275). npm install, determinism 6 (40 s), rules, spawns all pass locally; latest CI
  runs (#274, #275 branches) and main Pages deploys green.
- **Backlog:** unchanged. M0 still open: M0-06 blocked (PR #8 `hold`, waits on H-04), M0-09 depends on M0-06,
  QA-1 (P0) has PR #16 on `hold` waiting on H-05. Re-checked #8 and #16 through REST: open, `hold`, no activity
  since 2026-10-15. HUMAN_QUEUE unchanged; no item DONE and D-7 still "no", so M1 stays parked.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16, then "Update branch"), H-04 (add `human-approved` to #8),
  or set D-7 to yes.

## 2026-12-18 (night) — nightly QA (qa)
- **Main:** 26ed5d5 (run log 2026-12-18, #276). Since the 12-17 nightly there are only run-log commits (#273–#276), with no
  `src/`, `server/`, `test/` or `scripts/ci/` change. Every seeded suite gives the same numbers as last night. Chromium
  1243 is at `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` (QA-52 still open). The sandbox was slower tonight,
  so stress took 957 s against 577 s last night.
- **Suites (2 cores, run one at a time):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 164 s |
| rules | pass | 0 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 957 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 249 s |
| features | pass (0 errors; no specials, power-ups or events missing) | 382 s |
| headless 60 | pass (0 errors) | 157 s |
| balance 4 | pass (report) | 177 s |
| balance-gate 2 | pass | 87 s |
| online | pass | 50 s |
| online-browser | pass | 94 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 7 s |
| browser (static :8123) | pass, no page errors | 49 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL**: 8-bot Nimbus, 13 turns. All 4 clients diverge from the server digest from turn 4 but agree with each other. This is QA-1 (random server-AI roster); it passed last night | 71 s |
| net-parity (not in CI) | **FAIL**, 14/30 desync, unchanged (QA-1) | 36 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, unchanged (QA-12, 19, 21, 22, 26, 29) | 1–2 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, unchanged (QA-30, QA-20) | 4 / 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, unchanged (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, unchanged (QA-8, 31, 32, 34, 46) | 1–30 s |
| roster-dead-row (not in CI) | **FAIL**, unchanged (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, unchanged (QA-47: 15 named KOs missing) | 121 s |
| wrap-bounds (not in CI) | **FAIL**, unchanged (QA-50: templecrossing teams seed 787, magmaw x=-0.323) | 312 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze / overkill-stats / hp-bounds / rematch-record (not in CI) | pass | 21–154 s |
| team-win-credit / ringout-credit / teams-wipe / ai-selfkill (not in CI, report mode) | exit 0, still report the known bugs (QA-28, 27, 49, 3) | 76–197 s |

  `test/` still has no perf, swarm or ai-usage tests. Every CI gate run tonight is green on main.
- **1v1 balance** (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns), identical to 12-17:

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Warden (61%) is just above the band. Skyla (14%) and Phantom (16%) are far below it (headless 60 FFA: Skyla 0/35
  wins, Phantom 6/39).
- **UI playthroughs** (set 2, `QA_SET=2 node test/qa-playthrough.mjs`, 193 s). Four JPEGs, a zoom crop and
  `report.json` are in `docs/alpha/qa/2026-12-18/`. Matches:
  - Magmaw v Ricochet on Magma Works, 1280x720: DEFEAT, Nova T6.
  - Phantom v Warden+Volt on Glacier Fortress, 390x844: DEFEAT, Juno T10.
  - Gravitas v Skyla on Cloud Steps, 1280x720: VICTORY T6.
  - Bulwark in a 4p Teams game on Nimbus Reach, 390x844: DEFEAT, Orange team T8.
  - Volt v four on Skyline Grid, 1280x720: DEFEAT, Nova T9.

  All five reached the results screen with no page errors and no non-finite or off-map bots. New: **QA-53**. On Cloud
  Steps plan T5, the fixed "Gust next turn" strip covers Nova's nameplate and READY! tag
  (`m3-cloudsteps-plan-T5-announce-zoom.jpg`). Repeats only:
  - QA-27/47: Skyline Grid had 4 deaths and 0 KOs credited (`m5-skylinegrid-1280x720-result.jpg`). On Cloud Steps,
    Skyla died having taken 130 while Gravitas is credited 0 dealt.
  - QA-3: Kilo/Skyla died on T1 having dealt 0.
  - QA-29: READY! and the You/Juno nameplates overprint (`m4-nimbus-390x844-plan-T5.jpg`).
  - QA-6: in Glacier Fortress portrait plan T5, both opponents are off-screen (`m2-glacierfort-390x844-plan-T5.jpg`).
  - QA-9: disabled FIRE and SKIP are near-invisible on Cloud Steps and Nimbus.
  - QA-33: the "ELIMINATED · SPECTATING" dot is orphaned at the end of its line.
  - QA-5: the turn label wraps in 2/2 portrait matches.
  - QA-4: results columns are off-screen in 2/2 portrait matches.
  - QA-13: "You (you)".
  - QA-8: results show one turn more than the last death, 5/5.
- **Filed:** QA-53 (P2, client-ui). **Tests added:** none (QA-53's acceptance specifies one). QA-1 log updated.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30; online-8p failed tonight on its random roster), the
  same root cause as before. It is waiting on Ganesh's call on PR #16 (H-05). No CI gate is red on main and there is
  no new crash or desync class.

## 2026-12-18b — builder run (producer)
- **Main:** 82902d3 (QA nightly #277). npm install, determinism 6 (36 s), rules, spawns, online (49 s) pass locally.
- **Backlog:** no startable task. M0 still open: M0-06 blocked (PR #8 `hold`, H-04), M0-09 depends on M0-06, QA-1 (P0)
  waits on PR #16 (`hold`, H-05). No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1 stays parked.
- **Found and fixed:** PR #16 no longer merged cleanly (conflict in the QA-1 task log, from nightly QA notes), so the
  H-05 steps would have failed. Merged main into the branch, kept both sides, pushed 5793bba; `hold` left on. PR #8 still
  merges cleanly. Earlier run logs reported #16 as "open, hold" without checking whether it merged.
- **Gates on 5793bba (all pass):** determinism 6 44 s, rules 1 s, spawns 0 s, headless 20 40 s, features 355 s, bughunt 2
  77 s, balance-gate 2 83 s (lowest Magmaw 21%), online 50 s, online-browser 60 s, online-maps 3 s,
  online-settings-layout 7 s, browser 48 s. Also net-parity 3 0/30 desynced (main 14/30), ai-purity 1 clean,
  online-8p 3/3. No separate reviewer pass on the merge. Balance table is in the PR body.
- **Tasks attempted:** none new. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 and merge), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-18c — builder run (producer)
- **Main:** 1d518ae. Local, all pass: determinism 6 (33 s), rules 1 s, spawns 0 s, headless 20 (41 s), online (50 s). The
  other gates were not re-run locally; CI was green on the last PR merged (#278).
- **Backlog:** no startable task. M0-06 is blocked (PR #8 `hold`, H-04), M0-09 depends on it, QA-1 (P0) waits on PR #16
  (`hold`, H-05). No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1 stays parked.
- **PR #16:** CI on 5793bba finished green (guard, sim, balance, online) and GitHub reports it mergeable. Noted in H-05.
- **PR #8:** mergeable; `guard` is red as expected until `human-approved` is added.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 and merge), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-19 — builder run (producer)
- **Main:** d9d0071. Local, all pass: determinism 6 (31 s), rules 1 s, spawns 0 s, headless 20 (39 s), online (50 s). The
  other gates were not re-run locally; CI was green on the last PR merged (#279).
- **Backlog:** no startable task. M0-06 is blocked (PR #8 `hold`, H-04), M0-09 depends on it, QA-1 (P0) waits on PR #16
  (`hold`, H-05). No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1 stays parked.
- **PR #16:** still at 5793bba, all four CI gates green, `hold` on. **PR #8:** `guard` red as expected until
  `human-approved` is added.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 and merge), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-19 (night) — nightly QA (qa)
- **Main:** 6ec5f8b (run log 2026-12-19, #280). Since the 12-18 nightly there are only run-log commits (#278–#280), with no
  `src/`, `server/`, `test/` or `scripts/ci/` change. Balance and headless give the same numbers as last night.
- **Suites (2 cores; the suites ran one after another, but the UI playthrough ran alongside balance-gate and stress, so
  those two wall times are a little high):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 93 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 581 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 151 s |
| features | pass (no specials, power-ups or events missing) | 259 s |
| headless 60 | pass (0 errors, 4 draws) | 112 s |
| balance 4 | pass (report) | 136 s |
| balance-gate 2 | pass | 67 s |
| online | pass | 49 s |
| online-browser | pass | 75 s |
| online-maps | pass | 2 s |
| online-settings-layout | pass | 6 s |
| browser (static :8123) | pass | 44 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass tonight (Nimbus, 10 turns, all 4 clients match the server). It failed on 12-18; the AI roster is random | 31 s |
| net-parity (not in CI) | **FAIL**, 14/30 desync, unchanged (QA-1) | 24 s |
| floor-edge (new, not in CI) | **FAIL**, 28/40 (QA-54, filed tonight) | 0 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, already filed (QA-12, 19, 21, 22, 26, 29) | 0–1 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, already filed (QA-30, QA-20) | 3 / 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, already filed (QA-35…45) | 0 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, already filed (QA-8, 31, 32, 34, 46) | 1–21 s |
| roster-dead-row (not in CI) | **FAIL**, already filed (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, already filed (QA-47: 15 named KOs missing) | 95 s |
| wrap-bounds (not in CI) | **FAIL**, already filed (QA-50: templecrossing teams seed 787, magmaw x=-0.323) | 242 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze / overkill-stats / hp-bounds / rematch-record (not in CI) | pass | 20–131 s |
| team-win-credit / ringout-credit / teams-wipe / ai-selfkill (not in CI, report mode) | exit 0; these report QA-28, 27, 49, 3 without failing | 63–164 s |

  `test/` still has no perf, swarm or ai-usage tests. Every CI gate run tonight is green on main.
- **1v1 balance** (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns), identical to 12-18:

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Skyla (14%) and Phantom (16%) are still far below the rest (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (new set 6, `QA_SET=6 node test/qa-playthrough.mjs`, 324 s), with bot, map and viewport pairings that
  sets 1–3 don't cover. Four JPEGs, a zoom crop and `report.json` are in `docs/alpha/qa/2026-12-19/`. Matches:
  - Volt v Warden+Phantom on Ember Pit, 1280x720: DEFEAT, Juno, last death T5.
  - Warden v Ricochet on Frozen Keel, 390x844: DEFEAT, Nova, last death T17.
  - Phantom in a 4p Teams game on Neon Alley, 1280x720: DEFEAT, Orange team at the turn cap.
  - Skyla v Magmaw+Volt on Magma Works, 390x844: DEFEAT, Juno, last death T7.
  - Bulwark v three on Nimbus Reach, 1280x720: DEFEAT, Juno, last death T10.

  All five reached the results screen with no page errors and no non-finite or off-map bots. New: **QA-54**. On phones
  the water and lava stop up to 6 px short of the right edge, and the background shows through
  (`floor-edge-zoom.jpg`). Repeats only:
  - QA-27/47: Nimbus had 3 deaths and 1 KO credited (`m5-nimbus-1280x720-result.jpg`); Neon Alley had 2 deaths and 0.
  - QA-48: Volt's own HP bar is under the aim guide (`m1-emberpit-1280x720-plan-T5.jpg`).
  - QA-20/25: Toxic Bomb and smoke draw as square blocks (Ember Pit T2).
  - QA-21: "Overclock" covers the player's name tag (Frozen Keel T2).
  - QA-10: the You and Nova HP bars overlap (`m4-magmaworks-390x844-resolve-T2.jpg`).
  - QA-6: the opponent is off-screen in portrait plan T1 on Frozen Keel, and both are in plan T5 on Magma Works.
  - QA-9: FIRE and SKIP are near-invisible on Nimbus.
  - QA-33: the "ELIMINATED · SPECTATING" dot is orphaned at the end of its line.
  - QA-5 and QA-4: the turn label wraps and results columns are off-screen in 2/2 portrait matches.
  - QA-13: "You (you)". QA-8: results show one turn too many, 5/5.
- **Filed:** QA-54 (P2, client-ui). **Tests added:** `test/floor-edge.mjs` (fails on main until QA-54 is fixed; not in CI)
  and playthrough set 6. QA-1 log updated.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), the same root cause as before. It is waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and there is no new crash or desync class.

## 2026-12-19b — builder run (producer)
- **Main:** ef41bfe (QA nightly #281). Every CLAUDE.md gate passes locally: determinism 6 (27 s), rules 1 s, spawns 0 s,
  headless 20 (34 s), features (262 s), bughunt 2 (56 s), balance-gate 2 (68 s), online (49 s), online-browser (70 s),
  online-maps 3 s, online-settings-layout 7 s, browser (46 s).
- **Backlog:** no startable task. M0-06 is blocked (PR #8 `hold`, H-04), M0-09 depends on it, QA-1 (P0) waits on PR #16
  (`hold`, H-05). No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1 stays parked.
- **PR #16 merged with main locally:** clean merge; rules, determinism 6, ai-purity, net-parity 3, balance-gate 2, online
  and features pass. Headless, bughunt, spawns and the browser tests were not re-run on it.
- **PR #8 merged with main locally:** clean merge; rules, determinism 6, features and balance-gate 2 pass. Its CI is from
  2026-10-14, with `guard` red as expected until `human-approved` is added.
- **Both together:** #8 also merges cleanly on top of #16 (rules and determinism 6 pass), so either can go first.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 and merge), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-19c — builder run (producer)
- **Main:** abd2a94 (only this run log changed since ef41bfe). Every CLAUDE.md gate passes locally: determinism 6 (31 s),
  rules 0 s, spawns 1 s, headless 20 (35 s), features (269 s), bughunt 2 (57 s), balance-gate 2 (68 s), online (49 s),
  online-browser (66 s), online-maps 3 s, online-settings-layout 6 s, browser (45 s).
- **Backlog:** no startable task, unchanged. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, QA-1 (P0) waits on
  PR #16 (H-05), no HUMAN_QUEUE item is DONE and D-7 is still "no", so M1 stays parked.
- **PR #16:** still 5793bba, CI green, GitHub reports it mergeable and clean; only `hold` stops it.
  **PR #8:** still 331c25f, no conflict, `guard` red until `human-approved` is added. No new comments on either.
  Neither branch was re-tested this run.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 and merge), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-20 — builder run (producer)
- **Main:** ecae873 (only this run log changed since ef41bfe). Every CLAUDE.md gate passes locally: determinism 6 (29 s),
  rules 1 s, spawns 0 s, headless 20 (33 s), features (261 s), bughunt 2 (54 s), balance-gate 2 (69 s), online (49 s),
  online-browser (78 s), online-maps 2 s, online-settings-layout 6 s, browser (44 s).
- **Backlog:** no startable task, unchanged. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, QA-1 (P0) waits on
  PR #16 (H-05), no HUMAN_QUEUE item is DONE and D-7 is still "no", so M1 stays parked.
- **PR #16:** still 5793bba, CI green, GitHub reports it mergeable and clean; only `hold` stops it.
  **PR #8:** still 331c25f, no conflict, `guard` red until `human-approved` is added. No new comments on either.
  Neither branch was re-tested this run.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 and merge), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-20 (night) — nightly QA (qa)
- **Main:** 3a83a3a (run log 2026-12-20, #284). Since the 12-19 nightly there are only run-log commits (#282–#284), with no
  `src/`, `server/`, `test/` or `scripts/ci/` change. Balance and headless give the same numbers as last night.
- **Suites (2 cores, run one after another; the UI playthrough and the QA-55 test work overlapped determinism and stress,
  so those two wall times are a little high):**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 104 s |
| rules | pass | 0 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 619 s |
| bughunt 5 | pass — NO ISSUES FOUND | 170 s |
| features | pass (no events missing) | 271 s |
| headless 60 | pass (0 errors, 4 draws) | 109 s |
| balance 4 | pass (report) | 132 s |
| balance-gate 2 | pass | 64 s |
| online | pass | 50 s |
| online-browser | pass | 80 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 5 s |
| browser (static :8123) | pass | 44 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass tonight; the AI roster is random, and it failed on 12-18 | 34 s |
| net-parity (not in CI) | **FAIL**, 14/30 desync, unchanged (QA-1) | 25 s |
| backdrop-seam (new, not in CI) | **FAIL**, 1609/18875 frames (QA-55, filed tonight) | 16 s |
| floor-edge (not in CI) | **FAIL**, already filed (QA-54) | 0 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, already filed (QA-12, 19, 21, 22, 26, 29) | 0–2 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, already filed (QA-30, QA-20) | 2 / 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, already filed (QA-35…45) | 0 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, already filed (QA-8, 31, 32, 34, 46) | 1–22 s |
| roster-dead-row (not in CI) | **FAIL**, already filed (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, already filed (QA-47) | 99 s |
| wrap-bounds (not in CI) | **FAIL**, already filed (QA-50) | 248 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze / overkill-stats / hp-bounds / rematch-record (not in CI) | pass | 21–129 s |
| team-win-credit / ringout-credit / teams-wipe / ai-selfkill (not in CI, report mode) | exit 0; these report QA-28, 27, 49, 3 without failing | 66–167 s |

  `test/` still has no perf, swarm or ai-usage tests. Every CI gate run tonight is green on main.
- **1v1 balance** (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns), identical to 12-19:

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Skyla (14%) and Phantom (16%) are still far below the rest (headless 60 FFA: Skyla 0/35 wins, Phantom 6/39).
- **UI playthroughs** (new set 7, `QA_SET=7 node test/qa-playthrough.mjs`, 231 s). It has the first Temple Crossing match at
  390x844. Five JPEGs and `report.json` are in `docs/alpha/qa/2026-12-20/`. Matches:
  - Ricochet v Phantom+Bulwark on Temple Crossing, 390x844: DEFEAT, Juno, last death T13.
  - Warden v Magmaw+Volt on Cloud Steps, 1280x720: DEFEAT, Nova, last death T5.
  - Volt in a 4p Teams game on Canopy Ruins, 390x844: VICTORY, Blue team, last death T10.
  - Gravitas v Bulwark on Glacier Fortress, 1280x720: DEFEAT, Nova, last death T4.
  - Magmaw v Skyla+Ricochet+Phantom on Skyline Grid, 1280x720: DEFEAT, Juno, last death T10.

  All five reached the results screen with no page errors and no non-finite or off-map bots. New: **QA-55**. The painted
  background repeats with a hard vertical seam when the camera moves off-centre
  (`m2-cloudsteps-1280x720-plan-T5.jpg`, x≈156). Repeats only:
  - QA-27/47: Skyline Grid had 3 deaths and 1 KO credited; Temple Crossing and Cloud Steps each had 2 deaths and 1.
  - QA-3: Skyla died on turn 1 of Skyline Grid with 0 damage taken (`m5-skylinegrid-1280x720-result.jpg`).
  - QA-10/21: three nameplates pile up and "Overclock" covers Kilo's (`m3-canopyruins-390x844-resolve-T2.jpg`).
  - QA-19/26: "SIEGE SHELL" and "TOXIC BOMB" overflow their pills (`m1-templecrossing-390x844-plan-T5.jpg`).
  - QA-6: both opponents are off-screen in portrait plan T1 on Temple Crossing (`m1-templecrossing-390x844-plan-T1.jpg`).
  - QA-7: the roster covers Juno's nameplate on Cloud Steps. QA-9: FIRE and SKIP are near-invisible there.
  - QA-33: the "ELIMINATED · SPECTATING" dot hangs at the end of its line; the banner also sits on the "Juno KO" callout.
  - QA-25: smoke draws as square blocks. QA-54: the water stops short of the right edge on phones.
  - QA-5 and QA-4: the turn label wraps and results columns are off-screen in 2/2 portrait matches.
  - QA-13: "You (you)". QA-8: results show one turn too many, 5/5.
- **Filed:** QA-55 (P2, client-ui). **Tests added:** `test/backdrop-seam.mjs` (fails on main until QA-55 is fixed; not in
  CI) and playthrough set 7. QA-1 log updated.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30), the same root cause as before. It is waiting on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main and there is no new crash or desync class.

## 2026-12-20b — builder run (producer)
- **Main:** 0b6736a (only QA logs, screenshots and QA test files changed since 3a83a3a). Every CLAUDE.md gate passes
  locally: determinism 6 (29 s), rules 0 s, spawns 0 s, headless 20 (37 s), features (269 s), bughunt 2 (54 s),
  balance-gate 2 (70 s), online (50 s), online-browser (68 s), online-maps 2 s, online-settings-layout 7 s, browser (47 s).
- **Backlog:** no startable task, unchanged. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, QA-1 (P0) waits on
  PR #16 (H-05), no HUMAN_QUEUE item is DONE and D-7 is still "no", so M1 stays parked (now including QA-55).
- **PR #16:** still 5793bba, CI green, GitHub reports it mergeable and clean; only `hold` stops it.
  **PR #8:** still 331c25f, no conflict, `guard` red until `human-approved` is added. No new comments on either.
  Neither branch was re-tested this run.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 and merge), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-20c — builder run (producer)
- **Main:** b5d04dd (only the run log changed since 0b6736a). Every CLAUDE.md gate passes locally: determinism 6 (47 s),
  rules 1 s, spawns 0 s, headless 20 (57 s), features (462 s), bughunt 2 (94 s), balance-gate 2 (115 s), online (50 s),
  online-browser (89 s), online-maps 4 s, online-settings-layout 9 s, browser (49 s).
- **Backlog:** no startable task, unchanged. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, QA-1 (P0) waits on
  PR #16 (H-05), no HUMAN_QUEUE item is DONE and D-7 is still "no", so M1 stays parked.
- **PR #16:** still 5793bba, all four CI gates green, only `hold` stops it. **PR #8:** still 331c25f, `guard` red until
  `human-approved` is added. No new comments on either. Neither branch was re-tested this run.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 and merge), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-21 — builder run (producer)
- **Main:** 8c166a9 (only the run log changed since 0b6736a). Every CLAUDE.md gate passes locally: determinism 6 (39 s),
  rules 0 s, spawns 0 s, headless 20 (50 s), features (402 s), bughunt 2 (72 s), balance-gate 2 (92 s), online (49 s),
  online-browser (76 s), online-maps 3 s, online-settings-layout 8 s, browser (51 s).
- **Backlog:** no startable task, unchanged. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, QA-1 (P0) waits on
  PR #16 (H-05), no HUMAN_QUEUE item is DONE and D-7 is still "no", so M1 stays parked.
- **PR #16:** still 5793bba, all four CI gates green, mergeable and clean; only `hold` stops it. **PR #8:** still 331c25f,
  no conflict, `guard` red until `human-approved` is added. No new comments on either. Neither branch was re-tested this run.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 and merge), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-21 (night) — nightly QA (qa)
- **Main:** d81e48c (run log 2026-12-21, #288). Since the 12-20 nightly the only changes are run-log commits (#285–#288)
  and the playthrough set 7 added by that nightly. Nothing in `src/`, `server/` or `scripts/ci/` changed. Balance and
  headless give the same numbers as last night.
- **Suites (2 cores, run one after another; the UI playthrough ran alongside determinism and stress, so those two wall
  times are a little high). `CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`. The path in the
  scheduled prompt (`chromium-*/chrome-linux/chrome`) matched nothing again, which is QA-52:**

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 121 s |
| rules | pass | 0 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 633 s |
| bughunt 5 | pass — NO ISSUES FOUND | 173 s |
| features | pass (no specials, power-ups or events missing) | 292 s |
| headless 60 | pass (0 errors, 4 draws) | 129 s |
| balance 4 | pass (report) | 146 s |
| balance-gate 2 | pass | 68 s |
| online | pass | 49 s |
| online-browser | pass | 82 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 7 s |
| browser (static :8123) | pass | 32 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL**: 8-bot Nimbus, 13 turns. All 4 clients split from the server digest at turn 6 but agree with each other. This is QA-1; the AI roster is random | 79 s |
| net-parity (not in CI) | **FAIL**, 14/30 desync, unchanged (QA-1) | 25 s |
| backdrop-seam / floor-edge (not in CI) | **FAIL**, already filed (QA-55, QA-54) | 17 / 0 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, already filed (QA-12, 19, 21, 22, 26, 29) | 0–2 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, already filed (QA-30, QA-20) | 4 / 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, already filed (QA-35…45) | 0 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, already filed (QA-8, 31, 32, 34, 46) | 2–25 s |
| roster-dead-row (not in CI) | **FAIL**, already filed (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, already filed (QA-47) | 111 s |
| wrap-bounds (not in CI) | **FAIL**, already filed (QA-50) | 272 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze / overkill-stats / hp-bounds / rematch-record (not in CI) | pass | 21–140 s |
| ai-selfkill / team-win-credit / ringout-credit / teams-wipe (not in CI, report mode) | exit 0. They report QA-3 (58/280 = 20.7%), QA-28, QA-27 and QA-49 without failing | 69–180 s |

  `test/` still has no perf, swarm or ai-usage tests. Every CI gate run tonight is green on main.
- **1v1 balance** (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns). The numbers are the same as on 12-19 and 12-20:

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Skyla (14%) and Phantom (16%) are still far below the rest. In headless 60 FFA, Skyla won 0 of 35 games and Phantom 6 of 39.
- **UI playthroughs** (new set 8, `QA_SET=8 node test/qa-playthrough.mjs`, 204 s). The set adds Nimbus FFA, Skyline Grid
  and Cloud Steps on a phone, plus Temple Crossing FFA and Frozen Keel Teams on desktop. The five JPEGs and `report.json`
  are in `docs/alpha/qa/2026-12-21/`. Matches:
  - Skyla v Volt+Ricochet on Temple Crossing, 1280x720: DEFEAT, Nova won, last death T7.
  - Magmaw v Bulwark on Nimbus Reach, 390x844: DEFEAT, Nova won, last death T9.
  - Ricochet in a 4p Teams game on Frozen Keel, 1280x720: VICTORY, Blue team won, last death T6.
  - Phantom v Volt on Skyline Grid, 390x844: DEFEAT, Nova won, last death T2.
  - Gravitas v Magmaw+Skyla on Cloud Steps, 390x844: DEFEAT, Nova won, last death T11.

  All five reached the results screen. There were no page errors and no non-finite or off-map bots. **No new bug class.**
  Every issue seen was already filed:
  - QA-3: on Frozen Keel, three of the four bots died with 0 damage taken (Kilo/Phantom on T1, Nova and Juno on T6;
    `m3-frozenkeel-1280x720-result.jpg`). A headless check of the same Teams line-up over seeds 1–30 had Phantom fall on
    T1 after Blink in 16/30 games. That is the known point-target Blink bug, and the QA-3 log is updated.
  - QA-27/47: winners show 0 KOs on Frozen Keel even though three bots died.
  - QA-6: the opponent is off-screen in portrait plan T1 on Skyline Grid (`m4-skylinegrid-390x844-plan-T1.jpg`).
  - QA-15: the portrait playback camera shows mostly empty sky on Nimbus (`m2-nimbus-390x844-resolve-T6.jpg`).
  - QA-10: the "Nova" and "You" nameplates overlap on Nimbus T6.
  - QA-9: FIRE and SKIP are near-invisible on the sky maps.
  - QA-17 and QA-25: "You KO" and square smoke puffs (`m5-cloudsteps-390x844-resolve-T6.jpg`).
  - QA-18: on Temple Crossing T6 the playback camera leaves Juno off-screen as Nova's shot heads her way.
  - QA-53: the "Gust next turn" and "Air strike next turn" banners sit at the top of the screen.
  - QA-5 and QA-4: the turn label wraps and the results columns are off-screen in all 3 portrait matches.
  - QA-23: birds show through the results table on Nimbus. QA-13: "You (you)". QA-8: the results show one turn too
    many, 5/5.
- **Filed:** none. **Tests added:** playthrough set 8. QA-3 log updated.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, and online-8p failed tonight). The root cause is the
  same as before, and the fix waits on Ganesh's call on PR #16 (H-05). No CI gate is red on main, and there is no new
  crash or desync class.

## 2026-12-21b — builder run (producer)
- **Main:** 6200c5a (QA nightly 12-21, #289: docs, QA-3 log and playthrough set 8 only; no `src/`, `server/` or
  `scripts/ci/` change). Every CLAUDE.md gate passes locally (`CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`):
  determinism 6 (49 s), rules 1 s, spawns 0 s, headless 20 (61 s), features (460 s), bughunt 2 (103 s), balance-gate 2
  (113 s), online (50 s), online-browser (95 s), online-maps 4 s, online-settings-layout 8 s, browser (55 s).
- **Backlog:** no startable task, unchanged. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, QA-1 (P0) waits on
  PR #16 (H-05). No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1 stays parked.
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** H-05 (remove `hold` on #16 and merge), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-21c — builder run (producer)
- **Main:** 04f840c (run log #290: `docs/alpha/RUNLOG.md` only, +11 lines since 6200c5a). Every CLAUDE.md gate passes locally
  (`CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`): determinism 6 (49 s), rules 1 s, spawns 0 s,
  headless 20 (67 s), features (575 s), bughunt 2 (104 s), balance-gate 2 (133 s), online (50 s), online-browser (115 s),
  online-maps 3 s, online-settings-layout 9 s, browser (55 s).
- **Backlog:** still no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) waits on
  PR #16 (H-05). No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1/M2 work stays parked.
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of these unblocks the pipeline: H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-22 — builder run (producer)
- **Main:** 66a1622 (run log #291: `docs/alpha/RUNLOG.md` only, +11 lines since 04f840c, which passed every gate in
  run 12-21c). Re-ran locally on 66a1622: `npm install` ok, determinism 6 (42 s), rules 1 s, spawns 0 s: all pass. The
  browser/online/balance gates were not re-run because nothing outside RUNLOG.md changed; CI runs all of them on this PR.
- **Backlog:** still no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) waits on
  PR #16 (H-05). No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1/M2 work stays parked.
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of these unblocks the pipeline: H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-22 (night) — nightly QA (qa)
- **Main:** 2da0e53 (run log 2026-12-22, #292). Since the 12-21 nightly (#289) the only changes are run-log commits
  (#290–#292). Nothing in `src/`, `server/` or `scripts/ci/` changed, and balance and headless give the same numbers.
- **Suites** (2 cores, run one after another; the UI playthrough ran alongside determinism and stress, so those wall
  times are high). `CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`. The prompt's
  `chromium-*/chrome-linux/chrome` still matches nothing (QA-52):

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 165 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 922 s |
| bughunt 5 | pass — NO ISSUES FOUND | 265 s |
| features | pass (no specials, power-ups or events missing) | 360 s |
| headless 60 | pass (0 errors, 4 draws) | 167 s |
| balance 4 | pass (report) | 228 s |
| balance-gate 2 | pass | 111 s |
| online | pass | 50 s |
| online-browser | pass | 77 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 8 s |
| browser (static :8123) | pass | 32 s |
| mapid | pass | 0 s |
| online-8p (not in CI) | pass tonight (Nimbus, 11 turns, all 4 clients on the same digest). The AI roster is random, so QA-1 can still hit it | 36 s |
| net-parity (not in CI) | **FAIL**, 14/30 desync, unchanged (QA-1) | 37 s |
| backdrop-seam / floor-edge (not in CI) | **FAIL**, already filed (QA-55, QA-54) | 26 / 0 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, already filed (QA-12, 19, 21, 22, 26, 29) | 1–2 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, already filed (QA-30, QA-20) | 4 / 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, already filed (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, already filed (QA-8, 31, 32, 34, 46) | 2–31 s |
| roster-dead-row (not in CI) | **FAIL**, already filed (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, already filed (QA-47) | 167 s |
| wrap-bounds (not in CI) | **FAIL**, already filed (QA-50) | 406 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze / overkill-stats / hp-bounds / rematch-record (not in CI) | pass | 22–159 s |
| ai-selfkill / team-win-credit / ringout-credit / teams-wipe (not in CI, report mode) | exit 0. They report QA-3 (58/280 = 20.7%), QA-28, QA-27 and QA-49 without failing | 102–245 s |
| **status-tick-win (new, report mode)** | exit 0. It reports QA-56: of 42 FFA matches, 5 were shared wins, 1 named no winner, and in 1 an uncredited bot outlived the credited one | 61 s |

  `test/` still has no perf, swarm or ai-usage tests. Every CI gate run tonight is green on main.
- **1v1 balance** (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns). The numbers are the same as on 12-19, 12-20 and 12-21:

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Skyla (14%) and Phantom (16%) are still far below the rest. In headless 60 FFA, Skyla won 0 of 35 games and Phantom 6 of 39.
- **UI playthroughs** (new set 9, `QA_SET=9 node test/qa-playthrough.mjs`, 350 s). The set adds Ember Pit FFA, Glacier Fort Teams and a 5-bot
  Magma Works on a phone, plus Neon Alley and Canopy Ruins duels on desktop. The five JPEGs and `report.json` are in
  `docs/alpha/qa/2026-12-22/`. Matches:
  - Bulwark v Skyla+Phantom on Ember Pit, 390x844: VICTORY. Both AIs died (T4, T5) and You dealt and took 0 damage.
  - Warden v Gravitas on Neon Alley, 1280x720: DEFEAT, Nova won, last death T13.
  - Skyla in a 4p Teams game on Glacier Fort, 390x844: DEFEAT, Blue team won, last death T9.
  - Phantom v Magmaw on Canopy Ruins, 1280x720: DEFEAT, Nova won, last death T16.
  - Volt in a 5-bot FFA on Magma Works, 390x844: **SHARED WIN — Juno**, but every bot died and Kilo died last (T8 vs
    Juno T7). That is the new bug **QA-56**.

  All five reached the results screen. There were no page errors and no non-finite or off-map bots. Already filed:
  - QA-3: the Ember Pit AIs fell without being hit by You.
  - QA-27/47: KOs are under-credited on Glacier Fort.
  - QA-15: the portrait playback camera shows mostly sky (`m3-glacierfort-390x844-resolve-T6.jpg`, `m1` T2).
  - QA-10/29: the nameplates stack on Glacier Fort T6.
  - QA-53: the "Spike mine next turn" banner sits at the top.
  - QA-5 and QA-4: the turn label wraps and the results columns are off-screen in all 3 portrait matches.
  - QA-13: "You (you)". QA-24: the knocked-out You sees SHARED WIN in red on Magma Works.
- **Filed:** QA-56 (P1, gameplay, M1): a pre-turn Poison/Burn tick kills the last bot standing, so the win goes to
  bots that died the turn before, or to nobody (`ids: []`, seed 77027). Reproduced headlessly on seeds 77027 and 77036.
  **Tests added:** `test/status-tick-win.mjs` (report mode; `STRICT=1` exits 1) and playthrough set 9.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30). The fix waits on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main, and there is no new crash or desync class.

## 2026-12-22b — builder run (producer)
- **Main:** 57b4c2e (QA nightly #293: docs, QA-56 task file, playthrough set 9, new non-gate tests
  `test/status-tick-win.mjs` and a `test/qa-playthrough.mjs` set; no `src/`, `server/`, `scripts/ci/` or gate-test change).
  Re-ran locally: `npm install` ok, determinism 6 (37 s), rules 1 s, spawns 0 s: all pass. CI runs the full gate set on this PR.
- **Backlog:** still no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) waits on
  PR #16 (H-05). No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1/M2 work (incl. new QA-56) stays parked.
- **PR #16:** still 5793bba with `hold`, GitHub reports it mergeable (`clean`). **PR #8:** still 331c25f with `hold`,
  needs `human-approved`. No new comments or reviews on either.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of these unblocks the pipeline: H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-22c — builder run (producer)
- **Main:** 90239ae (run log #294, docs only). Re-ran locally: `npm install` ok, determinism 6 (51 s), rules, spawns: all pass.
  CI on #294's branch was green. CI runs the full gate set on this PR.
- **Backlog:** still no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) is already
  implemented in PR #16, which waits on H-05. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1+ stays parked.
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-23 — builder run (producer)
- **Main:** 7711cc1 (run log #295, docs only). Re-ran locally: `npm install` ok, determinism 6 (50 s), rules, spawns: all pass.
  CI on #295's branch was green. CI runs the full gate set on this PR.
- **Backlog:** still no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) is already
  implemented in PR #16, which waits on H-05. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1+ stays parked.
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments since October.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-23 (night) — nightly QA (qa)
- **Main:** 7ebe446 (run log 2026-12-23, #296). Since the 12-22 nightly (2da0e53) the only changes are run logs,
  the QA-56 task file, playthrough set 9 and `test/status-tick-win.mjs` (#293–#296). Nothing in `src/`, `server/` or
  `scripts/ci/` changed. Balance and headless give the same numbers as last night.
- **Suites** (2 cores, run one after another; the UI playthrough ran alongside determinism and stress, so those wall
  times are high). `CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, because the prompt's
  `chromium-*/chrome-linux/chrome` still matches nothing (QA-52):

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 144 s |
| rules | pass | 0 s |
| spawns | pass | 1 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 818 s |
| bughunt 5 | pass — NO ISSUES FOUND | 194 s |
| features | pass (no specials, power-ups or events missing) | 342 s |
| headless 60 | pass (0 errors, 4 draws) | 151 s |
| balance 4 | pass (report) | 197 s |
| balance-gate 2 | pass | 90 s |
| online | pass | 49 s |
| online-browser | pass | 100 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 7 s |
| browser (static :8123) | pass | 54 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass (Nimbus, 12 turns, all 4 clients on the same digest). The AI roster is random, so QA-1 can still hit it | 38 s |
| net-parity (not in CI) | **FAIL**, 14/30 desync, unchanged (QA-1) | 29 s |
| backdrop-seam / floor-edge (not in CI) | **FAIL**, already filed (QA-55, QA-54) | 22 / 0 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, already filed (QA-12, 19, 21, 22, 26, 29) | 0–2 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, already filed (QA-30, QA-20) | 4 / 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, already filed (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, already filed (QA-8, 31, 32, 34, 46) | 2–31 s |
| roster-dead-row (not in CI) | **FAIL**, already filed (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, already filed (QA-47) | 167 s |
| wrap-bounds (not in CI) | **FAIL**, already filed (QA-50) | 449 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze / overkill-stats / hp-bounds / rematch-record (not in CI) | pass | 22–173 s |
| ai-selfkill / team-win-credit / ringout-credit / teams-wipe (not in CI, report mode) | exit 0. They report QA-3 (58/280 = 20.7%), QA-28, QA-27 and QA-49 without failing | 115–240 s |
| status-tick-win (not in CI, report mode) | exit 0. It reports QA-56 as before: of 42 FFA matches, 5 were shared wins, 1 named no winner, and in 1 an uncredited bot outlived the credited one | 72 s |

  `test/` still has no perf, swarm or ai-usage tests. Every CI gate run tonight is green on main.
- **1v1 balance** (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns). The numbers are the same as on 12-19 to 12-22:

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Skyla (14%) and Phantom (16%) are still far below the rest. In headless 60 FFA, Skyla won 0 of 35 games and Phantom 6 of 39.
- **UI playthroughs** (new set 10, `QA_SET=10 node test/qa-playthrough.mjs`, about 300 s in all). The set adds a 3-bot
  Temple Crossing, a Frozen Keel duel and a Skyline Grid duel on a phone, plus Nimbus Teams and a 4-bot Ember Pit FFA
  on desktop. Six JPEGs and `report.json` are in `docs/alpha/qa/2026-12-23/`. Matches:
  - Magmaw v Warden+Ricochet on Temple Crossing, 390x844: DEFEAT, Nova (Warden) won untouched at 130 HP. Juno died T2
    and You died T3. The results say "4 turns" (QA-8).
  - Skyla in a 4p Teams game on Nimbus Reach, 1280x720: **SHARED WIN — "You, Nova, Kilo"**. You (blue) and
    Nova+Kilo (orange) all died on T12, and You's blue teammate Juno (died T4) is left out. This is QA-49 again.
  - Ricochet v Skyla on Frozen Keel, 390x844: VICTORY at 120 HP. Skyla died T9 having dealt 0 damage.
  - Gravitas in a 4-bot FFA on Ember Pit, 1280x720: SHARED WIN You+Nova (both died T8; Juno and Kilo died T7).
  - Bulwark v Volt on Skyline Grid, 390x844: DEFEAT, Volt won at full HP (130) and dealt 165.

  All five reached the results screen. There were no page errors and no non-finite or off-map bots. Everything the
  screenshots show is already filed:
  - QA-5 and QA-4: the turn label wraps and the results columns are off-screen in all 3 portrait matches.
  - QA-15 and QA-6: the portrait camera is mostly sky, and the opponent is off-screen while you aim on Skyline Grid
    (`m5-…-resolve-T6`, `m1-…-resolve-T2`).
  - QA-22/18: on phones, the You and Juno nameplates are cut at the screen edges (`m1`).
  - QA-29/21: on Ember Pit T6 the "Repair Kit" label and two "-25" numbers print on top of each other (`m4`).
  - QA-51: the dead Juno roster row shows the cloud platform through it (`m2-…-resolve-T6`).
  - QA-23: the Nimbus results table has platforms behind its rows. QA-9: SKIP is near-invisible on the bright sky.
  - QA-53: the "Air strike next turn" banner. QA-13: "You (you)".
- **Filed:** no new bug tonight.
  **Test tool:** `test/qa-playthrough.mjs` gains set 10 and a guard (additions only) that stops a set asking for more
  bots than its map allows. My first draft of set 10 put 5 bots on Ember Pit, which allows 4. The lobby disables that
  map, and the script then waited 30 s and crashed with a bare click timeout. Now it fails at once and names the map
  and its cap. Sets 1–10 all pass the guard.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30). The fix waits on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main, and there is no new crash or desync class.

## 2026-12-23b — builder run (producer)
- **Main:** 41341af (QA nightly #297: docs, screenshots and `test/qa-playthrough.mjs` additions only). Re-ran locally:
  `npm install` ok, determinism 6 (27 s), rules, spawns: all pass. CI on 41341af was green.
- **Backlog:** still no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) is already
  implemented in PR #16, which waits on H-05. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1+ stays parked.
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-23c — builder run (producer)
- **Main:** e12637c (run log #298 only). Re-ran locally: `npm install` ok, determinism 6 (59 s), rules, spawns: all pass.
  Last Pages deploy on e12637c succeeded.
- **Backlog:** unchanged, no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) is
  implemented in PR #16, which waits on H-05. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1+ stays parked.
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-24 — builder run (producer)
- **Main:** 1e9f01e (run log #299 only). Re-ran locally: `npm install` ok, determinism 6 (44 s), rules, spawns: all pass.
  CI on the #299 PR was green. The Pages deploy on 1e9f01e failed in `actions/deploy-pages@v4` ("Fetching artifact
  metadata failed … No artifacts named github-pages"), a GitHub-side artifact API error with no code change behind it.
  The deploy that follows this PR's merge should replace it; not a CLAUDE.md gate.
- **Backlog:** unchanged, no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) is
  implemented in PR #16, which waits on H-05. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1+ stays parked.
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-24 (night) — nightly QA (qa)
- **Main:** 5085124 (run log 2026-12-24, #300). Since the 12-23 nightly (7ebe446) the only changes are run logs and
  playthrough set 10 (#297–#300). Nothing in `src/`, `server/` or `scripts/ci/` changed. Balance and headless give the
  same numbers as last night.
- **Suites** (2 cores, run one after another; the UI playthrough ran alongside determinism and stress, so those wall
  times are high). `CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, because the prompt's
  `chromium-*/chrome-linux/chrome` still matches nothing (QA-52):

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 171 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1015 s |
| bughunt 5 | pass — NO ISSUES FOUND | 233 s |
| features | pass (no specials, power-ups or events missing) | 404 s |
| headless 60 | pass (0 errors, 4 draws) | 168 s |
| balance 4 | pass (report) | 185 s |
| balance-gate 2 | pass | 100 s |
| online | pass | 49 s |
| online-browser | pass | 94 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 7 s |
| browser (static :8123) | pass | 46 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | **FAIL**: the 4 clients agree with each other but leave the server's digest from turn 4 (Nimbus, 11 turns). This is QA-1, which the random AI roster hit tonight; last night it missed | 53 s |
| net-parity (not in CI) | **FAIL**, 14/30 desync, unchanged (QA-1) | 37 s |
| backdrop-seam / floor-edge (not in CI) | **FAIL**, already filed (QA-55, QA-54) | 20 / 0 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, already filed (QA-12, 19, 21, 22, 26, 29) | 1 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, already filed (QA-30, QA-20) | 4 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, already filed (QA-35…45) | 0 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, already filed (QA-8, 31, 32, 34, 46) | 1–31 s |
| roster-dead-row (not in CI) | **FAIL**, already filed (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, already filed (QA-47; 15 KOs missing from killer stats) | 129 s |
| wrap-bounds (not in CI) | **FAIL**, already filed (QA-50; 2 living bots outside [0, width]) | 453 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze / overkill-stats / hp-bounds / rematch-record (not in CI) | pass | 21–183 s |
| ai-selfkill / team-win-credit / ringout-credit / teams-wipe (not in CI, report mode) | exit 0. They report QA-3 (58/280 = 20.7%), QA-28, QA-27 and QA-49 without failing | 112–257 s |
| status-tick-win (not in CI, report mode) | exit 0. It reports QA-56 as before: of 42 FFA matches, 5 were shared wins, 1 named no winner, and in 1 an uncredited bot outlived the credited one | 97 s |

  `test/` still has no perf, swarm or ai-usage tests. Every CI gate run tonight is green on main.
- **1v1 balance** (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns). The numbers are the same as on 12-19 to 12-23:

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Skyla (14%) and Phantom (16%) are still far below the rest. In headless 60 FFA, Skyla won 0 of 35 games and Phantom 6 of 39.
- **UI playthroughs** (new set 11, `QA_SET=11 node test/qa-playthrough.mjs`, about 210 s in all). Six JPEGs and
  `report.json` are in `docs/alpha/qa/2026-12-24/`. Matches:
  - Gravitas v Volt+Bulwark on Neon Alley, 390x844: DEFEAT, Nova (Volt) won at 57 HP. You died T5.
  - Volt in a 4-bot FFA on Canopy Ruins, 1280x720: VICTORY at 76 HP. The other three all died T4–T5.
  - Warden in a 6-bot Teams game on Magma Works, 390x844: DEFEAT, Orange team (Bulwark untouched at 140, Phantom 43).
  - Skyla v Magmaw on Glacier Fortress, 1280x720: DEFEAT on T1. Skyla took 35 damage from 130 HP and died, so she fell
    or was knocked out; Nova shows 0 KOs (QA-27). The results say "2 turns" (QA-8).
  - Phantom v Ricochet on Cloud Steps, 390x844: VICTORY at 60 HP.

  All five reached the results screen. There were no page errors and no non-finite or off-map bots. Everything the
  screenshots show is already filed:
  - QA-5 and QA-4: the turn label wraps and the results columns are off-screen in all 3 portrait matches (`m3-…-result`
    has lost the Player column).
  - QA-15: the portrait camera is mostly volcano and sky on Magma Works (`m3-…-resolve-T2`).
  - QA-29/26: in the 6-bot phone match the Ozzy, Mira and Nova nameplates sit on top of each other (`m3-…-resolve-T2`).
    On Canopy Ruins T2 the Nova and You nameplates overlap and two callouts print as "AMPp" (`m2-…-resolve-T2`).
  - QA-33: "ELIMINATED · SPECTATING" wraps to three lines with the dot alone in the middle (`m1-…-plan-T5`).
  - QA-9: SKIP is near-invisible on the bright Cloud Steps sky (`m5-…-resolve-T2`). QA-13: "You (you)".
- **Filed:** no new bug tonight. **Test tool:** `test/qa-playthrough.mjs` gains set 11 (additions only).
- **P0 still open on main:** QA-1 online desync. Tonight it showed up in a real 4-client online match (online-8p),
  not only in net-parity. The fix waits on Ganesh's call on PR #16 (H-05). No CI gate is red on main, and there is no
  new crash or desync class.

## 2026-12-24b — builder run (producer)
- **Main:** 9c7891d (QA nightly #301). Re-ran locally: `npm install` ok, determinism 6 (79 s), rules, spawns: all pass.
  The Pages deploy on 9c7891d succeeded, so the 1e9f01e artifact-API failure did not recur.
- **Backlog:** unchanged, no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) is
  implemented in PR #16, which waits on H-05. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1+ stays parked.
- **PR #16:** still 5793bba with `hold`; GitHub reports it mergeable (clean). **PR #8:** still 331c25f with `hold`,
  needs `human-approved`. No new comments on either.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-24c — builder run (producer)
- **Main:** 0d488ea (run log #302). Re-ran locally: `npm install` ok, determinism 6 (38 s), rules, spawns: all pass.
  Pages deploy on 0d488ea succeeded.
- **Backlog:** unchanged, no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) is
  implemented in PR #16, which waits on H-05. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1+ stays parked.
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-25 — builder run (producer)
- **Main:** 91daf7d (run log #303). Re-ran locally: `npm install` ok, determinism 6 (56 s), rules, spawns: all pass.
  Pages deploy on 91daf7d succeeded.
- **Backlog:** unchanged, no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) is
  implemented in PR #16, which waits on H-05. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1+ stays parked.
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-25 (night) — nightly QA (qa)
- **Main:** 7385b06 (run log 2026-12-25, #304). Since the 12-24 nightly (5085124) only run logs and playthrough set 11
  landed (#301–#304). Nothing in `src/`, `server/` or `scripts/ci/` changed, and balance and headless give the same
  numbers as last night.
- **Suites** (2 cores, run one after another; the UI playthrough ran alongside determinism and stress, so those wall
  times are high). `CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, because the prompt's
  `chromium-*/chrome-linux/chrome` still matches nothing (QA-52):

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 185 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1182 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 322 s |
| features | pass (no specials, power-ups or events missing) | 559 s |
| headless 60 | pass (0 errors, 4 draws) | 225 s |
| balance 4 | pass (report) | 268 s |
| balance-gate 2 | pass | 122 s |
| online | pass | 50 s |
| online-browser | pass | 94 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 8 s |
| browser (static :8123) | pass | 51 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass tonight (Nimbus, 18 turns). The random AI roster missed QA-1; last night it hit it | 60 s |
| net-parity (not in CI) | **FAIL**, 14/30 desync, unchanged (QA-1) | 51 s |
| backdrop-seam / floor-edge (not in CI) | **FAIL**, already filed (QA-55, QA-54) | 28 / 0 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, already filed (QA-12, 19, 21, 22, 26, 29) | 1–2 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, already filed (QA-30, QA-20) | 3 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, already filed (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, already filed (QA-8: 19/19 turn-cap wins report the wrong count; QA-31, 32, 34, 46) | 3–39 s |
| roster-dead-row (not in CI) | **FAIL**, already filed (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, already filed (QA-47; 15 KOs missing from killer stats) | 181 s |
| wrap-bounds (not in CI) | **FAIL**, already filed (QA-50; 2 living bots outside [0, width]) | 509 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze / overkill-stats / hp-bounds / rematch-record (not in CI) | pass | 22–188 s |
| ai-selfkill / team-win-credit / ringout-credit / teams-wipe (not in CI, report mode) | exit 0. They report QA-3 (58/280 = 20.7%), QA-28, QA-27 and QA-49 without failing | 118–361 s |
| status-tick-win (not in CI, report mode) | exit 0. QA-56 as before: of 42 FFA matches, 5 shared wins, 1 with no winner, 1 where an uncredited bot outlived the credited one | 89 s |

  `test/` still has no perf, swarm or ai-usage tests. Every CI gate run tonight is green on main.
- **1v1 balance** (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns). Same numbers as on 12-19 to 12-24:

| Bot | Win % | Avg dmg |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Skyla (14%) and Phantom (16%) are still far below the rest. In headless 60 FFA, Skyla won 0 of 35 games and Phantom 6 of 39.
- **UI playthroughs** (new set 12, `QA_SET=12 node test/qa-playthrough.mjs`, about 280 s in all). Six JPEGs and
  `report.json` are in `docs/alpha/qa/2026-12-25/`. Matches:
  - Magmaw v Volt+Gravitas on Ember Pit, 1280x720: DEFEAT, Nova (Volt) won at 80 HP. You and Juno both died T7.
  - Bulwark v Warden on Temple Crossing, 390x844: DEFEAT, Nova (Warden) won at 105 HP. You died T4.
  - Ricochet in a 6-bot Teams game on Skyline Grid, 1280x720: DEFEAT, Orange team (Warden 39, Volt 35). Mira (Bulwark)
    died T1 after 35 damage from 140 HP and Juno (Skyla) T2 after 25, so both fell (QA-3/QA-27 class).
  - Warden in a 4-bot FFA on Glacier Fortress, 390x844: DEFEAT, Kilo (Skyla) won at 2 HP after 17 turns.
  - Gravitas v Ricochet on Frozen Keel, 1280x720: DEFEAT on T2. Gravitas took 0 damage and died, so the scripted
    player jumped into the water (`m5-…-resolve-T2` shows it airborne over the left ledge).

  All five reached the results screen. There were no page errors and no non-finite or off-map bots. Two stat lines
  looked odd and check out: Ricochet's 277 Taken (120 max HP) fits the heals a Teams game gives, and overkill-stats,
  which fails when Taken exceeds max HP plus healing, passes tonight. Everything the screenshots show is already filed:
  - QA-5 and QA-4: the turn label wraps on every turn and the results Player column is off-screen in both portrait
    matches (`m4-…-result`).
  - QA-6 and QA-15: on Glacier Fortress in portrait the plan view shows only your bot (`m4-…-plan-T5`), and on
    Temple Crossing the playback camera crops the map to your corner (`m2-…-resolve-T2`).
  - QA-26: the "Thrusters" callout covers Kilo's nameplate (`m3-…-resolve-T6`). QA-13: "You (you)" in every roster.
  - QA-8: Glacier Fortress results say 17 turns after 16 were played.
- **Filed:** no new bug tonight. **Test tool:** `test/qa-playthrough.mjs` gains set 12 (additions only).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30). The fix waits on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main, and there is no new crash or desync class.

## 2026-12-25b — builder run (producer)
- **Main:** da7a725 (QA nightly #305). Re-ran locally: `npm install` ok, determinism 6 (39 s), rules, spawns: all pass.
  Pages deploy on da7a725 succeeded.
- **Backlog:** unchanged, no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) is
  implemented in PR #16, which waits on H-05. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1+ stays parked.
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-25c — builder run (producer)
- **Main:** 55fa3a2 (run log #306). Re-ran locally: `npm install` ok, determinism 6, rules, spawns: all pass (59 s).
  Pages deploy on 55fa3a2 succeeded.
- **Backlog:** unchanged, no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) is
  in PR #16, which waits on H-05. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1+ stays parked.
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-26 — builder run (producer)
- **Main:** e436f15 (run log #307). Re-ran locally: `npm install` ok, determinism 6, rules, spawns: all pass.
  Pages deploy on e436f15 succeeded.
- **Backlog:** unchanged, no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) is
  in PR #16, which waits on H-05. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1+ stays parked.
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-26 (night) — nightly QA (qa)
- **Main:** 382a9a1 (run log 2026-12-26, #308). Since the 12-25 nightly only run logs landed (#305–#308). Nothing in
  `src/`, `server/` or `scripts/ci/` changed, and balance and headless give the same numbers as last night.
- **Suites** (2 cores, run one after another; the UI playthrough ran alongside determinism and stress, so those wall
  times are high). `CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, because the prompt's
  `chromium-*/chrome-linux/chrome` still matches nothing (QA-52):

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 150 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 942 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 183 s |
| features | pass (no specials, power-ups or events missing) | 346 s |
| headless 60 | pass (0 errors, 4 draws) | 129 s |
| balance 4 | pass (report) | 159 s |
| balance-gate 2 | pass | 77 s |
| online | pass | 50 s |
| online-browser | pass | 54 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 7 s |
| browser (static :8123) | pass | 53 s |
| mapid | pass | 0 s |
| online-8p (not in CI) | pass tonight (Nimbus, 10 turns, 4 clients same digest) | 31 s |
| net-parity (not in CI) | **FAIL**, 14/30 desync, unchanged (QA-1) | 32 s |
| backdrop-seam / floor-edge (not in CI) | **FAIL**, already filed (QA-55, QA-54) | 19 / 0 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, already filed (QA-12, 19, 21, 22, 26, 29) | 1–2 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, already filed (QA-30, QA-20) | 3 / 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, already filed (QA-35…45) | 0 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, already filed (QA-8: 19/19 turn-cap wins report the wrong count; QA-31, 32, 34, 46) | 2–25 s |
| roster-dead-row (not in CI) | **FAIL**, already filed (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, already filed (QA-47; 15 KOs missing from killer stats) | 119 s |
| wrap-bounds (not in CI) | **FAIL**, already filed (QA-50; 2 living bots outside [0, width]) | 332 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze / overkill-stats / hp-bounds / rematch-record (not in CI) | pass | 21–129 s |
| ai-selfkill / team-win-credit / ringout-credit / teams-wipe (not in CI, report mode) | exit 0. They report QA-3 (58/280 = 20.7%), QA-28, QA-27 and QA-49 without failing | 78–218 s |
| status-tick-win (not in CI, report mode) | exit 0. QA-56 as before: of 42 FFA matches, 5 shared wins, 1 with no winner, 1 where an uncredited bot outlived the credited one | 58 s |

- **1v1 balance** (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns), unchanged from last night:

| Bot | Win rate | Avg dmg/game |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Skyla (14%) and Phantom (16%) are still far below the rest. In headless 60 FFA, Skyla won 0 of 35 games and Phantom 6 of 39.
- **UI playthroughs** (new set 13, `QA_SET=13 node test/qa-playthrough.mjs`, about 320 s in all). Six JPEGs and
  `report.json` are in `docs/alpha/qa/2026-12-26/`. Matches:
  - Phantom v Gravitas+Bulwark on Nimbus Reach, 390x844: "SHARED WIN" for Nova and Juno, who both died T14; you died T1.
  - Volt v Skyla on Frozen Keel, 1280x720: VICTORY at 105 HP. Volt dealt 0 damage; Skyla took 144 and fell on T6.
  - Ricochet in a 4-bot Teams game on Neon Alley, 390x844: DEFEAT, Orange team (Kilo/Phantom at 22 HP).
  - Skyla in a 4-bot FFA on Cloud Steps, 1280x720: DEFEAT, Kilo (Gravitas) won at 50 HP; you died T4.
  - Bulwark v Ricochet on Canopy Ruins, 390x844: DEFEAT on T5; Bulwark dealt 0, Ricochet took 0.

  All five reached the results screen. There were no page errors and no non-finite or off-map bots. Everything the
  screenshots show is already filed:
  - QA-5 and QA-4: the turn label wraps on every turn and the results Player column is off-screen in all three
    portrait matches (`m3-…-plan-T5` shows "TURN 6 /" with "20" on a second line).
  - QA-24: the Nimbus match shows a red "SHARED WIN" headline to a player who died on T1 (`m1-…-result`).
  - QA-33: "ELIMINATED ·" / "SPECTATING" wraps with the dot left at the end of line one (`m4-…-plan-T5`).
  - QA-23: Kilo's nameplate and HP chip draw through the Juno and Kilo rows of the results table (`m4-…-result`).
  - QA-20: on Frozen Keel T2 a smoke cloud covers the centre pillar where Nova (76 HP) should be; she is not
    visible anywhere in the frame (`m2-…-resolve-T2`).
  - QA-21/QA-26: "Nova KO" covers your nameplate and "BOOSTED" tag (`m3-…-resolve-T6`).
  - QA-8: Nimbus results say 15 turns after 14 were played; Frozen Keel says 7 after Skyla fell on T6.
  - QA-3: the Frozen Keel and Canopy Ruins duels each end with one bot dying having taken no enemy damage.
- **Filed:** no new bug tonight. **Test tool:** `test/qa-playthrough.mjs` gains set 13 (additions only).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30). The fix waits on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main, and there is no new crash or desync class.

## 2026-12-26b — builder run (producer)
- **Main:** f8cab4f (QA nightly #309). Re-ran locally: `npm install` ok, determinism 6, rules, spawns: all pass (35 s).
  Pages deploy on f8cab4f succeeded.
- **Backlog:** unchanged, no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) is
  in PR #16, which waits on H-05. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1+ stays parked.
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-26c — builder run (producer)
- **Main:** 204c38b (run log #310). Re-ran locally: `npm install` ok, determinism 6, rules, spawns: all pass (46 s).
  Pages deploy on 204c38b succeeded.
- **Backlog:** unchanged, no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) is
  in PR #16, which waits on H-05. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1+ stays parked.
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-27 — builder run (producer)
- **Main:** 7082454 (run log #311). Re-ran locally: `npm install` ok, determinism 6, rules, spawns: all pass (49 s).
  Pages deploy on 7082454 succeeded.
- **Backlog:** unchanged, no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) is
  in PR #16, which waits on H-05. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1+ stays parked.
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-27 (night) — nightly QA (qa)
- **Main:** 44e6906 (run log 2026-12-27, #312). Since the 12-26 nightly, only run logs (#309–#312) and that night's
  `test/qa-playthrough.mjs` set 13 landed. Nothing in `src/`, `server/` or `scripts/ci/` changed, and balance and
  headless give the same numbers as last night.
- **Suites** (2 cores, run one after another; the UI playthrough ran alongside determinism and stress).
  `CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, because `chromium-*/chrome-linux/chrome` still
  matches nothing (QA-52):

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 127 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 802 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 211 s |
| features | pass (no specials, power-ups or events missing) | 381 s |
| headless 60 | pass (0 errors, 4 draws) | 140 s |
| balance 4 | pass (report) | 182 s |
| balance-gate 2 | pass | 101 s |
| online | pass | 50 s |
| online-browser | pass | 89 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 6 s |
| browser (static :8123) | pass | 44 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass | 29 s |
| net-parity (not in CI) | **FAIL**, 14/30 desync, unchanged (QA-1) | 30 s |
| **status-credit (new, not in CI)** | **FAIL**, 5 checks, newly filed (QA-57) | 56 s |
| backdrop-seam / floor-edge (not in CI) | **FAIL**, already filed (QA-55, QA-54) | 19 / 0 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, already filed (QA-12, 19, 21, 22, 26, 29) | 1 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, already filed (QA-30, QA-20) | 2 / 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, already filed (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, already filed (QA-8: 19/19 turn-cap wins report the wrong count; QA-31, 32, 34, 46) | 1–24 s |
| roster-dead-row (not in CI) | **FAIL**, already filed (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, already filed (QA-47) | 135 s |
| wrap-bounds (not in CI) | **FAIL**, already filed (QA-50; 2 living bots outside [0, width]) | 312 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze / overkill-stats / hp-bounds / rematch-record (not in CI) | pass | 21–177 s |
| ai-selfkill / team-win-credit / ringout-credit / teams-wipe (not in CI, report mode) | exit 0. They report QA-3 (58/280 = 20.7%), QA-28, QA-27 and QA-49 without failing | 78–251 s |
| status-tick-win (not in CI, report mode) | exit 0. QA-56 as before: 42 FFA matches, 5 shared wins, 1 with no winner, 1 with an uncredited bot that outlived the credited one | 56 s |

- **1v1 balance** (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns), unchanged:

| Bot | Win rate | Avg dmg/game |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Skyla (14%) and Phantom (16%) are still far below the band. In headless 60 FFA, Skyla won 0 of 35 games and Phantom
  6 of 39. Magmaw's damage figure is understated by QA-57 (its Burn and patch damage is never counted).
- **UI playthroughs** (new set 14, `QA_SET=14 node test/qa-playthrough.mjs`, 190 s). Six JPEGs and `report.json` are
  in `docs/alpha/qa/2026-12-27/`. Matches:
  - Magmaw v Skyla on Skyline Grid, 390x844: VICTORY at 4 HP, but the table says Magmaw **dealt 0** while Skyla
    took 90 → led to QA-57.
  - Phantom v Volt+Warden on Glacier Fortress, 1280x720: DEFEAT, you died T2; Nova (Volt) won at 110 HP.
  - Gravitas in a 4-bot Teams game on Temple Crossing, 390x844: DEFEAT on T1 (Orange team won).
  - Warden v Bulwark on Nimbus Reach, 1280x720: DEFEAT; Bulwark took 0 damage.
  - Volt in a 4-bot FFA on Ember Pit, 390x844: DEFEAT on T11; Juno (Gravitas) won at 70 HP.

  All five reached the results screen. There were no page errors and no non-finite or off-map bots. Apart from QA-57,
  everything the screenshots show was already filed:
  - QA-5 and QA-4: the turn label wraps on every turn, and the results Player column is off-screen, in all three
    portrait matches (`m1-…-result`).
  - QA-10 and QA-22: on Ember Pit, You and Nova's HP chips overlap, and Juno's nameplate is cut at the right edge
    (`m5-…-plan-T5`).
  - QA-9: FIRE is nearly unreadable on the bright Nimbus sky (`m4-…-plan-T5`).
  - QA-21: a status icon sits on your nameplate (`m1-…-plan-T5`, `m4-…-plan-T5`).
  - QA-18: a "-25" damage number is clipped at the left edge on Glacier Fortress (`m2-…-resolve-T2`).
  - QA-20/QA-26: the Molten Slam blast and its callout cover your nameplate (`m5-…-resolve-T6`).
  - QA-8: Skyline Grid results say 8 turns after Skyla fell on T7.
- **Filed:** QA-57 (P1, gameplay). Burn, Poison and Molten Slam patch damage credit nobody (no Dealt, no KO). The slam
  patch also scorches the slammer's teammates with friendly fire off (15 damage, seed 23).
- **Test tools:** new `test/status-credit.mjs`. `test/qa-playthrough.mjs` gains set 14 (additions only).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30). The fix waits on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main, and there is no new crash or desync class.

## 2026-12-27b — builder run (producer)
- **Main:** 7691159 (QA nightly #313). Re-ran locally: `npm install` ok, determinism 6, rules, spawns: all pass (37 s).
  Pages deploy on 7691159 succeeded.
- **Backlog:** no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) is in PR #16,
  which waits on H-05. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1+ stays parked (incl. new QA-57).
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-27c — builder run (producer)
- **Main:** 0af8c00 (run log #314). Re-ran locally: `npm install` ok, determinism 6, rules, spawns: all pass (28 s).
  Pages deploy on 0af8c00 succeeded.
- **Backlog:** no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) is in PR #16,
  which waits on H-05. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1+ (58 todo) stays parked.
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-28 — builder run (producer)
- **Main:** 584766e (run log #315). Re-ran locally: `npm install` ok, determinism 6, rules, spawns: all pass.
  Pages deploy on 584766e succeeded.
- **Backlog:** no startable task. M0-06 is blocked (PR #8, H-04), M0-09 depends on it, and QA-1 (P0) is in PR #16,
  which waits on H-05. No HUMAN_QUEUE item is DONE and D-7 is still "no", so M1+ stays parked.
- **PR #16:** still 5793bba with `hold`. **PR #8:** still 331c25f with `hold`, needs `human-approved`. No new comments.
- **Tasks attempted:** none. **PRs opened:** this run log only. **Newly blocked:** none.
- **Waiting on Ganesh:** any one of H-05 (merge #16), H-04 (label #8 `human-approved`, remove `hold`), or D-7 = yes.

## 2026-12-28 (night) — nightly QA (qa)
- **Main:** 3241eaf (run log 2026-12-28, #316). Since the 12-27 nightly, only run logs (#314–#316) landed. Nothing in
  `src/`, `server/` or `scripts/ci/` changed, so the seeded suites give the same numbers as last night.
- **Suites** (2 cores, two queues side by side; the UI playthrough ran alongside them).
  `CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, because `chromium-*/chrome-linux/chrome` still
  matches nothing (QA-52). There are no `perf`, `swarm` or `ai-usage` tests in `test/` yet.

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 161 s |
| rules | pass | 0 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 966 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 297 s |
| features | pass (no specials, power-ups or events missing) | 448 s |
| headless 60 | pass (0 errors, 4 draws) | 144 s |
| balance 4 | pass (report) | 183 s |
| balance-gate 2 | pass | 86 s |
| online | pass | 49 s |
| online-browser | pass | 87 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 7 s |
| browser (static :8123) | pass | 52 s |
| mapid | pass | 0 s |
| **online-8p (not in CI)** | **FAIL** (passed 12-27). All 4 clients desync on turn 4; this is QA-1. Re-runs: 1 more fail in 9. The test uses a random server seed and AI roster → newly filed **QA-58** | 30 s |
| net-parity (not in CI) | **FAIL**, 14/30 desync, unchanged (QA-1) | 50 s |
| status-credit (not in CI) | **FAIL**, already filed (QA-57) | 85 s |
| backdrop-seam / floor-edge (not in CI) | **FAIL**, already filed (QA-55, QA-54) | 20 / 0 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, already filed (QA-12, 19, 21, 22, 26, 29) | 1–2 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, already filed (QA-30, QA-20) | 3 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, already filed (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, already filed (QA-8, 31, 32, 34, 46) | 2–28 s |
| roster-dead-row (not in CI) | **FAIL**, already filed (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, already filed (QA-47) | 137 s |
| wrap-bounds (not in CI) | **FAIL**, already filed (QA-50; 2 living bots outside [0, width]) | 304 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze / overkill-stats / hp-bounds / rematch-record (not in CI) | pass | 22–195 s |
| ai-selfkill / team-win-credit / ringout-credit / teams-wipe / status-tick-win (not in CI, report mode) | exit 0. They report QA-3 (58/280 = 20.7%), QA-28, QA-27, QA-49 and QA-56 as before | 71–278 s |

- **1v1 balance** (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns), unchanged:

| Bot | Win rate | Avg dmg/game |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Skyla (14%) and Phantom (16%) are still far below the band. In headless 60 FFA, Skyla won 0 of 35 and Phantom 6 of 39.
- **UI playthroughs** (new set 15, `QA_SET=15 node test/qa-playthrough.mjs`, 359 s). Six JPEGs and `report.json` are
  in `docs/alpha/qa/2026-12-28/`. Matches:
  - Bulwark in an 8-bot FFA on Magma Works, 1280x720: DEFEAT, you died T9. Juno (Magmaw) won at 40 HP. It is the only
    KO credited, though 7 bots died (most to lava and geysers: QA-27).
  - Skyla v Warden on Canopy Ruins, 390x844: DEFEAT, you died T9 (Skyla dealt 0).
  - Ricochet in a 4-bot Teams game on Cloud Steps, 1280x720: DEFEAT on T4. Orange team (Bulwark + Volt) won.
  - Phantom v Volt + Gravitas on Frozen Keel, 390x844: DEFEAT, you died T3. Nova (Volt) won at 29 HP.
  - Magmaw v Phantom on Neon Alley, 1280x720: DEFEAT by turn cap, 104 HP v 112 HP (raw HP, as spec 01 says).

  All five reached the results screen. There were no page errors and no non-finite or off-map bots. Everything the
  screenshots show was already filed:
  - QA-5 and QA-4: the turn label wraps on every turn, and the results Player/Died columns are off-screen, in both
    portrait matches.
  - QA-10 and QA-16: You/Nova and Kilo/Pax nameplates overlap, and "-15 / -8" covers Mira's HP chip
    (`m1-…-resolve-T2`).
  - QA-7: the roster covers a shell's arc (`m1-…-resolve-T2`).
  - QA-9: SKIP is unreadable on the white Cloud Steps clouds (`m3-…-resolve-T2`).
  - QA-21: status icons sit on the Nova and Juno nameplates (`m4-…-resolve-T2`).
  - QA-15: the bots are tiny in portrait playback on Frozen Keel (`m4-…-resolve-T2`).
  - QA-6: in portrait plan, the opponent is off-screen with no pointer (`m2-…-plan-T5`).
  - QA-8: the results say 10 turns on Magma Works (9 played) and 21 on Neon Alley (cap 20).
- **Filed:** QA-58 (P3, qa). `online-8p` passes or fails depending on the random room seed and AI roster, so the only
  real-server check with AI seats catches QA-1 about 1 run in 5.
- **Test tools:** `test/qa-playthrough.mjs` gains set 15. `test/online-8p.mjs` now prints the room seed and roster.
  Both are additions only.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, and tonight online-8p). The fix waits on Ganesh's
  call on PR #16 (H-05). No CI gate is red on main, and there is no new crash or desync class.

## 2026-12-28b builder run (main 287022a)
- **Gates on main:** determinism 6, rules, spawns, features, online all exit 0. Main is green.
- **Picked:** nothing. M0 is the earliest open milestone. Its only `todo` tasks are QA-1 (fix done, on held PR #16, H-05) and
  M0-09 (depends on M0-06, blocked on held PR #8, H-04). D-7 is still "no", so M1 work stays parked.
- **Checked:** PR #16 (head 5793bba) and PR #8 (head 331c25f) are both still open with `hold`. No change since 2026-12-18.
- **PRs opened:** this run log only. **Blocked:** no new blocks.
- **Needs Ganesh:** H-05 (merge PR #16, the P0 online desync fix), H-04 (approve PR #8's one-line test change), or set D-7 to "yes".

## 2026-12-28c builder run (main ce71220)
- **Gates on main:** determinism 6, rules, spawns, features, online all exit 0. Main is green.
- **Picked:** nothing. M0 is the earliest open milestone. Its only `todo` tasks are QA-1 (fix done, on held PR #16, H-05) and
  M0-09 (depends on M0-06, blocked on held PR #8, H-04). D-7 is still "no", so M1 work stays parked.
- **Checked:** PR #16 (head 5793bba) and PR #8 (head 331c25f) are both still open with `hold`. No change since 2026-12-18.
- **PRs opened:** this run log only. **Blocked:** no new blocks.
- **Needs Ganesh:** H-05 (merge PR #16, the P0 online desync fix), H-04 (approve PR #8's one-line test change), or set D-7 to "yes".

## 2026-12-29 builder run (main c39281f)
- **Gates on main:** determinism 6, rules, spawns, features, online all exit 0. Main is green.
- **Picked:** nothing. M0 is the earliest open milestone. Its only `todo` tasks are QA-1 (fix done, on held PR #16, H-05) and
  M0-09 (depends on M0-06, blocked on held PR #8, H-04). D-7 is still "no", so M1 work stays parked.
- **Checked:** PR #16 (head 5793bba) and PR #8 (head 331c25f) are both still open with `hold`. No change since 2026-12-18.
- **PRs opened:** this run log only. **Blocked:** no new blocks.
- **Needs Ganesh:** H-05 (merge PR #16, the P0 online desync fix), H-04 (approve PR #8's one-line test change), or set D-7 to "yes".

## 2026-12-29 (night) — nightly QA (qa)
- **Main:** d32c8eb (run log 2026-12-29, #320). Since the 12-28 nightly, only that nightly (#317) and run logs
  (#318–#320) landed. Nothing in `src/`, `server/` or `scripts/ci/` changed, so the seeded suites match last night.
- **Suites** (2 cores, two queues side by side, then the non-CI invariants in a third queue).
  `CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, because `chromium-*/chrome-linux/chrome` still
  matches nothing (QA-52). There are no `perf`, `swarm` or `ai-usage` tests in `test/` yet.

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 103 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 661 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 197 s |
| features | pass (no specials, power-ups or events missing) | 321 s |
| headless 60 | pass (0 errors, 4 draws) | 141 s |
| balance 4 | pass (report) | 158 s |
| balance-gate 2 | pass | 91 s |
| online | pass | 49 s |
| online-browser | pass | 112 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 7 s |
| browser (static :8123) | pass | 36 s |
| mapid | pass | 1 s |
| **online-8p (not in CI)** | **FAIL**: Qa3/Qa4 desync on turn 4 (QA-1). Room seed 1589588921, bots volt, magmaw, ricochet, gravitas + magmaw, bulwark, phantom, volt (AI), Nimbus. Flaky by design until QA-58 | 60 s |
| net-parity (not in CI) | **FAIL**, 14/30 desync, unchanged (QA-1) | 31 s |
| **announce-wrap (new, not in CI)** | **FAIL**: hazard pills wrap at 390x844 and 360x640 → **QA-59** | 3 s |
| status-credit (not in CI) | **FAIL**, already filed (QA-57) | 83 s |
| backdrop-seam / floor-edge (not in CI) | **FAIL**, already filed (QA-55, QA-54) | 26 / 0 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, already filed (QA-12, 19, 21, 22, 26, 29) | 1–2 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, already filed (QA-30, QA-20) | 2 / 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, already filed (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, already filed (QA-8, 31, 32, 34, 46) | 2–30 s |
| roster-dead-row (not in CI) | **FAIL**, already filed (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, already filed (QA-47) | 148 s |
| wrap-bounds (not in CI) | **FAIL**, already filed (QA-50; 2 living bots outside [0, width]) | 268 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze / overkill-stats / hp-bounds / rematch-record (not in CI) | pass | 21–146 s |
| ai-selfkill / team-win-credit / ringout-credit / teams-wipe / status-tick-win (not in CI, report mode) | exit 0. They report QA-3 (58/280 = 20.7%), QA-28, QA-27, QA-49 and QA-56 as before | 49–252 s |

- **1v1 balance** (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns), unchanged:

| Bot | Win rate | Avg dmg/game |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Skyla (14%) and Phantom (16%) are still far below the band. In headless 60 FFA, Phantom won 6 of 39.
- **UI playthroughs** (new set 16, `QA_SET=16 node test/qa-playthrough.mjs`, 213 s). Seven JPEGs and `report.json` are
  in `docs/alpha/qa/2026-12-29/`. Matches:
  - Gravitas v Phantom on Magma Works, 390x844: DEFEAT, you died T6. Nova (Phantom) won at 60 HP.
  - Skyla v Bulwark + Magmaw on Temple Crossing, 1280x720: DEFEAT, you died T2 after taking 25 (left the map).
    Nova (Bulwark) won at 76 HP.
  - Warden v Volt + Ricochet on Cloud Steps, 390x844: DEFEAT, you died T8. Nova (Volt) won at 15 HP.
  - Volt in a 4-bot Teams game on Canopy Ruins, 1280x720: DEFEAT on T7. Orange team (Warden + Phantom) won. 0 KOs
    credited though Volt and Skyla died (QA-27/QA-57 class).
  - Ricochet v Magmaw + Gravitas + Bulwark on Nimbus, 390x844: DEFEAT, you died T1. Kilo (Bulwark) won at 30 HP.

  All five reached the results screen. There were no page errors and no non-finite or off-map bots. New in the
  screenshots: **QA-59**. On a phone, "Burning ground next turn" breaks over two lines in the hazard stack
  (`m1-…-plan-T5`). Everything else was already filed:
  - QA-5 and QA-4: the turn label wraps on every turn, and the results Player/Died columns are off-screen, in all three
    portrait matches.
  - QA-13: the roster reads "You (you)" (`m2-…-resolve-T2`, `m4-…-resolve-T6`, `m4-…-result`).
  - QA-19 and QA-18: Skyla's "Deflector Coat" callout and "-25" are cut by the left edge (`m2-…-resolve-T2`).
  - QA-29: "SIEGE SHELL", "PLATING" and "-13" overprint on Nova (`m2-…-plan-T5`).
  - QA-10: Kilo's sprite covers Nova's nameplate (`m4-…-resolve-T6`); Juno's HP bar covers "You" (`m3-…-resolve-T6`);
    Nova and Juno overlap on Nimbus (`m5-…-plan-T5`).
  - QA-7: the roster's dead Juno row sits on a spike mine (`m4-…-resolve-T6`). QA-23: the results table is
    see-through over a platform (`m4-…-result`).
  - QA-9 and QA-15: SKIP is unreadable on the white clouds, and the bots are tiny in portrait on Nimbus and Cloud Steps.
  - QA-14: the red "AIR STRIKE" label is small and low-contrast (`m5-…-plan-T5`).
  - QA-8: the results say 7 turns on Magma Works (6 played), 9 on Cloud Steps (8) and 10 on Nimbus.
- **Filed:** QA-59 (P3, client-ui). `#announce` uses `left: 50%` with no width, so it can only use the right half of the
  screen and pills longer than ~195px wrap on phones.
- **Test tools:** new `test/announce-wrap.mjs` (QA-59 invariant, exits 1 on main). `test/qa-playthrough.mjs` gains
  set 16. Both are additions only.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, and online-8p again tonight). The fix waits on
  Ganesh's call on PR #16 (H-05). No CI gate is red on main, and there is no new crash or desync class.

## 2026-12-29b builder run (main a0d53db)
- **Gates on main:** determinism 6 (40 s), rules, spawns, online (50 s) all exit 0. Main is green.
- **Picked:** nothing. M0 is still the earliest open milestone. QA-1's fix sits on held PR #16 (H-05). M0-09 depends on
  M0-06, which is blocked on held PR #8 (H-04). D-7 is still "no", so M1 work (including the new QA-59) stays parked.
- **Checked:** PR #16 (head 5793bba) and PR #8 (head 331c25f) are still open with `hold`. No new comments or labels.
- **PRs opened:** this run log only. **Blocked:** no new blocks.
- **Needs Ganesh:** H-05 (merge PR #16, the P0 online desync fix), H-04 (approve PR #8's one-line test change), or set D-7 to "yes".

## 2026-12-29c builder run (main ce45cf9)
- **Gates on main:** determinism 6 (32 s), rules, spawns, online (49 s) all exit 0. Main is green.
- **Picked:** nothing. M0 is still the earliest open milestone. QA-1's fix sits on held PR #16 (H-05). M0-09 depends on
  M0-06, which is blocked on held PR #8 (H-04). D-7 is still "no", so M1 work stays parked.
- **Checked:** PR #16 (head 5793bba) and PR #8 (head 331c25f) are still open with `hold`. No new comments or labels.
- **PRs opened:** this run log only. **Blocked:** no new blocks.
- **Needs Ganesh:** H-05 (merge PR #16, the P0 online desync fix), H-04 (approve PR #8's one-line test change), or set D-7 to "yes".

## 2026-12-30 builder run (main 05f0f8a)
- **Gates on main:** determinism 6 (38 s), rules, spawns, online (50 s) all exit 0. Main is green.
- **Picked:** nothing. M0 is still the earliest open milestone. QA-1's fix sits on held PR #16 (H-05). M0-09 depends on
  M0-06, which is blocked on held PR #8 (H-04). D-7 is still "no", so M1 work stays parked.
- **Checked:** PR #16 (head 5793bba) and PR #8 (head 331c25f) are still open with `hold`. No new comments or labels.
- **PRs opened:** this run log only. **Blocked:** no new blocks.
- **Needs Ganesh:** H-05 (merge PR #16, the P0 online desync fix), H-04 (approve PR #8's one-line test change), or set D-7 to "yes".

## 2026-12-30 (night) — nightly QA (qa)
- **Main:** 4406414 (run log 2026-12-30, #324). Since the 12-29 nightly, only that nightly (#321) and run logs
  (#322–#324) landed. Nothing in `src/`, `server/` or `scripts/ci/` changed, so the seeded suites match last night.
- **Suites** (2 cores, two queues side by side, then the non-CI invariants in a third queue).
  `CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, because `chromium-*/chrome-linux/chrome` still
  matches nothing (QA-52). There are no `perf`, `swarm` or `ai-usage` tests in `test/` yet.

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 182 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 1102 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 302 s |
| features | pass (no specials, power-ups or events missing) | 502 s |
| headless 60 | pass (0 errors, 4 draws) | 218 s |
| balance 4 | pass (report) | 280 s |
| balance-gate 2 | pass | 143 s |
| online | pass | 50 s |
| online-browser | pass | 101 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 7 s |
| browser (static :8123) | pass | 49 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass tonight (Nimbus, 10 turns). It is still flaky by design until QA-58 | 36 s |
| net-parity (not in CI) | **FAIL**, 14/30 desync, unchanged (QA-1). First: skylinegrid seed 31900 after turn 3 | 47 s |
| **center-msg-contrast (new, not in CI)** | **FAIL**: plain centre banner below 3:1 on 6 of 10 maps → **QA-60** | ~400 s |
| announce-wrap (not in CI) | **FAIL**, already filed (QA-59) | 3 s |
| status-credit (not in CI) | **FAIL**, already filed (QA-57) | 90 s |
| backdrop-seam / floor-edge (not in CI) | **FAIL**, already filed (QA-55, QA-54) | 29 / 0 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, already filed (QA-12, 19, 21, 22, 26, 29) | 1–2 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, already filed (QA-30, QA-20) | 5 / 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, already filed (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, already filed (QA-8, 31, 32, 34, 46) | 2–36 s |
| roster-dead-row (not in CI) | **FAIL**, already filed (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, already filed (QA-47) | 170 s |
| wrap-bounds (not in CI) | **FAIL**, already filed (QA-50; 2 living bots outside [0, width]) | 438 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze / overkill-stats / hp-bounds / rematch-record (not in CI) | pass | 22–190 s |
| ai-selfkill / team-win-credit / ringout-credit / teams-wipe / status-tick-win (not in CI, report mode) | exit 0. They report QA-3 (58/280 = 20.7%), QA-28, QA-27, QA-49 and QA-56 as before | 98–275 s |

- **1v1 balance** (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns), unchanged:

| Bot | Win rate | Avg dmg/game |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Skyla (14%) and Phantom (16%) are still far below the band. In headless 60 FFA, Skyla won 0 of 35 and Phantom 6 of 39.
- **UI playthroughs** (new set 17, `QA_SET=17 node test/qa-playthrough.mjs`, 214 s). Seven JPEGs and `report.json` are
  in `docs/alpha/qa/2026-12-30/`. Matches:
  - Phantom v Ricochet on Skyline Grid, 1280x720: DEFEAT. Nova (Ricochet) won.
  - Magmaw v Bulwark + Skyla on Glacier Fortress, 390x844: DEFEAT, you died T4. Nova (Bulwark) won.
  - Gravitas v Warden + Volt + Skyla on Ember Pit, 1280x720: DEFEAT, you died T10. Juno (Volt) won at 15 HP with 2 KOs.
  - Bulwark in a 4-bot Teams game on Cloud Steps, 390x844: VICTORY for Blue team on T5 with 0 damage dealt. Phantom
    and Ricochet both left the map untouched (QA-3), and nobody got a KO (QA-27).
  - Skyla v Phantom on Magma Works, 1280x720: DEFEAT, you died T8. Nova (Phantom) won at 42 HP.

  All five reached the results screen. There were no page errors and no non-finite or off-map bots. New in the
  screenshots: **QA-60**. On a phone on Glacier Fortress, "ELIMINATED · SPECTATING" is a pale outline on white ice
  (`m2-…-plan-T5`). Everything else was already filed:
  - QA-5 and QA-4: the turn label wraps on every turn, and the results Player/Died columns are off-screen, in both
    portrait matches.
  - QA-13: "You (you)" in the roster and the results (all matches).
  - QA-33: the eliminated banner splits into three lines with a lone dot (`m2-…-plan-T5`).
  - QA-29: "SHOCKED" and "-30" overprint on Nova (`m3-…-resolve-T6`).
  - QA-23: the results table is see-through, and a power-up icon shows through Juno's row (`m3-…-result`).
  - QA-26: a special callout tile sits on Kilo's nameplate (`m4-…-resolve-T2`). QA-25: grey square smoke puffs (same shot).
  - QA-9: SKIP is unreadable on the Cloud Steps sky (`m4-…-resolve-T2`). QA-6: opponents are off-screen while you
    aim on a phone (`m2` plan T1).
  - QA-8: the results say 11 turns on Ember Pit (you died T10, and 10 were played), 7 on Glacier Fortress and 9 on
    Magma Works.
- **Filed:** QA-60 (P3, client-ui). The plain `#center-msg` style has no stroke or backing, so on the ice, sky and
  jungle maps its contrast is between 1.00:1 and 2.76:1.
- **Test tools:** new `test/center-msg-contrast.mjs` (QA-60 invariant, exits 1 on main). `test/qa-playthrough.mjs`
  gains set 17. Both are additions only.
- **P0 still open on main:** QA-1 online desync (net-parity 14/30). The fix waits on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main, and there is no new crash or desync class.

## 2026-12-30c builder run (main 314ed57)
- **Gates on main:** determinism 6 (31 s), rules, spawns, online (49 s) all exit 0. Main is green.
- **Picked:** nothing. M0 is still the earliest open milestone. QA-1's fix sits on held PR #16 (H-05). M0-09 depends on
  M0-06, which is blocked on held PR #8 (H-04). D-7 is still "no", so M1 work (incl. new QA-60) stays parked.
- **Checked:** PR #16 (head 5793bba) and PR #8 (head 331c25f) are still open with `hold`. No new comments or labels.
- **PRs opened:** this run log only. **Blocked:** no new blocks.
- **Needs Ganesh:** H-05 (merge PR #16, the P0 online desync fix), H-04 (approve PR #8's one-line test change), or set D-7 to "yes".

## 2026-12-30d builder run (main c7c84be)
- **Gates on main:** determinism 6 (27 s), rules (1 s), spawns (0 s), online (49 s) all exit 0. Main is green.
- **Picked:** nothing. M0 is still the earliest open milestone. QA-1's fix sits on held PR #16 (H-05). M0-09 depends on
  M0-06, which is blocked on held PR #8 (H-04). D-7 is still "no", so M1 work stays parked.
- **Checked:** PR #16 (head 5793bba) and PR #8 (head 331c25f) are still open with `hold`. No new comments or labels.
- **PRs opened:** this run log only. **Blocked:** no new blocks.
- **Needs Ganesh:** H-05 (merge PR #16, the P0 online desync fix), H-04 (approve PR #8's one-line test change), or set D-7 to "yes".

## 2026-12-31 builder run (main c523646)
- **Gates on main:** determinism 6 (46 s), rules (1 s), spawns (0 s), online (50 s) all exit 0. Main is green.
- **Picked:** nothing. M0 is still the earliest open milestone. QA-1's fix sits on held PR #16 (H-05). M0-09 depends on
  M0-06, which is blocked on held PR #8 (H-04). D-7 is still "no", so M1 work stays parked.
- **Checked:** PR #16 (head 5793bba) and PR #8 (head 331c25f) are still open with `hold`. No new comments or labels.
- **PRs opened:** this run log only. **Blocked:** no new blocks.
- **Needs Ganesh:** H-05 (merge PR #16, the P0 online desync fix), H-04 (approve PR #8's one-line test change), or set D-7 to "yes".

## 2026-12-31 (night) — nightly QA (qa)
- **Main:** 49a019d (run log 2026-12-31, #328). Since the 12-30 nightly, only that nightly (#325) and run logs
  (#326–#328) landed. Nothing in `src/`, `server/` or `scripts/ci/` changed, so the seeded suites match last night.
- **Suites** (2 cores, two queues side by side, then the non-CI invariants and the playthrough in a third queue).
  `CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, because `chromium-*/chrome-linux/chrome` still
  matches nothing (QA-52). There are no `perf`, `swarm` or `ai-usage` tests in `test/` yet.

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 102 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 769 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 161 s |
| features | pass (no specials, power-ups or events missing) | 309 s |
| headless 60 | pass (0 errors, 4 draws) | 174 s |
| balance 4 | pass (report) | 226 s |
| balance-gate 2 | pass | 95 s |
| online | pass | 50 s |
| online-browser | pass | 104 s |
| online-maps | pass | 3 s |
| online-settings-layout | pass | 5 s |
| browser (static :8123) | pass | 44 s |
| mapid | pass | 1 s |
| **online-8p (not in CI)** | **FAIL tonight**: Nimbus, room seed 716936682 with an AI Phantom seated. All 4 clients left the server digest at turn 4 (QA-1 via QA-58). Seed logged on QA-58 | 168 s |
| net-parity (not in CI) | **FAIL**, 14/30 desync, unchanged (QA-1). First: skylinegrid seed 31900 after turn 3 | 59 s |
| center-msg-contrast (not in CI) | **FAIL**, already filed (QA-60), same maps as last night | 115 s |
| announce-wrap / status-credit (not in CI) | **FAIL**, already filed (QA-59, QA-57) | 4 / 89 s |
| backdrop-seam / floor-edge (not in CI) | **FAIL**, already filed (QA-55, QA-54) | 24 / 0 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, already filed (QA-12, 19, 21, 22, 26, 29) | 1–3 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, already filed (QA-30, QA-20) | 4 / 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, already filed (QA-35…45) | 0–1 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, already filed (QA-8, 31, 32, 34, 46) | 1–25 s |
| roster-dead-row (not in CI) | **FAIL**, already filed (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, already filed (QA-47; 15 KOs missing) | 95 s |
| wrap-bounds (not in CI) | **FAIL**, already filed (QA-50; 2 living bots outside [0, width]) | 245 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze / overkill-stats / hp-bounds / rematch-record (not in CI) | pass | 21–121 s |
| ai-selfkill / team-win-credit / ringout-credit / teams-wipe / status-tick-win (not in CI, report mode) | exit 0. They report QA-3 (58/280 = 20.7%), QA-28 (18 of 23 team wins leave out 34 teammates), QA-27, QA-49 and QA-56 as before | 50–175 s |

- **1v1 balance** (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns), unchanged:

| Bot | Win rate | Avg dmg/game |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Skyla (14%) and Phantom (16%) are still far below the band. In headless 60 FFA, Skyla won 0 of 35 and Phantom 6 of 39.
- **UI playthroughs** (new set 18, `QA_SET=18 node test/qa-playthrough.mjs`, 296 s). Seven JPEGs and `report.json` are
  in `docs/alpha/qa/2026-12-31/`. Matches:
  - Volt v Gravitas on Frozen Keel, 1280x720: DEFEAT, you died T11. Nova (Gravitas) won at full HP.
  - Skyla v Magmaw + Bulwark on Nimbus Reach, 390x844: DEFEAT, you died T13. Juno (Bulwark) won at 140 HP with 2 KOs.
  - Ricochet v Warden + Phantom + Volt on Ember Pit, 1280x720: DEFEAT, you died T4. Kilo (Volt) won at 69 HP.
  - Warden v Skyla on Neon Alley, 390x844: VICTORY on T4 with 0 damage dealt. Skyla took 135 but only 40 was
    dealt by anyone (QA-3).
  - Phantom in a 6-bot Teams game on Temple Crossing, 1280x720: Blue team won, but you (Blue, died T1) see DEFEAT and
    only Mira's row is highlighted (QA-28).

  All five reached the results screen. There were no page errors and no non-finite or off-map bots. **No new bugs**
  in the screenshots. Everything seen was already filed:
  - QA-5 and QA-4: the turn label wraps on every turn, and the results Player/Died columns are off-screen, in both
    portrait matches.
  - QA-13: "You (you)" in the roster and the results (all matches).
  - QA-23: the results table is see-through. Kilo's nameplate shows through Juno's row (`m3-…-result`), and birds show
    through the Nimbus table (`m2-…-result`).
  - QA-9: FIRE and SKIP are unreadable on the Nimbus sky (`m2-…-plan-T5`). QA-6: opponents are off-screen while you
    aim on a phone (`m2`, `m4` plan T1).
  - QA-15: on Neon Alley in portrait, the map fills only the bottom quarter in playback (`m4-…-resolve-T2`).
  - QA-10 / QA-21: the "Repair Kit" label and Juno's bot sit on Nova's nameplate (`m3-…-resolve-T2`).
  - QA-25: square smoke puffs, QA-29: "REFLECTOR" and "SPLIT SHOT" overprint, QA-51: the dead roster row
    (Ember Pit and Temple Crossing playback).
  - QA-8: the results say 12 turns on Frozen Keel (you died T11), 14 on Nimbus, 8 on Ember Pit and 4 on Neon Alley.
- **Filed:** nothing new. Appended tonight's failing online-8p seed and roster to QA-58's log.
- **Test tools:** `test/qa-playthrough.mjs` gains set 18 (addition only).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, and online-8p tonight). The fix waits on Ganesh's
  call on PR #16 (H-05). No CI gate is red on main, and there is no new crash or desync class.

## 2026-12-31b builder run (main ed3783e)
- **Gates on main:** determinism 6 (37 s), rules (0 s), spawns (0 s), online (50 s) all exit 0. Main is green.
- **Picked:** nothing. M0 is still the earliest open milestone. QA-1's fix sits on held PR #16 (H-05). M0-09 depends on
  M0-06, which is blocked on held PR #8 (H-04). D-7 is still "no", so M1 work stays parked.
- **Checked:** PR #16 (head 5793bba) and PR #8 (head 331c25f) are still open with `hold`. No new comments or labels.
- **PRs opened:** this run log only. **Blocked:** no new blocks.
- **Needs Ganesh:** H-05 (merge PR #16, the P0 online desync fix), H-04 (approve PR #8's one-line test change), or set D-7 to "yes".

## 2026-12-31c builder run (main 456c32b)
- **Gates on main:** determinism 6 (33 s), rules (1 s), spawns (0 s), online (49 s) all exit 0. Main is green.
- **Picked:** nothing. M0 is still the earliest open milestone, and its two `todo` tasks are both waiting. QA-1's fix
  sits on held PR #16 (H-05). M0-09 depends on M0-06, which is blocked on held PR #8 (H-04). D-7 is still "no", so M1
  work stays parked.
- **Checked:** PR #16 (head 5793bba) and PR #8 (head 331c25f) are still open with `hold`. No new comments or labels.
- **PRs opened:** this run log only. **Blocked:** no new blocks.
- **Needs Ganesh:** H-05 (merge PR #16, the P0 online desync fix), H-04 (approve PR #8's one-line test change), or set D-7 to "yes".

## 2027-01-01 builder run (main 0963343)
- **Gates on main:** determinism 6 (36 s), rules (1 s), spawns (0 s), online (49 s) all exit 0. Main is green.
- **Picked:** nothing. M0 is still the earliest open milestone, and its two `todo` tasks are both waiting. QA-1's fix
  sits on held PR #16 (H-05). M0-09 depends on M0-06, which is blocked on held PR #8 (H-04). D-7 is still "no", so M1
  work stays parked.
- **Checked:** PR #16 (head 5793bba) and PR #8 (head 331c25f) are still open with `hold`. No new comments or labels.
- **PRs opened:** this run log only. **Blocked:** no new blocks.
- **Needs Ganesh:** H-05 (merge PR #16, the P0 online desync fix), H-04 (approve PR #8's one-line test change), or set D-7 to "yes".

## 2027-01-01 (night) — nightly QA (qa)
- **Main:** 998e820 (run log 2027-01-01, #332). Since the 12-31 nightly, only that nightly (#329) and run logs
  (#330–#332) landed. Nothing in `src/`, `server/` or `scripts/ci/` changed, and every seeded suite matches last night.
- **Suites** (2 cores, two queues side by side, then the non-CI invariants and the playthrough in a third queue).
  `CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, because `chromium-*/chrome-linux/chrome` still
  matches nothing (QA-52). There are no `perf`, `swarm` or `ai-usage` tests in `test/` yet.

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 133 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 822 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 226 s |
| features | pass (no specials, power-ups or events missing) | 381 s |
| headless 60 | pass (0 errors, 4 draws) | 117 s |
| balance 4 | pass (report) | 208 s |
| balance-gate 2 | pass | 92 s |
| online | pass | 50 s |
| online-browser | pass | 92 s |
| online-maps | pass | 2 s |
| online-settings-layout | pass | 6 s |
| browser (static :8123) | pass | 43 s |
| mapid | pass | 0 s |
| **online-8p (not in CI)** | **FAIL tonight**: Nimbus, room seed 238944468 with an AI Phantom seated. All 4 clients left the server digest at turn 4 (QA-1 via QA-58). Seed logged on QA-58 | 43 s |
| net-parity (not in CI) | **FAIL**, 14/30 desync, unchanged (QA-1). First: neonalley seed 31801 after turn 4 | 31 s |
| center-msg-contrast (not in CI) | **FAIL**, already filed (QA-60) | 102 s |
| announce-wrap / status-credit (not in CI) | **FAIL**, already filed (QA-59, QA-57) | 2 / 78 s |
| backdrop-seam / floor-edge (not in CI) | **FAIL**, already filed (QA-55, QA-54) | 18 / 0 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, already filed (QA-12, 19, 21, 22, 26, 29) | 1–2 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, already filed (QA-30, QA-20) | 2 / 1 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, already filed (QA-35…45) | 0 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, already filed (QA-8, 31, 32, 34, 46) | 2–27 s |
| roster-dead-row (not in CI) | **FAIL**, already filed (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, already filed (QA-47; 15 KOs missing) | 111 s |
| wrap-bounds (not in CI) | **FAIL**, already filed (QA-50; 2 living bots outside [0, width]) | 321 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze / overkill-stats / hp-bounds / rematch-record (not in CI) | pass | 21–144 s |
| ai-selfkill / team-win-credit / ringout-credit / teams-wipe / status-tick-win (not in CI, report mode) | exit 0. They report QA-3 (58/280 = 20.7%), QA-28 (18 of 23 team wins leave out 34 teammates), QA-27, QA-49 and QA-56 as before | 79–235 s |

- **1v1 balance** (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns), unchanged:

| Bot | Win rate | Avg dmg/game |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Skyla (14%) and Phantom (16%) are still far below the band. In headless 60 FFA, Skyla won 0 of 35 and Phantom 6 of 39.
- **UI playthroughs** (new set 19, `QA_SET=19 node test/qa-playthrough.mjs`, 208 s). Seven JPEGs and `report.json` are
  in `docs/alpha/qa/2027-01-01/`. Matches:
  - Magmaw v Ricochet on Skyline Grid, 390x844: DEFEAT, you died T5. Nova (Ricochet) won at 32 HP, credited with
    85 of the 140 you took and 0 KOs (QA-3 / QA-27).
  - Gravitas v Skyla + Volt on Glacier Fortress, 1280x720: DEFEAT, you died T7. Nova (Skyla) died on T1 with 0 damage
    taken (self ring-out, QA-3). Juno (Volt) won at 130 HP.
  - Volt v Bulwark + Phantom + Warden on Magma Works, 390x844: DEFEAT, you died T5. Kilo (Warden) won at 65 HP with 2 KOs.
  - Phantom in a 4-bot Teams game on Cloud Steps, 1280x720: Blue team won, Juno's row alone is highlighted (QA-28).
    Dealt totals 315 but taken totals 531 (QA-3).
  - Bulwark v Skyla on Canopy Ruins, 390x844: VICTORY on T7 at 90 HP.

  All five reached the results screen. There were no page errors and no non-finite or off-map bots. **No new bugs**
  in the screenshots. Everything seen was already filed:
  - QA-5 and QA-4: the turn label wraps on every turn, and the results Player/Died columns are off-screen, in all three
    portrait matches (`m1-…-result`).
  - QA-13: "You (you)" in the roster and the results (all matches).
  - QA-23: the results table is see-through; an island and birds show through the Cloud Steps table (`m4-…-result`).
  - QA-9: SKIP is unreadable on the Cloud Steps sky (`m4-…-resolve-T6`). QA-6: the opponent is off-screen while you
    aim on a phone (Skyline Grid plan T1).
  - QA-15: on Magma Works in portrait, the map fills only the bottom third in playback (`m3-…-resolve-T2`).
  - QA-59: "Burning ground next turn" wraps to two lines on a phone (`m3-…-plan-T5`).
  - QA-25 / QA-20: square smoke puffs cover the "You" nameplate and the BURN callout on Cloud Steps (`m4-…-resolve-T6`).
  - QA-8: the results say 6 turns on Skyline Grid (you died T5), 8 on Glacier Fortress and 12 on Magma Works.
- **Filed:** nothing new. Appended tonight's failing online-8p seed and roster to QA-58's log.
- **Test tools:** `test/qa-playthrough.mjs` gains set 19 (addition only).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30, and online-8p tonight). The fix waits on Ganesh's
  call on PR #16 (H-05). No CI gate is red on main, and there is no new crash or desync class.

## 2027-01-01b builder run (main 936a8be)
- **Gates on main:** determinism 6 (27 s), rules (0 s), spawns (0 s), online (50 s) all exit 0. Main is green.
- **Picked:** nothing. M0 is still the earliest open milestone, and its two `todo` tasks are both waiting. QA-1's fix
  sits on held PR #16 (H-05). M0-09 depends on M0-06, which is blocked on held PR #8 (H-04). D-7 is still "no", so M1
  work stays parked.
- **Checked:** PR #16 (head 5793bba) and PR #8 (head 331c25f) are still open with `hold`. No new comments or labels.
- **PRs opened:** this run log only. **Blocked:** no new blocks.
- **Needs Ganesh:** H-05 (merge PR #16, the P0 online desync fix), H-04 (approve PR #8's one-line test change), or set D-7 to "yes".

## 2027-01-01c builder run (main 7e949aa)
- **Gates on main:** determinism 6 (37 s), rules (1 s), spawns (0 s), online (49 s) all exit 0. Main is green.
- **Picked:** nothing. M0 is still the earliest open milestone, and its two `todo` tasks are both waiting. QA-1's fix
  sits on held PR #16 (H-05). M0-09 depends on M0-06, which is blocked on held PR #8 (H-04). D-7 is still "no", so M1
  work stays parked.
- **Checked:** PR #16 (head 5793bba) and PR #8 (head 331c25f) are still open with `hold`. No new comments or labels.
  HUMAN_QUEUE.md unchanged since 2026-12-19.
- **PRs opened:** this run log only. **Blocked:** no new blocks.
- **Needs Ganesh:** H-05 (merge PR #16, the P0 online desync fix), H-04 (approve PR #8's one-line test change), or set D-7 to "yes".

## 2027-01-02 builder run (main ae0cd68)
- **Gates on main:** determinism 6 (51 s), rules (1 s), spawns (0 s), online (49 s) all exit 0. Main is green.
- **Picked:** nothing. M0 is still the earliest open milestone, and its two `todo` tasks are both waiting. QA-1's fix
  sits on held PR #16 (H-05). M0-09 depends on M0-06, which is blocked on held PR #8 (H-04). D-7 is still "no", so M1
  work stays parked.
- **Checked:** PR #16 (head 5793bba) and PR #8 (head 331c25f) are still open with `hold`. No new comments or labels.
  HUMAN_QUEUE.md unchanged since 2026-12-20.
- **PRs opened:** this run log only. **Blocked:** no new blocks.
- **Needs Ganesh:** H-05 (merge PR #16, the P0 online desync fix), H-04 (approve PR #8's one-line test change), or set D-7 to "yes".

## 2027-01-02 (night) — nightly QA (qa)
- **Main:** 8b739ad (run log 2027-01-02, #336). Since the 01-01 nightly, only that nightly (#333) and run logs
  (#334–#336) landed. Nothing in `src/`, `server/` or `scripts/ci/` changed, and every seeded suite matches last night.
- **Suites** (2 cores, three queues side by side, so wall times run longer than last night).
  `CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, because `chromium-*/chrome-linux/chrome` still
  matches nothing (QA-52). There are no `perf`, `swarm` or `ai-usage` tests in `test/` yet.

| Suite | Result | Wall |
|---|---|---|
| determinism 12 | pass | 196 s |
| rules | pass | 1 s |
| spawns | pass | 0 s |
| stress 250 | pass (0 errors, 0 no-winner, 0 sudden death, avg 10.5 turns) | 2080 s |
| bughunt 5 | pass — NO ISSUES FOUND (50 eight-bot matches) | 406 s |
| features | pass (no specials, power-ups or events missing) | 976 s |
| headless 60 | pass (0 errors, 4 draws) | 268 s |
| balance 4 | pass (report) | 508 s |
| balance-gate 2 | pass | 256 s |
| online | pass | 49 s |
| online-browser | pass | 173 s |
| online-maps | pass | 4 s |
| online-settings-layout | pass | 9 s |
| browser (static :8123) | pass | 84 s |
| mapid | pass | 1 s |
| online-8p (not in CI) | pass tonight: Nimbus, room seed 1294976728, 4 clients + 4 AI, 22 turns, all digests equal. Still flaky by QA-58 | 70 s |
| net-parity (not in CI) | **FAIL**, 14/30 desync, unchanged (QA-1). First: emberpit seed 31001 after turn 2 | 51 s |
| center-msg-contrast (not in CI) | **FAIL**, already filed (QA-60) | 137 s |
| announce-wrap / status-credit (not in CI) | **FAIL**, already filed (QA-59, QA-57) | 6 / 153 s |
| backdrop-seam / floor-edge (not in CI) | **FAIL**, already filed (QA-55, QA-54) | 37 / 0 s |
| lobby-maplist / callout-fit / label-tag-overlap / nameplate-edge / callout-nameplate / label-stack (not in CI) | **FAIL**, already filed (QA-12, 19, 21, 22, 26, 29) | 2–4 s each |
| screen-overflow / fx-occlusion (not in CI) | **FAIL**, already filed (QA-30, QA-20) | 6 / 2 s |
| help-text / buff-duration / overheal-decay / sd-mines / gale-powerup / repair-overheal / magmaw-lava / powerup-desc / static-field-linger (not in CI) | **FAIL**, already filed (QA-35…45) | 0 s each |
| turn-count / aim-readout-overlap / plan-bar-fit / playback-framing / preview-fidelity (not in CI) | **FAIL**, already filed (QA-8, 31, 32, 34, 46) | 3–48 s |
| roster-dead-row (not in CI) | **FAIL**, already filed (QA-51) | 0 s |
| dead-killer-credit (not in CI) | **FAIL**, already filed (QA-47; 15 KOs missing) | 202 s |
| wrap-bounds (not in CI) | **FAIL**, already filed (QA-50; 2 living bots outside [0, width]) | 426 s |
| terrain-embed / rotate-midmatch / quit-requeue / playback-speed / pause-freeze / overkill-stats / hp-bounds / rematch-record (not in CI) | pass | 25–178 s |
| ai-selfkill / team-win-credit / ringout-credit / teams-wipe / status-tick-win (not in CI, report mode) | exit 0. They report QA-3 (58/280 = 20.7%), QA-28 (18 of 23 team wins leave out 34 teammates), QA-27, QA-49 and QA-56 as before | 132–367 s |

- **1v1 balance** (`node test/balance.mjs 4`, 224 duels, avg 7.5 turns), unchanged:

| Bot | Win rate | Avg dmg/game |
|---|---|---|
| bulwark | 59% | 96 |
| magmaw | 43% | 68 |
| volt | 55% | 115 |
| warden | 61% | 96 |
| skyla | 14% | 53 |
| phantom | 16% | 36 |
| ricochet | 54% | 90 |
| gravitas | 50% | 68 |

  Skyla (14%) and Phantom (16%) are still far below the band. In headless 60 FFA, Skyla won 0 of 35 and Phantom 6 of 39.
- **UI playthroughs** (new set 20, `QA_SET=20 node test/qa-playthrough.mjs`, 302 s). Seven JPEGs and `report.json` are
  in `docs/alpha/qa/2027-01-02/`. Matches:
  - Phantom v Volt on Neon Alley, 390x844: DEFEAT, you died T11. Nova (Volt) won at 110 HP, credited with 105 of
    the 125 you took (QA-3 / QA-57).
  - Warden v Ricochet + Gravitas on Nimbus Reach, 1280x720: DEFEAT, you died T20. Nova (Ricochet) won at 80 HP with 2 KOs.
  - Skyla in a 4-bot Teams game on Frozen Keel, 390x844: Orange team won. Only Kilo's row is highlighted, and
    teammate Nova (Warden, died T4) is not (QA-28).
  - Magmaw v Volt on Temple Crossing, 1280x720: VICTORY on T6 at 20 HP with 0 damage dealt. Nova (Volt) died T5 with
    0 damage taken (self ring-out, QA-3).
  - Gravitas v Bulwark + Skyla on Ember Pit, 390x844: VICTORY on T12 at 5 HP.

  All five reached the results screen. There were no page errors and no non-finite or off-map bots. **No new bugs**
  in the screenshots. Everything seen was already filed:
  - QA-5 and QA-4: the turn label wraps on every turn, and the results Player/Died columns are off-screen, in all three
    portrait matches (`m1-…-result`, `m3-…-result`).
  - QA-13: "You (you)" in the roster and the results (all matches).
  - QA-23: the results table is see-through; cloud platforms and birds show through the Nimbus table (`m2-…-result`).
  - QA-9: SKIP is unreadable on the Nimbus sky (`m2-…-resolve-T6`). QA-25: square smoke puffs in the same frame.
  - QA-6: the opponent is off-screen while you aim on a phone (Neon Alley plan T1).
  - QA-48: the aim widget icon covers your own HP bar (`m4-…-plan-T5`, `m5-…-plan-T5`). QA-21: "READY!" sits on
    Nova's name tag in both.
  - QA-59: "Burning ground next turn" wraps to two lines on a phone (`m5-…-plan-T5`).
  - QA-8: the results say 21 turns on Nimbus (you died T20), 12 on Neon Alley (died T11) and 6 on Temple Crossing.
- **Filed:** nothing new. Appended tonight's passing online-8p seed to QA-58's log.
- **Test tools:** `test/qa-playthrough.mjs` gains set 20 (addition only).
- **P0 still open on main:** QA-1 online desync (net-parity 14/30). The fix waits on Ganesh's call on PR #16 (H-05).
  No CI gate is red on main, and there is no new crash or desync class.

## 2027-01-02b builder run (main 9e42603)
- **Gates on main:** determinism 6 (39 s), rules (0 s), spawns (0 s), online (50 s) all exit 0. Main is green.
- **Picked:** nothing. M0 is still the earliest open milestone, and its two `todo` tasks are both waiting. QA-1's fix
  sits on held PR #16 (H-05). M0-09 depends on M0-06, which is blocked on held PR #8 (H-04). D-7 is still "no", so M1
  work stays parked.
- **Checked:** PR #16 (head 5793bba, GitHub reports mergeable/clean) and PR #8 (head 331c25f) are still open with
  `hold`. No new comments or labels. HUMAN_QUEUE.md unchanged.
- **PRs opened:** this run log only. **Blocked:** no new blocks.
- **Needs Ganesh:** H-05 (merge PR #16, the P0 online desync fix), H-04 (approve PR #8's one-line test change), or set D-7 to "yes".

## 2027-01-02c builder run (main af14567)
- **Gates on main:** determinism 6 (37 s), rules (0 s), spawns (0 s), online (50 s) all exit 0. Main is green.
- **Picked:** nothing. M0 is still the earliest open milestone, and both of its `todo` tasks are waiting. QA-1's fix
  sits on held PR #16 (H-05). M0-09 depends on M0-06, which is blocked on held PR #8 (H-04). D-7 is still "no", so M1
  work stays parked.
- **Checked:** PR #16 (head 5793bba) and PR #8 (head 331c25f) are still open with `hold`. No new comments or labels.
  HUMAN_QUEUE.md unchanged.
- **PRs opened:** this run log only. **Blocked:** no new blocks.
- **Needs Ganesh:** H-05 (merge PR #16, the P0 online desync fix), H-04 (approve PR #8's one-line test change), or set D-7 to "yes".

## 2027-01-03 builder run (main 446e500)
- **Gates on main:** determinism 6 (39 s), rules (1 s), spawns (0 s), online (49 s) all exit 0. Main is green.
- **Picked:** nothing. M0 is still the earliest open milestone, and both of its `todo` tasks are waiting. QA-1's fix
  sits on held PR #16 (H-05). M0-09 depends on M0-06, which is blocked on held PR #8 (H-04). D-7 is still "no", so M1
  work stays parked.
- **Checked:** PR #16 (head 5793bba) and PR #8 (head 331c25f) are still open with `hold`. No new comments or labels.
  HUMAN_QUEUE.md unchanged.
- **PRs opened:** this run log only. **Blocked:** no new blocks.
- **Needs Ganesh:** H-05 (merge PR #16, the P0 online desync fix), H-04 (approve PR #8's one-line test change), or set D-7 to "yes".
