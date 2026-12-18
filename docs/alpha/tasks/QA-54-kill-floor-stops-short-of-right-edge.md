---
id: QA-54
milestone: M1
role: client-ui
status: todo
depends: []
severity: P2
---
# QA-54: On phones, the lava/water/neon floor stops short of the right edge and a slanted strip of background shows through

Found by the 2026-12-19 nightly QA run (`QA_SET=6 node test/qa-playthrough.mjs <out>`, matches 2 and 4).

At 390x844 the kill floor ends up to 6 px before the right side of the screen, at the waterline, and slants down to
the bottom corner. The painted background shows through the gap, as dark dashes on Frozen Keel and a bright orange
strip on Magma Works. It is there in every plan and playback frame.

- `docs/alpha/qa/2026-12-19/floor-edge-zoom.jpg` (4x crops of the bottom-right corner: Frozen Keel plan T5, Frozen Keel
  playback T6, Magma Works playback T2)
- `docs/alpha/qa/2026-12-19/m2-frozenkeel-390x844-plan-T5.jpg`, `docs/alpha/qa/2026-12-19/m4-magmaworks-390x844-resolve-T2.jpg`

Cause: `wave()` in `src/render/themes.js` (~line 346) samples the surface with `for (let x = 0; x <= w; x += 8)`, so the
last surface point is the largest multiple of 8 that is <= `w`. The path then goes straight to `(w, h)`. Any width that
is not a multiple of 8 leaves a wedge of `w % 8` px: 375 → 7, 390 → 6, 412 → 4, 430 → 6, 844 → 4, 1366 → 6. Widths 360,
1280 and 1920 are clean, so it does not show at the 1280x720 test size.

Expected: the floor fills the full screen width at every viewport size.
Actual: a triangular gap on the right edge on lava, ice, jungle and neo maps. Sky maps use a full-width rect and are fine.

Repro (no browser or seed needed, it is geometry): `node test/floor-edge.mjs` → 28 of 40 checks fail on main 6ec5f8b.

Suggested fix: sample one step past the edge (`x < w + 8`). Tried locally: all 40 checks pass. It was not kept, because
the QA run only files bugs.

## Acceptance
- `node test/floor-edge.mjs` passes (40/40), and is added to CI with the fix.
- Screenshot of Frozen Keel at 390x844 attached to the PR, with the water reaching the right edge.
- `node test/browser.mjs` passes.

## Log
- 2026-12-19 (qa): filed, with the failing test `test/floor-edge.mjs` (not in CI).
