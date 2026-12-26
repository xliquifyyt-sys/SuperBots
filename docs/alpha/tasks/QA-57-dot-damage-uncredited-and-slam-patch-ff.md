---
id: QA-57
milestone: M1
role: gameplay
status: todo
depends: []
severity: P1
---
# QA-57: Burn, Poison and Molten Slam patch damage credit nobody, and the slam patch burns the slammer's teammates

Found by the 2026-12-27 nightly QA run (`QA_SET=14 node test/qa-playthrough.mjs`, match 1: Magmaw v Skyla on Skyline
Grid at 390x844). The results table said Magmaw won with **Dealt 0**, while Skyla **took 90** and had dealt only 36
(`docs/alpha/qa/2026-12-27/m1-skylinegrid-390x844-result.jpg`). Skyline Grid has air strikes (one was announced on
T5), so not all of the gap is Magmaw's. But reading `src/core/sim.js` while checking the match showed that some of
Magmaw's damage can never be credited. The headless test below confirms that.

## Cause
`applyDamage` credits `stats.dealt` (and `kill` credits the KO) only when `src.bot` is set. Three damage-over-time
sources leave it out:
- **Burn** (Magmaw's Ember Spit, `effect: { burn: 2 }`): the pre-turn tick in `startTurn` is
  `applyDamage(b, DMG.burn, { type: 'status', label: 'Burn' })`, so no bot is named.
- **Poison** (Toxin contact, `transferContact` → `addEffect(to, 'poison', 3)`): the tick is
  `applyDamage(b, DMG.poison, { type: 'status', label: 'Poison' })`, so no bot is named.
- **Molten Slam's burning patch** (`step`, slam landing): `patches.push({ ..., dmg: 15 })` stores no owner, and the
  scorch is `applyDamage(b, pch.dmg, { type: 'status', label: 'Burning ground' })`. Because there is no attacker, the
  `sameTeam && !friendlyFire` guard never runs, so **the patch scorches the slammer's own teammates in Teams mode with
  friendly fire off**.

Toxic Cloud already does this right: it passes `bot: fOwner` (spec 03: "credited to the owner except on the owner
itself"). Effects store only a turn count (`b.effects[k] = turns`), so the applier is lost when the effect is added.

## Repro (headless, deterministic)
`node test/status-credit.mjs` (new; exits 1 on failure). Current output on main:
```
FAIL Magmaw credited with the Burn tick (dealt +0, tick 8)
FAIL Burn KO credited to Magmaw (Volt alive=false, Magmaw kills 0→0)
FAIL Volt credited with the Poison tick (dealt +0, tick 10)
FAIL teammate not scorched by Magmaw's own patch with friendly fire off (took 15)
FAIL enemy scorch credited to Magmaw (enemy took 15, Magmaw dealt +0)
sweep: 20 games, 90 Burn/Poison damage credited to nobody, 1 KOs by Burn/Poison/Burning ground, 1 with no killer
```
The teams case uses seed 23 on Ember Pit (Magmaw + Bulwark v Warden, `mode: 'teams'`, `friendlyFire: false`). Magmaw
slams straight up from its pad, and Bulwark is placed on the patch.

## Expected / actual
- Expected: damage from a status or patch that a bot applied counts as that bot's `dealt`. A KO it causes is that bot's
  kill (spec 01: "The killer gets a kill credited"). With friendly fire off, a bot's patch does not hurt its
  teammates (spec 02 / settings `friendlyFire`). This matches Toxic Cloud.
- Actual: Magmaw and Toxin carriers get nothing for Burn, Poison or patch damage. The results table understates their
  damage (Magmaw shows 0 dealt in a match it won). A Burn or Poison KO counts as an unassisted death. The slam patch
  hits allies for 15.

## Fix direction (gameplay)
Record the applier with the effect (e.g. `b.effectSrc[k] = attacker.id`, set in `explode` / `transferContact`), and
give slam patches an `owner`. Then pass `bot: this.bots[owner]` in the tick and scorch calls. Map-hazard Burning
ground patches stay ownerless. Clear `effectSrc` when the effect expires or is removed (Repair). This changes
`src/core` but adds no randomness. Re-run determinism and net-parity, and check that balance-gate stays green, because
Magmaw's dealt numbers will rise.

## Acceptance
- `node test/status-credit.mjs 2` exits 0.
- `node test/determinism.mjs 6`, `node test/rules.mjs`, `node scripts/ci/balance-gate.mjs 2` and the other CI gates pass.

Related: QA-47 (dead killer gets no KO credit), QA-27 (ring-out no credit), QA-37 (Toxin ticks twice, not three times),
QA-56 (status-tick death and the win check).

## Log
- 2026-12-27 (QA nightly): filed. Seen in the UI as Magmaw "Dealt 0" on Skyline Grid (set 14, match 1) and reproduced
  headlessly with `test/status-credit.mjs`.
