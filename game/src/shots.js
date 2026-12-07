// The screenshot scenes behind ?shot=market|garden|pendopo|climax. Each one
// sets the real world state directly — the same flags, inventory and dialogue
// a player reaches by playing — then the renderer paints it, so every frame
// is what the game really looks like at that moment, with the same seed
// always giving the same frame. The same file also holds the scripted
// self-test (?selftest=1): it plays the whole game through the real click
// handlers and reports whether every puzzle step works.

import { STEP } from './config.js';
import {
  DIALOGUE, HOTSPOTS, ITEM_CHARCOAL, ITEM_EMBER, ITEM_FAN, ITEM_KEY, ITEM_LETTER,
  ITEM_OIL, ITEM_PUPPET, ITEM_SKEWER, ITEM_SONG, SCENE_GARDEN, SCENE_MARKET, SCENE_PENDOPO,
  WRONG_USE,
} from './story.js';
import { SCREEN_ENDING, inventorySlotRect, objectiveFor } from './world.js';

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

/** Click through every open dialogue line (never on a topic menu). */
function clearDialogue(world) {
  let guard = 0;
  while (world.state.dialogue && !world.state.dialogue.options && guard < 12) {
    world.clickAt(640, 560);
    guard += 1;
  }
}

/** Pick a topic row (index i) in an open topic menu. */
function pickTopic(world, i) {
  world.clickAt(600, 566 + i * 30);
  advance(world, 0.2);
}

/** Select inventory item `id` (click its slot). */
function selectItem(world, id) {
  const idx = world.state.inventory.findIndex((it) => it.id === id);
  if (idx < 0) return false;
  const r = inventorySlotRect(idx);
  world.clickAt(r.x + r.w / 2, r.y + r.h / 2);
  return world.state.selected === idx;
}

/** Use inventory item `id` on hotspot `hotspotId` (select, then click). */
function useItemOn(world, id, hotspotId) {
  if (!selectItem(world, id)) return false;
  return clickHotspot(world, hotspotId);
}

/**
 * Stage `name` on `world` and return nothing: the renderer's draw() reads
 * the state. Unknown names stage the market cover.
 */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  if (name === 'market') {
    // Cover: the richest market moment — Laras centre-front, Dalang on his
    // stage, Mbok at her cart, 3 labelled hotspots, a dialogue line, and
    // Surat + Kunci in the inventory strip.
    world.startGame();
    state.inventory = [ITEM_LETTER, ITEM_KEY];
    state.flags.dalangHelped = false;
    world.say(DIALOGUE.dalangFirst);
    world.player.x = 640;
    world.player.targetX = 640;
    world.player.facing = -1;
    state.hover = HOTSPOTS.market.find((h) => h.id === 'chest');
    state.hoverVerb = world.verbFor(state.hover, null);
    state.elapsed = 48;
    state.clicks = 7;
    return;
  }
  if (name === 'garden') {
    world.startGame();
    state.scene = SCENE_GARDEN;
    state.inventory = [ITEM_LETTER, ITEM_PUPPET, ITEM_OIL];
    state.flags.dalangHelped = true;
    state.flags.mbokHelped = true;
    state.lanternsOiled = ['red', 'gold', 'green'];
    state.lanternsLit = ['red'];
    world.say(DIALOGUE.lanternRight.red);
    world.player.x = 640;
    world.player.targetX = 640;
    world.player.facing = 1;
    state.elapsed = 320;
    state.clicks = 19;
    return;
  }
  if (name === 'pendopo') {
    world.startGame();
    state.scene = SCENE_PENDOPO;
    state.inventory = [ITEM_LETTER, ITEM_PUPPET, ITEM_SONG, ITEM_OIL];
    state.flags.dalangHelped = true;
    state.flags.mbokHelped = true;
    state.flags.chainOpen = true;
    state.flags.senjaTrusted = true;
    state.lanternsLit = ['red', 'gold', 'green'];
    state.lanternsOiled = ['red', 'gold', 'green'];
    state.gateOpen = true;
    world.say(DIALOGUE.senjaTrust);
    world.player.x = 380;
    world.player.targetX = 380;
    world.player.facing = 1;
    state.elapsed = 640;
    state.clicks = 31;
    return;
  }
  if (name === 'climax') {
    world.startGame();
    state.scene = SCENE_PENDOPO;
    state.inventory = [ITEM_LETTER, ITEM_PUPPET];
    state.flags.dalangHelped = true;
    state.flags.mbokHelped = true;
    state.flags.chainOpen = true;
    state.flags.senjaTrusted = true;
    state.flags.puppetOnKelir = true;
    state.flags.climax = true;
    state.lanternsLit = ['red', 'gold', 'green'];
    state.lanternsOiled = ['red', 'gold', 'green'];
    state.gateOpen = true;
    state.delivered = true;
    state.screen = SCREEN_ENDING;
    world.player.x = 380;
    world.player.targetX = 380;
    state.elapsed = 780;
    state.clicks = 38;
    return;
  }
  stageShot('market', world);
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
  check('HUD objective never names the lantern order',
    !objectiveFor({}).toLowerCase().includes('merah')
    && !objectiveFor({ chestOpen: true, mbokHelped: true }).toLowerCase().includes('merah'));
  check('at least 20 wrong-use responses', Object.keys(WRONG_USE).length >= 20);

  // P1: chest locked without the key; key under the cloth; key opens it.
  clickHotspot(world, 'chest');
  clearDialogue(world);
  check('P1 chest stays locked without key', !world.state.flags.chestOpen);
  clickHotspot(world, 'cloth');
  clearDialogue(world);
  check('P1 cloth gives the brass key', world.has(ITEM_KEY.id));
  check('P1 key opens the chest only when selected', selectItem(world, ITEM_KEY.id));
  clickHotspot(world, 'chest');
  clearDialogue(world);
  check('P1 chest opens with selected key', world.state.flags.chestOpen);
  check('P1 chest gives puppet + song paper', world.has(ITEM_PUPPET.id) && world.has(ITEM_SONG.id));

  // Dalang remembers: after help he never asks for the key again.
  clickHotspot(world, 'dalang');
  clearDialogue(world);
  check('P1 dalang helped after puppet returned', world.state.flags.dalangHelped);
  clickHotspot(world, 'dalang');
  check('dalang opens a topic menu', Boolean(world.state.dialogue && world.state.dialogue.options));
  pickTopic(world, 1); // lagu
  const laguText = world.state.dialogue ? world.state.dialogue.text : '';
  clearDialogue(world);
  check('dalang topic lagu answered', laguText.length > 10);
  clickHotspot(world, 'dalang');
  pickTopic(world, 0); // wayang, after help
  const afterText = world.state.dialogue ? world.state.dialogue.text : '';
  clearDialogue(world);
  check('dalang after help never asks for the key again', !afterText.toLowerCase().includes('kunci'));

  // P2: fan + charcoal combine in the inventory; ember lights the cart.
  clickHotspot(world, 'fan');
  clearDialogue(world);
  clickHotspot(world, 'charcoal');
  clearDialogue(world);
  check('P2 fan and charcoal picked up', world.has(ITEM_FAN.id) && world.has(ITEM_CHARCOAL.id));
  selectItem(world, ITEM_FAN.id);
  const charcoalIdx = world.state.inventory.findIndex((it) => it.id === 'charcoal');
  const cr = inventorySlotRect(charcoalIdx);
  world.clickAt(cr.x + cr.w / 2, cr.y + cr.h / 2);
  clearDialogue(world);
  check('P2 fan+charcoal combine into burning ember', world.has(ITEM_EMBER.id) && !world.has(ITEM_FAN.id));
  useItemOn(world, ITEM_EMBER.id, 'cart');
  clearDialogue(world);
  check('P2 ember lights the fire, oil + skewer given',
    world.state.flags.mbokHelped && world.has(ITEM_OIL.id) && world.has(ITEM_SKEWER.id));
  useItemOn(world, ITEM_OIL.id, 'cart');
  const oilWrong = world.state.dialogue ? world.state.dialogue.text : '';
  clearDialogue(world);
  check('P2 oil on cart is refused with a warning', oilWrong.includes('Jangan'));

  // Walk to the garden through the labelled exit.
  clickHotspot(world, 'exit-garden');
  check('exit leads to the lantern garden', world.state.scene === SCENE_GARDEN);
  clickHotspot(world, 'exit-market');
  check('garden exit returns to the market', world.state.scene === SCENE_MARKET);
  clickHotspot(world, 'exit-garden');
  check('market exit returns to the garden', world.state.scene === SCENE_GARDEN);

  // P3: lanterns need oil first; wrong order resets; right order lights all.
  clickHotspot(world, 'lantern-red');
  const dryText = world.state.dialogue ? world.state.dialogue.text : '';
  clearDialogue(world);
  check('P3 dry lantern refuses without oil', dryText.includes('minyak'));
  useItemOn(world, ITEM_OIL.id, 'lantern-red');
  clearDialogue(world);
  useItemOn(world, ITEM_OIL.id, 'lantern-gold');
  clearDialogue(world);
  useItemOn(world, ITEM_OIL.id, 'lantern-green');
  clearDialogue(world);
  check('P3 all three lanterns oiled', world.state.lanternsOiled.length === 3);
  clickHotspot(world, 'lantern-gold');
  clearDialogue(world);
  check('P3 wrong order resets the lanterns', world.state.lanternsLit.length === 0);
  clickHotspot(world, 'lantern-red');
  clearDialogue(world);
  check('P3 red lights first', world.state.lanternsLit.join() === 'red');
  clickHotspot(world, 'lantern-gold');
  clearDialogue(world);
  check('P3 gold lights second', world.state.lanternsLit.join() === 'red,gold');
  clickHotspot(world, 'lantern-green');
  clearDialogue(world);
  check('P3 green lights last and opens the way', world.state.lanternsLit.length === 3 && world.state.gateOpen);

  // P4: skewer without oil bends; oil then skewer opens the chain.
  useItemOn(world, ITEM_SKEWER.id, 'chain');
  const bentText = world.state.dialogue ? world.state.dialogue.text : '';
  clearDialogue(world);
  check('P4 skewer without oil bends and fails', bentText.includes('melengkung') && !world.state.flags.chainOpen);
  useItemOn(world, ITEM_OIL.id, 'chain');
  clearDialogue(world);
  check('P4 oil loosens the chain', world.state.flags.chainOiled);
  useItemOn(world, ITEM_SKEWER.id, 'chain');
  clearDialogue(world);
  check('P4 skewer levers the oiled chain open', world.state.flags.chainOpen);
  clickHotspot(world, 'chain');
  check('P4 open gate leads to the pendopo', world.state.scene === SCENE_PENDOPO);

  // P5: Ibu Senja's three memories in order; wrong order is a soft hint.
  clickHotspot(world, 'ibu');
  check('P5 ibu opens a topic menu', Boolean(world.state.dialogue && world.state.dialogue.options));
  pickTopic(world, 1); // wayang before lagu: wrong order
  clearDialogue(world);
  check('P5 wrong topic order does not advance', world.state.senjaTopics.length === 0);
  clickHotspot(world, 'ibu');
  pickTopic(world, 0); // lagu
  clearDialogue(world);
  check('P5 first memory (song) accepted', world.state.senjaTopics.join() === 'lagu');
  clickHotspot(world, 'ibu');
  pickTopic(world, 1); // wayang
  clearDialogue(world);
  check('P5 second memory (puppet) accepted', world.state.senjaTopics.join() === 'lagu,wayang');
  clickHotspot(world, 'ibu');
  pickTopic(world, 2); // pasar
  clearDialogue(world);
  check('P5 third memory earns trust + twist', world.state.flags.senjaTrusted && world.state.senjaTopics.length === 3);

  // P6: letter before puppet is refused; puppet on kelir, then letter wins.
  useItemOn(world, ITEM_LETTER.id, 'ibu');
  const earlyText = world.state.dialogue ? world.state.dialogue.text : '';
  clearDialogue(world);
  check('P6 letter before puppet is refused', earlyText.includes('wayang') && !world.state.flags.climax);
  useItemOn(world, ITEM_PUPPET.id, 'kelir');
  clearDialogue(world);
  check('P6 puppet placed on the kelir', world.state.flags.puppetOnKelir);
  useItemOn(world, ITEM_LETTER.id, 'ibu');
  check('P6 letter + puppet reach the climax ending',
    world.state.screen === SCREEN_ENDING && world.state.delivered && world.state.flags.climax);

  // Save / load round-trip keeps the finished state.
  const saved = world.saveData();
  world.reset();
  check('save/load: reset clears the letter run', world.state.inventory.length === 1);
  check('save/load: saved data restores the climax',
    world.loadData(saved) && world.state.flags.climax && world.state.scene === SCENE_PENDOPO);

  // Verbs + hints.
  const chest = HOTSPOTS.market.find((h) => h.id === 'chest');
  const verb = world.verbFor(chest, ITEM_KEY);
  check('verb cursor previews USE with the key', verb && verb.verb === 'USE' && verb.label.includes('Kunci'));
  check('verb cursor previews TALK for the dalang',
    world.verbFor(HOTSPOTS.market.find((h) => h.id === 'dalang'), null).verb === 'TALK');
  world.showHint();
  check('hint tier 1 shows for the active puzzle', Boolean(world.state.dialogue));

  const passed = checks.filter((c) => c.ok).length;
  return { checks, passed, total: checks.length, screen: world.state.screen };
}
