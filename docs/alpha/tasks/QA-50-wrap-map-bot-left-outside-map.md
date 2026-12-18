---
id: QA-50
milestone: M1
role: gameplay
status: todo
depends: []
severity: P2
---
# QA-50: On wrap maps, bot-bot separation can leave a living bot at x < 0 after the edge wrap

Found by the 2026-12-01 nightly QA run (`QA_SET=1 node test/qa-playthrough.mjs`, match 4: Warden in a 6p Teams game
on Temple Crossing at 1280x720). The playthrough's per-turn invariant reported
`T3: bot Nova alive outside map x=-0.24898398288745652` at the start of a plan phase. Temple Crossing has
`teleporters: true` (screen-edge wrap).

Headless repro (deterministic): Temple Crossing, 6 bots
`['warden','volt','magmaw','skyla','phantom','gravitas']`, `team: i % 2`, `{ mode: 'teams', aiDifficulty: 'normal',
powerups: 'normal', turnCap: 20 }`, **seed 787** → Magmaw ends turn 2 (and starts turn 3) at **x = -0.323**.
`node test/wrap-bounds.mjs 10` (new, additions only, ~3.5 min) exits 1 today with exactly that violation; 50 other
wrap-map Teams games were clean, so it is rare (~1 in 100 games) but the UI run hit it on the first try tonight.

Trace (QA instrumented `World.step` / `separateBots` from the test side): Magmaw walks left off the edge,
`step` wraps x 0.003 → 45.989 (sim.js:869), next frame wraps back to ~0.002, then `separateBots()` (called later in the
same `step`) pushes it to -0.323 — the bot-bot push and its `resolveBotTerrain` pass run **after** the wrap/clamp and
nothing re-wraps x. The bot then rests outside `[0, width]` until it next moves.

Expected: after every `step`, a living bot on a wrap map has `0 <= x <= map.width` (on non-wrap maps the same holds via
the extent clamp). Simplest fix: apply the wrap (or clamp, on non-wrap maps) after `separateBots()` too, e.g. factor the
line at sim.js:869–870 into a helper and call it at the end of `separateBots`.
Actual: a living bot can sit at x < 0 at a turn boundary; the renderer draws it half past the left seam, and aim/AI
geometry measured from x is off by the wrap.

Note: separation also does not see bots across the seam (a bot at x≈0.1 and one at x≈45.9 overlap visually on screen
but never push) — worth checking in the same fix, not required by this task.

Touches `src/core/sim.js` (sim): determinism 6 must pass; net-parity results should not change for the worse.

## Acceptance

- [ ] `node test/wrap-bounds.mjs 10` exits 0 (includes the seed-787 Temple Crossing repro).
- [ ] `node test/determinism.mjs 6` and every CI gate green.

## Log
- 2026-12-01 (qa): filed from the nightly run; headless repro added as `test/wrap-bounds.mjs`.
- 2026-12-14 (qa): seen again on the **right** edge. Nightly set-1 playthrough, match 4 (Warden in a 6p Teams game on
  Temple Crossing, 1280x720, UI seed random): `T2: bot You alive outside map x=46.543` (width 46), Warden sitting on
  the right ledge by the seam (`docs/alpha/qa/2026-12-14/m4-templecrossing-1280x720-resolve-T2.jpg`). A 150-seed
  headless scan of the same six bots on Temple Crossing found no x > width case, so there is no seeded right-edge
  repro yet; the fix should still bound both sides (`wrap-bounds.mjs` already checks `x <= width`).
