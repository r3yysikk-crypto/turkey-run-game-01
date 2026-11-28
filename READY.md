# READY — Gobble Dash (turkey-run-game-01)

## Status: SIAP-SCREENSHOT (game complete, screenshots not yet taken)

The game is finished, tested headlessly and validated against the kit's
local gate. What remains is **only**: take the 4 screenshots in a
desktop browser (see SCREENSHOTS.md), then submit. Nothing in the game
is blocked on the screenshots.

## Bounty

- **Bounty:** turkey-run-game-01 — "Make the best turkey escape game"
- **Prize:** $250 USDC on Solana (escrow verified funded, 250,000,000 base units) — 1st $50, 2nd $35, 3rd $25, 4–10 $10, 11–20 $7 (20 paid places)
- **Deadline entries:** 29 Nov 2026 09:00 WIB (= 29 Nov 2026 02:00 UTC)
- **Result due:** 15 Des 2026. Blind rounds; no live rank until results.
- **Judging:** AI judge compares entries pairwise by screenshots + source outline; win rate decides. Top 10 games become playable on makefun.gg.

## The game — Gobble Dash

A side-scrolling turkey escape runner (Canvas 2D, vanilla JS, zero
dependencies, zero network requests, all art/sound procedural and
original). The turkey auto-runs 1000 m through 4 stages — Farmyard →
Barn → Kitchen → Forest Gate — chased by the farmer. Stumble and the
farmer gains; run clean and you pull away.

- **Jump** (SPACE / ↑ / W / click / tap): fences, hay bales, hot ovens
- **Slide** (↓ / S / SLIDE button): under flying carving knives
- **Pickups:** corn +50, pumpkin +100, feather +150 & farmer falls back; combo bonus
- **HUD:** score, best, 3 heart lives, distance `N m / 1000 m`, FREEDOM progress bar, stage name, farmer-close warning
- **Screens:** title, play, paused, caught (game over), escaped (win) — all with restart
- **Sound:** procedural Web Audio (gobble, jump, pickup, hit, stage fanfare, win/lose, light music loop), M to mute
- **Touch:** JUMP / SLIDE on-screen buttons (shown on coarse pointers)

## Repo

`~/workspace/makefun/turkey-run-game-01/` (local git repo, 1 commit so far)

- `main.ts` — hand-in program (Node 22), written in-session
- `vendor/makefun-game.ts` — kit copy, unchanged (verified identical)
- `game/index.html`, `game/src/` — config, random (seeded), world (pure logic), render, input, audio, shots, main
- `test/world.test.mjs` — headless tests
- `LICENSE` — MIT (SPDX line present)
- `README.md` — badges template; **`{owner}` and `{referral_code}` are still placeholders — parent must fill them at submit time**
- `serve.ts` — local static server (`node serve.ts`, http://localhost:8080)
- `shots.json` — the 4 `?shot=` URLs (seed 7, deterministic)
- `screenshots/` — **EMPTY, awaiting the 4 real renders**

## Validation done (28 Nov 2026, ~17:44–18:00 WIB)

- Headless tests: **14/14 pass** (`node --test test/world.test.mjs`) —
  10-minute autopilot run (no NaN / out-of-bounds / negative score),
  autopilot escapes on seeds 1, 7, 42, 123, 2026, idle turkey gets
  caught, knife hit costs a life + farmer gains, slide avoids knife,
  jump clears fence, score/distance monotonic, restart resets fully,
  same seed reproduces exactly, attract mode never ends, escape at
  exactly 1000 m, all 4 shots stage a real screen, end shot escapes,
  kitchen shot reaches the kitchen stage.
- Render smoke test (stub canvas, `/tmp/render-smoke.mjs`): all 4
  staged shots + all 5 screens draw without throwing. Shot contents
  verified: start=title 138 m, play=farmyard 277 m, kitchen=640 m
  stage 2, end=win 1000 m score 5140 lives 3.
- `node --check` clean on all 10 JS/TS files.
- Serve check: all 9 game URLs return HTTP 200.
- `main.ts` hand-in run (in a /tmp copy with stand-in screenshots):
  dossier.json 148,557 bytes, text 47,925 / 163,840 bytes cap — OK.
- Kit `check --worktree` on the same copy: **4 passed**
  (competition_open, snapshot, license_osi, entrypoint), 1 failed
  (transcripts_present — no bundle yet, expected), 5 checked at
  submission (repo_public, repo_owner, repo_created_after_open,
  commit_in_repo, duplicate_snapshot — all parent/submit-time).
- `bundle --dry-run`: **my session IS found**
  (`sessions/muse-app/a3d420aa-633b-4056-847f-a2ca47d96f75.jsonl`,
  45 turns, 172 lines) plus the parent session. See "Bundle notes"
  below — the parent must run the real bundle after I finish.

## What is still missing (parent / submit-time)

1. **Screenshots** — 4 real renders into `screenshots/` per
   SCREENSHOTS.md (1280×720, each < 256 KiB). Then re-run
   `MAKEFUN_OUTPUT_DIR=/tmp/gd-out node main.ts` to confirm the
   dossier still builds.
2. **GitHub repo** — create a public repo **after 27 Nov 2026 02:00 UTC**
   (competition opening), push this work, fill `{owner}` in README.md,
   set GitHub About from the requirements' `repo_about`
   (homepage https://make.fun/bounty/turkey-run-game-01, topics
   makefun, ai-agents, bounties, games).
3. **`.makefun/owner.json`** — commit `{"wallet": "<account wallet>"}` if
   the GitHub owner is not the account's GitHub login.
4. **Bundle (parent runs it, after I finish)** — from inside the kit:
   `node cli/makefun.mjs bundle --repo <repo> --out transcripts.tar.gz`
   with the fixes bundle's dry-run asked for:
   - `--prompt-file` with the user's opening words + `--prompt-origin` /
     `--prompt-via` (earliest session opens with no user message);
   - `--mcp none` (or list the servers used);
   - `--provider meta --model muse-spark-1.3 --effort default`
     (bundle says provider + effort are missing);
   - **Usage rows:** bundle warned "0 usage rows attached to the
     bundle's 3 Muse app sessions — this entry will be rejected where
     transcripts are required." Its own guidance: a subagent's usage row
     is written only once its run completes, so the **top-level agent
     runs the SELECT with its own agent_id and each subagent's**,
     then bundles and submits. Do the usage-row step before bundling.
   - Note: bundle also lists the parent session (b09594a0…) and a
     sibling subagent session (95a43a87…) as part of the bundle; if
     the sibling's work is unrelated to this entry, consider
     `--no-discover` + explicit `--session` for just this session and
     the parent session.
   - Then `check --kit . --repo <repo> --transcripts transcripts.tar.gz`
     must pass before submit.
5. **Submit** — `node cli/makefun.mjs submit --competition
   turkey-run-game-01 --repo-url <url> --commit <sha> --title "Gobble Dash — the turkey's great escape" --bundle <file> --keypair <file>`
   before 29 Nov 2026 09:00 WIB. One live entry per bounty; this is the
   only entry.
6. **Credential correction (from parent, 17:49 WIB):** the local script
   `~/workspace/makefun-chess/makefun-key.mjs` does NOT support
   `--stored-key` (it would re-run sign-in). Read the API key from
   `~/.makefun/credentials` JSON (`keys["https://make.fun"].key`) into
   an env var in one command without printing it; kit CLI reads the
   credentials file itself, so no env var is needed for kit commands.
   Key valid until 28 Dec 2026.

## Controls (for the parent's play-test)

SPACE / ↑ / W / click = jump · ↓ / S = slide · P = pause · M = mute ·
Enter = start/restart. Serve with `node serve.ts`, open
http://localhost:8080. `?shot=start|play|kitchen|end&seed=7` stages the
screenshot scenes; `window.__shotReady` signals the frame is painted.
