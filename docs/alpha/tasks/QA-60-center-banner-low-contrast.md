---
id: QA-60
milestone: M1
role: client-ui
status: todo
depends: []
severity: P3
---
# QA-60: The plain centre banner ("TURN n", "SUDDEN DEATH", "ELIMINATED · SPECTATING") vanishes on bright maps

Found by the 2026-12-30 nightly QA run (`QA_SET=17 node test/qa-playthrough.mjs`, match 2: Magmaw v Bulwark + Skyla
on Glacier Fortress at 390x844, you died T4).

`#center-msg` has two looks. The `.comic` one ("BATTLE START!", "VICTORY!", "DEFEAT") has a dark text stroke and a
drop-shadow filter. The plain one (`style.css` line 51) has only `color: var(--text)` (#eef2f8), a cyan
`0 0 24px` glow and a `0 3px 4px #000` shadow, with no stroke and no backing. `src/ui/game.js` uses the plain look for
"TURN n" (every turn after the first), "SUDDEN DEATH", "ELIMINATED · SPECTATING" and the "PICK A SPOT FIRST" / "DRAG TO AIM FIRST" hint (game.js:146). On the ice, sky and jungle maps
the text sits on near-white or light green pixels. In `m2-glacierfort-390x844-plan-T5.jpg`, "ELIMINATED" and
"SPECTATING" are pale grey outlines on the white ice backdrop.

Measured by the new `test/center-msg-contrast.mjs`. It lays the banner out on each map after the first plan phase,
then compares the text colour with the mean of the pixels behind its box (WCAG contrast, 3:1 is the floor for large text):

| Map | 390x844 | 1280x720 |
|---|---|---|
| Glacier Fortress | 1.00:1 | 1.27:1 |
| Frozen Keel | 1.01:1 | 1.42:1 |
| Cloud Steps | 1.06:1 | 1.20:1 |
| Nimbus Reach | 1.07:1 | 1.14:1 |
| Temple Crossing | 1.59:1 | 2.76:1 |
| Canopy Ruins | 1.61:1 | 2.26:1 |
| Ember Pit, Magma Works, Neon Alley, Skyline Grid | 8.2–15.8:1 (ok) | 9.5–11.5:1 (ok) |

Expected: the banner reads on every map, for example with the same dark stroke and shadow as `.comic`, or a dark
backing pill.
Actual: on 6 of 10 maps the banner text is about the same brightness as the backdrop.

Repro: `python3 -m http.server 8123 & CHROMIUM_PATH=... node test/center-msg-contrast.mjs`. This is pure layout, so no
seed is needed. Or play any match on Glacier Fortress at 390x844 and wait for "TURN 2".

Screenshot: `docs/alpha/qa/2026-12-30/m2-glacierfort-390x844-plan-T5.jpg`.

Related: QA-33 (the same banner wraps with an orphan dot), QA-9 and QA-14 (other low-contrast HUD text on bright maps).

## Acceptance

- [ ] `node test/center-msg-contrast.mjs` exits 0. The plain banner is ≥ 3:1 against its backdrop on all 10 maps at
      390x844 and 1280x720. If the fix adds a stroke or backing, extend the test to measure the stroke or backing
      colour instead of `color`. Do not lower `MIN`.
- [ ] Screenshots of "TURN 2" on Glacier Fortress (390x844) and Canopy Ruins (1280x720) in the Log.
- [ ] Browser smoke gate green.

## Log
- 2026-12-30 nightly QA: filed. `test/center-msg-contrast.mjs` added (fails on main, not in CI).
