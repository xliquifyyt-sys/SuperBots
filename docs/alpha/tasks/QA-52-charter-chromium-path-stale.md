---
id: QA-52
milestone: M1
role: qa
status: todo
depends: []
severity: P3
---
# QA-52: The gate commands in CLAUDE.md name a Chromium path that does not exist in the cloud image

Found by the 2026-12-17 nightly QA run (first noticed in the 2026-12-16 nightly, not filed then).

`CLAUDE.md` → **Gates** gives `CHROMIUM_PATH=/opt/pw-browsers/chromium-1194/chrome-linux/chrome` and says "In cloud
sessions Chromium is at `/opt/pw-browsers/chromium-*/chrome-linux/chrome`". The current cloud image has only
`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` (version 1243, folder `chrome-linux64`). Neither the literal
path nor the glob matches anything, so an agent that pastes the gate block runs every browser gate against a
missing binary.

The gates fail loudly rather than passing silently (good), so this is not a gate hole, but it costs each run a red
first pass and a re-run, and a builder that does not look closely could set a task `blocked` on a phantom failure.
CI is unaffected: `.github/workflows/ci.yml` line 76 asks `playwright-core` for the executable path.

Repro (exit 1 with a launch error, no test output):

```bash
ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome          # → .../chromium-1243/chrome-linux64/chrome only
CHROMIUM_PATH=/opt/pw-browsers/chromium-1194/chrome-linux/chrome node test/online-settings-layout.mjs; echo $?   # 1
CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome node test/online-settings-layout.mjs; echo $? # 0
```

Seed-independent.

Expected: the documented gate commands launch a browser in the cloud image without editing.
Actual: the documented path and glob match nothing.

Fix options (CLAUDE.md is protected and may only gain lines, so no deletion without `human-approved`):
- add a line under **Gates**: "If that path is missing, use
  `CHROMIUM_PATH=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome | head -1)`", or
- have the browser tests fall back to `playwright-core`'s `chromium.executablePath()` (as CI does) when
  `CHROMIUM_PATH` is unset or does not exist — the test files are protected too, so this would be an added fallback
  line, not a removed check.

## Acceptance

- [ ] Following the CLAUDE.md gate block verbatim in a fresh cloud session launches Chromium for
      `test/online-browser.mjs`, `test/online-maps.mjs`, `test/online-settings-layout.mjs` and `test/browser.mjs`.
- [ ] No line is deleted from a protected file.

## Log

- 2026-12-17 (qa): filed from the nightly run.
