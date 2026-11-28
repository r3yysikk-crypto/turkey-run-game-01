# Screenshots — Gobble Dash (turkey-run-game-01)

The game stages each screenshot scene deterministically: open the URL,
wait for `window.__shotReady` to become `true` (the scene paints twice
first), then capture the viewport. The game was built without a live
browser on this machine, so the screenshots are taken by the parent
agent in a desktop browser — follow this file exactly.

## Setup

```sh
cd ~/workspace/makefun/turkey-run-game-01
node serve.ts --port 8080
# game is on http://localhost:8080
```

Browser window: **1280×720** (long side 1280, short side 720 — inside the
gate's limits: long side at most 1280, short side at least 480, each file
at most 256 KiB, PNG or JPEG).

## The 4 shots (in order — the first by name is the cover)

| File | URL | What it must show |
|---|---|---|
| `1-start.jpg` | http://localhost:8080/?shot=start&seed=7 | Title screen: "GOBBLE DASH", turkey + farmer, instructions, "Press SPACE or click to start" |
| `2-play.jpg` | http://localhost:8080/?shot=play&seed=7 | A run in play, farmyard stage: turkey mid-run, farmer chasing at left, fence/hay ahead, HUD (score, best, 3 hearts, `277 m / 1000 m`, FREEDOM progress bar, "— Farmyard —") |
| `3-kitchen.jpg` | http://localhost:8080/?shot=kitchen&seed=7 | A run in play, kitchen stage (~640 m): hot oven with fire, carving knife in the air, HUD, "— Kitchen —" |
| `4-escaped.jpg` | http://localhost:8080/?shot=end&seed=7 | End screen: "ESCAPED!" (green), "The turkey made it to the forest. Thanksgiving is cancelled!", `1000 m`, score, "Press SPACE or click to run again" |

Save them into `~/workspace/makefun/turkey-run-game-01/screenshots/`
with exactly those names. JPEG quality ~85 keeps each file well under
256 KiB at 1280×720.

## Sanity checks before saving

- Each shot must be a **real render of the game's own code** — never
  edited, composited or borrowed. If a shot shows a blank page, a
  console error, or the wrong screen, do not save it: check the URL
  (especially `?shot=` + `&seed=7`) and that `serve.ts` is running.
- The play shots must show the HUD and the farmer visible at the left
  edge. The title shot must show the title text, not just the farm.
- After saving, verify: `ls -la screenshots/` (4 files, each < 256 KiB)
  and re-run the hand-in once to rebuild the dossier:
  `rm -rf /tmp/gd-out && mkdir -p /tmp/gd-out && MAKEFUN_OUTPUT_DIR=/tmp/gd-out node main.ts`
  (it must exit 0 and write `/tmp/gd-out/dossier.json`).

## Bonus (optional, if time allows)

Play a real game once by hand (open http://localhost:8080 with no
query, press SPACE, jump/slide a bit) and confirm: the turkey jumps,
slides, the farmer gains after a hit, the pause screen works, and the
game-over screen appears. If anything looks broken in real play, tell
the builder agent — do not submit a broken game.
