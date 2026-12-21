---
id: QA-56
milestone: M1
role: gameplay
status: todo
depends: []
severity: P1
---
# QA-56: The last bot standing can lose (or nobody wins) when a pre-turn Poison/Burn tick kills it

Found by the 2026-12-22 nightly QA run (`QA_SET=9 node test/qa-playthrough.mjs`, match 5: Volt in a 5-bot FFA on
Magma Works at 390x844). The results said **SHARED WIN — Juno**. Juno (Warden) died on T7, but Kilo (Gravitas) died on
T8 and is not credited (`docs/alpha/qa/2026-12-22/m5-magmaworks-390x844-result.jpg`).

## Cause
`Match.checkWin` (`src/core/match.js`) only runs in `beginAnnounce`, *after* `world.startTurn()`. `startTurn`
increments `world.turn` and then applies the pre-turn Poison/Burn ticks (`src/core/sim.js`, "1. Pre-turn status
effects"). A bot killed by that tick gets `diedTurn = world.turn`. But the `standing === 0` branch credits only bots
with `diedTurn === world.turn - 1`, i.e. bots that died in the previous resolve.

So:
1. If one bot survives the resolve alone, the match should end with that bot as the winner. Instead nothing ends the
   match until the next `startTurn`, where the tick kills it. It then loses, and the bots that died the turn before
   "share" the win.
2. If the last bots all die from the tick (or from a tick death and its chain, e.g. a Self-destruct), the shared win
   has `ids: []`. Nobody wins, and every human's record counts a loss.

## Repro (headless, deterministic)
`node test/status-tick-win.mjs` (new, report mode; `STRICT=1` exits 1). The traces below came from hooking `World.kill`:
- **Seed 77036**, 3p FFA Cloud Steps (skyla, magmaw, ricochet), `aiDifficulty: 'normal'`, `powerups: 'normal'`:
  Ricochet falls on T10 and Magmaw is the only bot left. At the start of T11, Poison kills Magmaw. Result:
  `{type:'draw', shared:true, ids:[2]}`, so the win goes to Ricochet, who died first.
- **Seed 77027**, 4p FFA Nimbus (magmaw, ricochet, warden, bulwark): Magmaw and Ricochet are alive after T10. At the
  start of T11, Poison kills Magmaw and its Self-destruct kills Ricochet. Result: `{type:'draw', shared:true, ids:[]}`.

Players are built as in the test: `botId: BOT_IDS[(i*3 + k*5) % 8]`, `map: MAP_IDS[i % 15]`, n = `[2,3,4,5,6][i % 5]`,
seed `77000 + i`.

## Expected / actual
- Expected: a bot that is the only one alive at the end of a resolve wins (`type: 'player'`). If every remaining bot
  dies in the same window, the shared win goes to the bots that died in that window, whether they died in the resolve
  or in the following status tick. A shared win always names at least one bot.
- Actual: the lone survivor can be killed by the tick and lose to an already-dead bot, and a shared win can name no one.

## Fix direction (gameplay)
Check for a winner at the end of each resolve, before the next `startTurn` (e.g. in `beginCleanup`, or at the top of
`beginAnnounce` before `startTurn`). Also make the wipe set use the deaths since the last check rather than
`diedTurn === turn - 1`. This changes `src/core`. Server and client run the same `Match` code, so they stay in lockstep,
but the determinism gate and the net-parity check must be re-run. QA-49 (teams wipe) touches the same branch, and the
two should be fixed together.

## Acceptance
- `STRICT=1 node test/status-tick-win.mjs 2` exits 0.
- `node test/determinism.mjs 6`, `node test/rules.mjs`, `node test/teams-wipe.mjs` and the CI gates pass.

Related: QA-24 (SHARED WIN headline shown to losers), QA-49 (teams wipe shared across teams), QA-8 (turn count).

## Log
- 2026-12-22 (QA nightly): filed. Seen in the UI on Magma Works (QA set 9, match 5) and reproduced headlessly on seeds
  77027 and 77036.
