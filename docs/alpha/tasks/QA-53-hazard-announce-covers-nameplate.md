---
id: QA-53
milestone: M1
role: client-ui
status: todo
depends: []
severity: P2
---
# QA-53: The "… next turn" hazard banner is pinned to the top of the screen and covers a bot's nameplate and READY! tag

Found by the 2026-12-18 nightly QA run (`QA_SET=2 node test/qa-playthrough.mjs <out>`, match 3: Gravitas v Skyla on
Cloud Steps at 1280x720, plan screen of turn 5).

The hazard warning strip (`#announce`, `style.css` line 43: `position: absolute; top: 70px; left: 50%`) sits at a
fixed spot on screen. `src/ui/game.js` `renderAnnouncements()` fills it from `match.announceInfo` (e.g. "Gust next
turn", `src/core/sim.js` ~line 306). The camera knows nothing about it, so when a bot stands high in the level and
near the horizontal center, the strip lands on that bot's head:

- `docs/alpha/qa/2026-12-18/m3-cloudsteps-1280x720-plan-T5.jpg`, zoomed in
  `docs/alpha/qa/2026-12-18/m3-cloudsteps-plan-T5-announce-zoom.jpg`: the "Gust next turn" pill hides the "N" of
  "Nova" and almost all of Nova's yellow "READY!" tag (Nova/Skyla is on the top platform at screen x≈715, y≈135).

Expected: no HUD strip covers a living bot's nameplate, HP bar or status tag. The camera keeps bots out of the strip's
area, or the strip moves or shrinks when a nameplate is underneath it.
Actual: the strip is drawn over the nameplate (DOM over canvas). The player can't see the opponent's name or READY
state, and the HP bar sits right under the pill.

Repro: `python3 -m http.server 8123 & QA_SET=2 CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
node test/qa-playthrough.mjs /tmp/qa 3`, then look at `m3-cloudsteps-1280x720-plan-T5.png`. Any map with gusts or
other announced hazards (Cloud Steps, Nimbus, Frozen Keel) shows it whenever a bot is on a high platform near
center. The same strip at 390x844 (`m4-nimbus-390x844-plan-T5.jpg`) was clear tonight only because the bots were low.

Related but distinct: QA-7 (the roster panel covers bots on desktop) and QA-26/29 (world-space labels overprint).
This one is the centered hazard strip.

## Acceptance
- New test (e.g. `test/announce-nameplate.mjs`): load a match where a hazard announcement is active and a bot
  stands under the top-center of the screen. Assert that no nameplate rect intersects any `#announce .ann`
  bounding rect, at 1280x720 and 390x844.
- Screenshot of Cloud Steps turn 5 (the repro above) attached to the PR, with Nova's name and READY! fully visible.
- `node test/browser.mjs` and `node test/online-browser.mjs` pass.

## Log
- 2026-12-18 (qa): filed from the set-2 playthrough screenshots.
