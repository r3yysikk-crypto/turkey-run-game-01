# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/r3yysikk-crypto/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/r3yysikk-crypto/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Dash** — a turkey escape game: Thanksgiving is coming, the farmer is hungry, and one brave turkey runs 1000 metres through the farmyard, the barn and the kitchen to reach the forest. Jump fences, hay bales and hot ovens, slide under the farmer's carving knives, grab corn and pumpkins, and don't let the farmer catch up.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network requests, no dependencies — plain static files under `game/`, Canvas 2D, procedural art and sound.

## How to play

- **SPACE / ↑ / W / click / tap** — jump (over fences, hay bales, ovens)
- **↓ / S / SLIDE button** — slide (under flying carving knives)
- **P** — pause, **M** — sound on/off, **Enter** — start / restart
- The turkey runs on its own. Every stumble costs a life and lets the farmer gain; run clean and you pull away. Reach 1000 m to escape. Lose 3 lives, or let the farmer close the gap, and you're caught.

## Layout

- `main.ts` — the hand-in program (Node 22): copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `game/` — the playable game: `index.html` plus ES modules under `game/src/` (world logic, renderer, input, procedural audio, screenshot staging). Game logic (`update`) is kept apart from rendering so it runs headlessly under Node.
- `test/world.test.mjs` — headless tests (`node --test test/world.test.mjs`): thousands of simulated frames, autopilot escape on several seeds, restart/reset, determinism.
- `screenshots/` — 4 real renders of the game (title, farmyard run, kitchen run, escaped), taken in a desktop browser at 1280×720. `shots.json` lists them with the `?shot=` URL that stages each scene deterministically.
- `vendor/makefun-game.ts` — the kit's dossier library, copied unchanged.

## Known limits

- Single-player, keyboard/mouse/touch only; no multiplayer or online leaderboard.
- Sound is synthesized with Web Audio and starts on the first user gesture; it stays silent until then.
- Screenshots are staged with `?shot=` + `?seed=` so they are reproducible; the game itself plays with a fresh random seed each visit.

---

<sub>Entered on [make.fun](https://make.fun/?ref={referral_code}&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
