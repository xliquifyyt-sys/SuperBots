---
id: QA-55
milestone: M1
role: client-ui
status: todo
depends: []
severity: P2
---
# QA-55: A hard vertical seam shows in the painted background when the camera moves off-centre

Found by the 2026-12-20 nightly QA run (`QA_SET=7 node test/qa-playthrough.mjs <out>`, match 2: Warden v Magmaw+Volt
on Cloud Steps at 1280x720, playback of turn 5).

`docs/alpha/qa/2026-12-20/m2-cloudsteps-1280x720-plan-T5.jpg`: at x≈156 the sky, the clouds and the sun glow are cut
by a straight vertical line from the top of the screen to the bottom. Left of it is the right-hand edge of a second
copy of the painting.

Cause: `drawBackground()` in `src/render/backgrounds.js` repeats the image sideways ("so a wide map never runs past its
edge"), but the art is not made to tile. The left and right edge columns of all ten `art/maps/bg/*.jpg` differ by 18 to 54 levels per
channel on average, against less than 7 between two neighbouring columns. The image is cover-fitted, so the spare width
on each side is small: about 131 px at 1280x720 and 0 px at 844x390. A pan or zoom toward one side of the map uses it up.

Expected: the background is one continuous painting in every camera position.
Actual: a full-height seam, on every map. It is worst on landscape phones and on the wide battle maps.

Repro (no browser; seeds are fixed in the test): `node test/backdrop-seam.mjs` fails on main 3a83a3a with 1609 of 18875
sampled playback frames. Share of frames with a seam:

| Map | 844x390 | 1280x720 | 1920x1080 |
|---|---|---|---|
| nimbus | 57% | 13% | 13% |
| magmaworks | 46% | 25% | 25% |
| templecrossing | 46% | 4% | 4% |
| skylinegrid | 34% | 4% | 5% |
| glacierfort | 25% | 8% | 12% |
| frozenkeel | 14% | 0% | 1% |
| cloudsteps | 14% | 0% | 9% |
| canopyruins | 11% | 0% | 0% |
| emberpit | 9% | 0% | 0% |
| neonalley | 9% | 0% | 2% |

390x844 and 768x1024 had none, because the image is much wider than a portrait screen. The test frames the camera's
target (`frameAction`). It does not include the KO zoom punch or manual pan and zoom, which can add more: the Cloud
Steps screenshot at 1280x720 was taken during a KO, and the test finds 0% there.

Suggested fix: stop the slide at the edge of the painting instead of wrapping, `x = Math.min(0, Math.max(view.w - w, x))`.
Tried in a scratch copy: the test goes to 0 of 18875 frames. It was not kept, because the QA run only files bugs. With
it, landscape phones get no sideways parallax. Drawing the image a little larger than the screen would keep some.

## Acceptance
- `node test/backdrop-seam.mjs` exits 0, and is added to CI with the fix.
- Screenshots of a playback with the camera at the far left and far right of Nimbus Reach at 844x390 and 1280x720
  attached to the PR, with no seam.
- `node test/browser.mjs` passes.

## Log
- 2026-12-20 (qa): filed, with the failing test `test/backdrop-seam.mjs` (not in CI).
