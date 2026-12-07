# The Last Letter of Pasar Senja

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/korket-cengi/point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/korket-cengi/point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click adventure for the [make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000) bounty **“Make the best point and click game”**. It runs in a desktop browser from static files, with no network requests — just open `game/index.html`.

## The story

Laras, a young courier, must deliver a sealed letter to Ibu Senja before the night market closes. The pendopo gate is chained, the lantern garden is dark, Pak Dalang has lost his Arjuna puppet, and Mbok Sate's fire is out — Laras has to wake the market back up first. The letter, it turns out, was written by Ibu Senja herself, thirty years ago, for Pak Dalang — and it can only be read aloud once the Arjuna puppet stands on the kelir again.

## How to play

- **Click** anywhere to walk there; **double-click** to run. **Right-click** (or L) to look at things.
- **Click a glowing hotspot** to talk, pick something up, or use it. **Click an inventory item** to hold it, then click a hotspot to use it there; click one inventory item, then another, to try combining them.
- **Click / Space** advances dialogue; topic menus let you ask NPCs about the story. **Q** asks for a hint (three tiers, never automatic). **H** toggles hotspot names, **Tab** cycles hotspots, **Esc / P** pauses, **M** mutes.
- Three scenes (night market, lantern garden, Ibu Senja's pendopo), six chained puzzles, three NPCs who remember what you did, gamelan music, and a save/continue that resumes where you left off.

## Layout

- `main.ts` — the hand-in program (Node 22): copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
- `game/index.html` — the page; `game/src/` — one file per job: `config.js` (tuning), `story.js` (scenes, hotspots, dialogue, puzzles), `world.js` (rules and state), `render.js` (all the painting), `input.js` (keyboard and mouse), `audio.js` (gamelan loop and effects), `shots.js` (screenshot scenes and the self-test), `main.js` (boot and loop).
- `screenshots/` — four real renders of the game's own code, staged by `game/src/shots.js` through `?shot=market|garden|pendopo|climax&seed=1` at 1280×720: the market cover first, then the garden, the pendopo, and the climax.

## License

MIT — see [LICENSE](LICENSE).
