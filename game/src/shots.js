// The screenshot scenes behind ?shot=title|market|garden|ending. Each one sets
// the real world state directly — the same flags, inventory and dialogue a
// player reaches by playing — then the renderer paints it, so every frame is
// what the game really looks like at that moment, with the same seed always
// giving the same frame. The same file also holds the scripted self-test
// (?selftest=1): it plays the whole game through the real click handlers and
// reports whether every puzzle step works.

import { STEP } from './config.js';
import { DIALOGUE, HOTSPOTS, ITEM_KEY, ITEM_LETTER, ITEM_PUPPET, SCENE_GARDEN } from './story.js';
import { SCREEN_ENDING, SCREEN_TITLE } from './world.js';

/** Advance the world `seconds` of fixed steps, as the game loop would. */
function advance(world, seconds) {
  const n = Math.round(seconds / STEP);
  for (let i = 0; i < n; i += 1) world.step(STEP);
}

function centre(hotspot) {
  return { x: hotspot.x + hotspot.w / 2, y: hotspot.y + hotspot.h / 2 };
}

/** Click a hotspot by id and wait for Laras to walk there and act. */
function clickHotspot(world, id) {
  const hotspot = HOTSPOTS[world.state.scene].find((h) => h.id === id);
  if (!hotspot) return false;
  const p = centre(hotspot);
  world.clickAt(p.x, p.y);
  advance(world, 6);
  return true;
}

/** Click through every open dialogue line. */
function clearDialogue(world) {
  let guard = 0;
  while (world.state.dialogue && guard < 10) {
    world.clickAt(640, 560);
    guard += 1;
  }
}

/**
 * Stage `name` on `world` and return nothing: the renderer's draw() reads the
 * state. Unknown names stage the title screen.
 */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  if (name === 'market') {
    world.startGame();
    state.inventory = [ITEM_LETTER, ITEM_KEY];
    state.flags.dalangHelped = false;
    world.say(DIALOGUE.dalangFirst);
    world.player.x = 1230;
    world.player.targetX = 1230;
    world.player.facing = -1;
    state.elapsed = 48;
    state.clicks = 7;
    return;
  }
  if (name === 'garden') {
    world.startGame();
    state.scene = SCENE_GARDEN;
    state.inventory = [ITEM_LETTER, ITEM_PUPPET];
    state.flags.dalangHelped = true;
    state.lanternsLit = ['red'];
    world.say(DIALOGUE.lanternRight.red);
    world.player.x = 1230;
    world.player.targetX = 1230;
    world.player.facing = -1;
    state.elapsed = 132;
    state.clicks = 19;
    return;
  }
  if (name === 'ending') {
    world.startGame();
    state.scene = SCENE_GARDEN;
    state.inventory = [ITEM_LETTER, ITEM_PUPPET];
    state.flags.dalangHelped = true;
    state.lanternsLit = ['red', 'gold', 'green'];
    state.gateOpen = true;
    state.delivered = true;
    state.screen = SCREEN_ENDING;
    world.player.x = 1180;
    world.player.targetX = 1180;
    state.elapsed = 187;
    state.clicks = 42;
    return;
  }
  state.screen = SCREEN_TITLE;
}

/**
 * Play the whole game through the real handlers and return a report:
 * each check's name and whether it passed, plus the final screen.
 * Run with ?selftest=1; the result is logged and put in document.title.
 */
export function runSelfTest(world) {
  const checks = [];
  const check = (name, ok) => checks.push({ name, ok: Boolean(ok) });

  world.startGame();
  check('starts in market', world.state.scene === 'market' && world.state.screen === 'play');
  check('starts with the letter', world.has(ITEM_LETTER.id));

  clickHotspot(world, 'dalang');
  check('dalang talks first', world.state.dialogue !== null);
  clearDialogue(world);
  check('dialogue closes', world.state.dialogue === null);

  clickHotspot(world, 'chest');
  clearDialogue(world);
  check('chest stays locked without key', !world.state.flags.chestOpen);

  clickHotspot(world, 'cart');
  clearDialogue(world);
  check('cart gives the brass key', world.has(ITEM_KEY.id));

  clickHotspot(world, 'chest');
  clearDialogue(world);
  check('key opens the chest', world.state.flags.chestOpen);
  check('chest gives the puppet', world.has(ITEM_PUPPET.id));

  clickHotspot(world, 'dalang');
  clearDialogue(world);
  check('dalang accepts the puppet', world.state.flags.dalangHelped);

  // Walk to the market's right edge: the garden opens after helping the dalang.
  world.clickAt(1240, 560);
  advance(world, 8);
  check('reaches the lantern garden', world.state.scene === SCENE_GARDEN);

  clickHotspot(world, 'lantern-gold');
  clearDialogue(world);
  check('wrong lantern order resets', world.state.lanternsLit.length === 0);

  clickHotspot(world, 'lantern-red');
  clearDialogue(world);
  check('red lights first', world.state.lanternsLit.join() === 'red');
  clickHotspot(world, 'lantern-gold');
  clearDialogue(world);
  check('gold lights second', world.state.lanternsLit.join() === 'red,gold');
  clickHotspot(world, 'lantern-green');
  clearDialogue(world);
  check('green lights last and opens the gate', world.state.gateOpen);

  clickHotspot(world, 'gate');
  clearDialogue(world);
  advance(world, 4);
  check('gate delivers the letter', world.state.screen === SCREEN_ENDING && world.state.delivered);

  const passed = checks.filter((c) => c.ok).length;
  return { checks, passed, total: checks.length, screen: world.state.screen };
}
