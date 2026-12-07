# The Last Letter of Pasar Senja

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/korket-cengi/point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/korket-cengi/point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click adventure for the [make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000) bounty **“Make the best point and click game”**. It runs in a desktop browser from static files, with no network requests — just open `game/index.html`.

## The story

Laras, a young courier, must deliver a sealed letter to Ibu Senja before the night market closes. First she has to help Pak Dalang, the puppet master: find the brass key under the satay cart, open his locked wayang chest, and return his golden puppet. Then, in the lantern garden, she must wake three lanterns in the order dusk falls — red, gold, green — to open the pendopo gate.

## How to play

- **Click** anywhere to walk there. **Click a glowing hotspot** to look, talk, pick something up, or use it.
- **Click an inventory item** to hold it, then click a hotspot to use it there.
- **Click / Space** advances dialogue. **H** toggles hotspot names, **Tab** cycles hotspots, **Esc / P** pauses, **M** mutes, **← → / A D** walk.
- Two scenes (the night market and the lantern garden), a three-lantern puzzle with a carved clue, dialogue with Pak Dalang, and an ending with your delivery time.

## Layout

- `main.ts` — the hand-in program (Node 22): copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
- `game/index.html` — the page; `game/src/` — one file per job: `config.js` (tuning), `story.js` (scenes, hotspots, dialogue), `world.js` (rules and state), `render.js` (all the painting), `input.js` (keyboard and mouse), `audio.js` (synthesised blips), `shots.js` (screenshot scenes and the self-test), `main.js` (boot and loop).
- `screenshots/` — four real renders of the game's own code: title, market, garden, ending.
- `vendor/makefun-game.ts` — copied from the kit, unchanged.

## Screenshots

The four shots are staged by `game/src/shots.js` through `?shot=title|market|garden|ending&seed=1` — the same world state a player reaches by playing, painted by the same renderer.

## License

MIT — see [LICENSE](LICENSE).
