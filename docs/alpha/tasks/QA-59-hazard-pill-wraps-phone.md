---
id: QA-59
milestone: M1
role: client-ui
status: todo
depends: []
severity: P3
---
# QA-59: Hazard announcement pills wrap to two lines on phones although the screen has room

Found by the 2026-12-29 nightly QA run (`QA_SET=16 node test/qa-playthrough.mjs <out>`, match 1: Gravitas v Phantom
on Magma Works at 390x844, plan screen of turn 5).

Screenshot: `docs/alpha/qa/2026-12-29/m1-magmaworks-390x844-plan-T5.jpg`. The three stacked hazard pills read
"Geysers next turn", "Burning ground / next turn" (broken over two lines) and "Air strike next turn". The broken pill is
taller than the others, the stack looks ragged, and it reaches further down the playfield.

Cause: `#announce` (`style.css` line 43) is `position: absolute; top: 70px; left: 50%; transform: translateX(-50%)`.
An absolutely positioned box with `left: 50%` and no width shrinks to fit inside the space between `left` and the
right edge, i.e. half the viewport. On a 390px phone that is 195px, on a 360px phone 180px, so any pill longer than that
wraps. On desktop the box is 267px wide because the content is narrower than 640px, so desktop never shows it.

Measured by the new `test/announce-wrap.mjs` (fills `#announce` with the real texts from `src/core/sim.js`, map
labels and the turn-cap banner from `src/core/match.js`):
- 390x844: "Burning ground next turn", "Reactor pulse next turn" and "TURN CAP: SUDDEN DEATH" wrap.
- 360x640: six of the ten texts wrap (adds "Blizzard gust", "Updraft vent", "Rescue vent").
- 844x390 and 1280x720: all fit.

Expected: every hazard pill is one line on any viewport at least 360px wide, centered, and never wider than the screen.
Actual: pills wrap at half the viewport width on phones.

Repro: `python3 -m http.server 8123 & CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome node
test/announce-wrap.mjs` (exit 1 on main). Seeded playthrough: `QA_SET=16 ... node test/qa-playthrough.mjs /tmp/qa 1`.

A likely fix is `width: max-content; max-width: calc(100vw - 16px)` on `#announce` (or `left: 0; right: 0` with the
pills centered). That is a hint, not verified.

Related but distinct: QA-53 (the strip covers a bot's nameplate) and QA-5 (the turn label wraps on phones).

## Acceptance
- `node test/announce-wrap.mjs` exits 0 at 390x844, 360x640, 844x390 and 1280x720.
- `test/announce-wrap.mjs` is added to the CI workflow (additions only).
- Screenshot of the repro (Magma Works T5 at 390x844) attached to the PR with all three pills on one line.

## Log
- 2026-12-29: filed by nightly QA (qa).
