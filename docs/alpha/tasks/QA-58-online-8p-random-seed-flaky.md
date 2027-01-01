---
id: QA-58
milestone: M1
role: qa
status: todo
depends: []
severity: P3
---
# QA-58: online-8p passes or fails by luck: the server picks a random seed and random AI bots

Found by the 2026-12-28 nightly QA run.

`test/online-8p.mjs` is the nightly 8-bot online check: 4 ws clients and 4 server AI on Nimbus. The server
picks the room seed with `randomInt` (`server/hub.js` line 345), and `lobby.addAi` picks the AI bots at random.
So each run plays a different match. The test passed in the 12-27 nightly and failed in tonight's suite run.
Before this run it printed neither the seed nor the roster, so the failure could not be replayed.

Tonight's failure is the known P0 QA-1 desync. All 4 clients diverge from the server on turn 4; on turn 3, bot 7
has 118 HP on the clients and 130 on the server. Nine more runs gave 1 more failure (2 of 10 in all). The last 5 ran with
the seed and roster line added tonight. None of them had an AI Phantom, and all 5 passed. That fits QA-1:
the desync needs an AI Phantom.

So the only nightly check that runs the real server with AI seats catches QA-1 about 1 time in 5. After QA-1 is
fixed, it would catch a new desync of the same kind just as rarely.

## Repro

```bash
for i in 1 2 3 4 5 6; do node test/online-8p.mjs 2>&1 | grep -E '^room seed|failed$'; done
# about 1 run in 5 ends "4 failed" with "FAIL Qa1 stays digest-identical to the server turn N"
```

There is no fixed seed: the server draws it. Tonight's failing run was before the seed line was added.

Expected: a nightly check gives the same answer on the same code, and a red run can be replayed.
Actual: the result depends on which AI bots the server happens to pick.

## Fix (additions only, as the test file is protected)

- Let the test pin the match. For example, add a test-only `seed` setting the hub accepts when
  `NODE_ENV=test`, and seat the 4 AI with fixed bots (include Phantom) via `lobby.seat` after `lobby.addAi`.
- Or loop several fixed seeds the way `test/net-parity.mjs` does.

## Acceptance

- `node test/online-8p.mjs` gives the same pass/fail on 5 runs in a row on the same commit.
- While QA-1 is open it fails on every run (an AI Phantom is always seated). Once QA-1 is fixed, it passes on every run.

## Log
- 2026-12-28 (qa): filed. Added a `room seed … bots …` line to `test/online-8p.mjs` (addition only).
- 2026-12-31 (qa): failed tonight, and this time the seed line caught it: `room seed 716936682 bots
  volt,magmaw,ricochet,gravitas,bulwark(AI),phantom(AI),magmaw(AI),gravitas(AI)` on Nimbus. All four clients
  left the server's digest at turn 4, then ended on the same digest as each other. An AI Phantom was seated, which fits
  QA-1. Last night's run (no AI Phantom) passed.
- 2027-01-01 (qa): failed again: `room seed 238944468 bots volt,magmaw,ricochet,gravitas,skyla(AI),phantom(AI),volt(AI),bulwark(AI)`
  on Nimbus, 14 turns, 43 s. All four clients left the server digest at turn 4 (bot 7's HP: client 110, server 140),
  then ended on the same digest as each other. An AI Phantom was seated again, which fits QA-1.
- 2027-01-02 (qa): passed: `room seed 1294976728 bots volt,magmaw,ricochet,gravitas,ricochet(AI),bulwark(AI),skyla(AI),skyla(AI)`
  on Nimbus, 22 turns, 70 s, all digests equal. No AI Phantom was seated, which again fits QA-1.
