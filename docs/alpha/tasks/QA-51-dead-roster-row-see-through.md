---
id: QA-51
milestone: M1
role: client-ui
status: todo
depends: []
severity: P3
---
# QA-51: Eliminated bots' roster rows fade to 36% backing, so busy map art shows through the struck-through name

Found by the 2026-12-12 nightly QA run (`QA_SET=2 node test/qa-playthrough.mjs <out>`, match 5: Volt in a 5p FFA on
Skyline Grid at 1280x720, plan screen of turn 5, after Juno and Kilo were eliminated on turns 2 and 1).

`style.css` line 56 fades a dead roster row with `.ros.dead { opacity: 0.4; ... }`. `opacity` applies to the whole
row, backing included, and the backing is `var(--panel)` = `rgba(13,17,26,0.9)`, so the dead row's panel ends up at
0.9 × 0.4 = **0.36** alpha. On Skyline Grid the background's orange string lights and a lit sign sit right behind the
Juno and Kilo rows; they show through the row and over the faded, struck-through names, which are the hardest text
in the roster to read to begin with:

- `docs/alpha/qa/2026-12-12/m5-skylinegrid-1280x720-plan-T5.jpg` (top right: lights dotted across "Juno",
  an orange sign square half over "Kilo"'s row)

Dark, flat maps hide it. Same family as QA-23 (results table see-through), but this is the in-match HUD.

Expected: a dead row reads as "out" through dimmed text, strike-through and an empty bar, while its backing stays
near-opaque (effective alpha ≥ 0.85) so nothing from the world shows through.
Actual: the whole row, backing included, is at 40% opacity (36% effective backing).

Repro: Play → Skyline Grid (or any busy theme), 4+ bots, play until one bot is eliminated; look at the roster.
Seed-independent (pure CSS).

## Acceptance
- `node test/roster-dead-row.mjs` passes (added by this QA run; fails on main today with 0.36).
- A dead row is still clearly distinguishable from a live one (e.g. dim the `.n`, `.bar`, `.hp` children instead of
  the row); screenshot of the Skyline Grid roster with two dead rows attached to the PR.
- `node test/browser.mjs` passes.

## Log
- 2026-12-12 (qa): filed; invariant `test/roster-dead-row.mjs` added.
