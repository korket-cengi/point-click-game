// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The game moves between four screens: title, play,
// paused and ending. Save/continue lives in localStorage (SAVE_KEY); the
// fastest real finish lives under BEST_KEY — both are the player's own
// numbers, never staged.
//
// ?seed=N fixes the fireflies, stars and lantern flicker. ?shot=market|
// garden|pendopo|climax (with &seed=N) stages that scene instead of running
// the loop, paints it twice and sets window.__shotReady for a screenshot.

import { BEST_KEY, SAVE_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { createWorld, EVENT_PICKUP, EVENT_STEP, EVENT_TALK, EVENT_UNLOCK, EVENT_WIN, EVENT_WRONG, SCREEN_ENDING, SCREEN_PLAY } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { runSelfTest, stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || null;
  } catch {
    return null;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best time then lasts this visit only.
  }
}

function readSave() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeSave() {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(world.saveData()));
  } catch {
    // Storage can be off: the save then lasts this visit only.
  }
}

function clearSave() {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Nothing to clear.
  }
}

function playEvents(events) {
  if (events & EVENT_WIN) audio.win();
  else if (events & EVENT_UNLOCK) audio.unlock();
  else if (events & EVENT_PICKUP) audio.pickup();
  else if (events & EVENT_TALK) audio.talk();
  else if (events & EVENT_WRONG) audio.wrong();
  if (events & EVENT_STEP) audio.step();
}

function runShot(name) {
  stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, readBest(), false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const saved = readSave();
  const input = createInput(canvas, world, {
    toggleMute: () => audio.toggleMute(),
    click: () => { audio.click(); audio.startMusic(world.state.scene); },
    start: () => {
      audio.startMusic(world.state.scene);
      if (saved && world.loadData(saved)) return;
      world.startGame();
    },
  });
  let best = readBest();
  let hasSave = Boolean(saved);
  let accumulator = 0;
  let last = performance.now();
  let announcedEnding = false;
  let saveTick = 0;

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function stepWorld() {
    const events = world.step(STEP);
    playEvents(events);
    audio.setScene(world.state.scene);
    if (world.state.screen === SCREEN_PLAY) {
      saveTick += 1;
      if (saveTick >= 120) {
        saveTick = 0;
        writeSave();
      }
    }
    if (events & EVENT_WIN) {
      const seconds = Math.floor(world.state.elapsed);
      if (best === null || seconds < best) {
        best = seconds;
        saveBest(best);
      }
      clearSave();
      hasSave = false;
      if (!announcedEnding) {
        announcedEnding = true;
        announce('The letter is delivered. Thank you for playing.');
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    playEvents(input.takeEvents());
    while (accumulator >= STEP) {
      stepWorld();
      accumulator -= STEP;
      if (world.state.screen !== SCREEN_PLAY) accumulator = 0;
    }
    renderer.draw(world, best, hasSave);
  }

  announce('The Last Letter of Pasar Senja. Click or press Space to begin.');
  requestAnimationFrame(frame);
}

if (params.get('selftest')) {
  // A scripted playthrough through the real click handlers: the result is
  // logged and put in the page title, so a headless run can read it.
  const report = runSelfTest(world);
  const summary = `SELFTEST ${report.passed}/${report.total} screen=${report.screen}`;
  console.log(summary);
  for (const c of report.checks) console.log(`${c.ok ? 'PASS' : 'FAIL'} ${c.name}`);
  document.title = summary;
  renderer.draw(world, readBest(), false);
  window.__shotReady = true;
} else if (shot) runShot(shot);
else runGame();
