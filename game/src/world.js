// The game's rules and state, with no drawing and no browser in it: Laras's
// walk, the inventory (selected item is ALWAYS read by every USE action),
// the dialogue topic menus, the six puzzles, hints, save/load, and the
// lantern order. step() advances one fixed step; clicks arrive through
// clickAt() / clickRight() and key presses through pressKey(), so the world
// can be driven by the real loop or by the screenshot stager alike.

import { FIELD, RUN_SPEED, STEP, WALK_SPEED } from './config.js';
import {
  DIALOGUE, HINTS, HOTSPOTS, ITEM_CHARCOAL, ITEM_EMBER, ITEM_FAN, ITEM_KEY,
  ITEM_LETTER, ITEM_OIL, ITEM_PUPPET, ITEM_SKEWER, ITEM_SONG, LANTERN_ORDER,
  SCENE_GARDEN, SCENE_MARKET, SCENE_PENDOPO, TOPICS, WRONG_USE, itemById,
} from './story.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_ENDING = 'ending';

export const EVENT_PICKUP = 1;
export const EVENT_TALK = 2;
export const EVENT_WRONG = 4;
export const EVENT_UNLOCK = 8;
export const EVENT_WIN = 16;
export const EVENT_STEP = 32;

const INVENTORY_Y = 648;
const INVENTORY_H = 64;
const HINT_RECT = { x: 1080, y: 58, w: 152, h: 30 };

/** The rectangle of one inventory slot, in playfield coordinates. */
export function inventorySlotRect(index) {
  return { x: 470 + index * 76, y: INVENTORY_Y + 4, w: 64, h: 56 };
}

export function hintRect() { return HINT_RECT; }

/** Current puzzle key from progress flags (drives hints + objective). */
export function currentPuzzle(flags) {
  if (!flags.chestOpen) return 'p1';
  if (!flags.mbokHelped) return 'p2';
  if (!flags.chainOpen) {
    return (flags.lanternsLit || []).length >= 3 ? 'p4' : 'p3';
  }
  if (!flags.senjaTrusted) return 'p5';
  if (!flags.climax) return 'p6';
  return 'p6';
}

/** HUD objective: the current goal only — never an answer, order or code. */
export function objectiveFor(flags) {
  switch (currentPuzzle(flags)) {
    case 'p1': return 'Antar surat ke Ibu Senja — bantu Pak Dalang dulu.';
    case 'p2': return 'Api Mbok Sate padam — hidupkan bara di pasar.';
    case 'p3': return 'Nyalakan lentera taman.';
    case 'p4': return 'Buka rantai gerbang pendopo.';
    case 'p5': return 'Yakinkan Ibu Senja di pendopo.';
    default: return 'Pasang wayang di kelir, serahkan surat.';
  }
}

/** The 4-verb cursor for a hotspot, given the selected inventory item. */
export function verbFor(hotspot, selectedItem) {
  if (!hotspot) return null;
  if (selectedItem) return { verb: 'USE', label: `Pakai ${selectedItem.name} pada ${hotspot.label}` };
  if (hotspot.kind === 'talk') return { verb: 'TALK', label: `Bicara: ${hotspot.label}` };
  if (hotspot.kind === 'take') return { verb: 'TAKE', label: `Ambil: ${hotspot.label}` };
  if (hotspot.kind === 'exit') return { verb: 'USE', label: `Pergi: ${hotspot.label}` };
  return { verb: 'LOOK', label: `Lihat: ${hotspot.label}` };
}

export function createWorld(random) {
  const player = { x: 640, y: FIELD.groundY, targetX: 640, facing: 1, walking: false, running: false, bob: 0, speed: WALK_SPEED };
  const state = {
    screen: SCREEN_TITLE,
    scene: SCENE_MARKET,
    flags: {},
    inventory: [],
    selected: -1,
    dialogue: null,
    dialogueQueue: [],
    hover: null,
    hoverVerb: null,
    showLabels: true,
    elapsed: 0,
    clicks: 0,
    lanternsLit: [],
    lanternsOiled: [],
    gateOpen: false,
    delivered: false,
    toast: '',
    toastUntil: 0,
    pendingAction: null,
    fireflies: [],
    stars: [],
    topicsAsked: {},
    senjaTopics: [],
    hintTier: {},
    log: [],
    lookMode: false,
    lastStepAt: 0,
  };

  for (let i = 0; i < 26; i += 1) {
    state.fireflies.push({ x: 40 + random() * 1200, y: 300 + random() * 260, phase: random() * 6.28, speed: 0.4 + random() * 0.8 });
  }
  for (let i = 0; i < 70; i += 1) {
    state.stars.push({ x: random() * 1280, y: random() * 220, r: 0.6 + random() * 1.4, tw: random() * 6.28 });
  }

  function reset() {
    state.screen = SCREEN_TITLE;
    state.scene = SCENE_MARKET;
    state.flags = {};
    state.inventory = [ITEM_LETTER];
    state.selected = -1;
    state.dialogue = null;
    state.dialogueQueue = [];
    state.hover = null;
    state.hoverVerb = null;
    state.showLabels = true;
    state.elapsed = 0;
    state.clicks = 0;
    state.lanternsLit = [];
    state.lanternsOiled = [];
    state.gateOpen = false;
    state.delivered = false;
    state.toast = '';
    state.toastUntil = 0;
    state.pendingAction = null;
    state.topicsAsked = {};
    state.senjaTopics = [];
    state.hintTier = {};
    state.log = [];
    state.lookMode = false;
    player.x = 640;
    player.targetX = 640;
    player.facing = 1;
    player.walking = false;
    player.running = false;
    player.bob = 0;
    player.speed = WALK_SPEED;
  }

  function has(id) { return state.inventory.some((item) => item.id === id); }
  function addItem(item) { if (!has(item.id)) state.inventory.push(item); }
  function removeItem(id) {
    state.inventory = state.inventory.filter((i) => i.id !== id);
    if (state.selected >= state.inventory.length) state.selected = -1;
  }
  function selectedItem() { return state.selected >= 0 ? state.inventory[state.selected] : null; }

  function logLine(who, text) {
    state.log.push(`${who}: ${text}`);
    if (state.log.length > 60) state.log.shift();
  }

  function say(lines) {
    state.dialogueQueue = lines.slice();
    state.dialogue = state.dialogueQueue.shift() ?? null;
    if (state.dialogue) logLine(state.dialogue.who, state.dialogue.text);
  }

  function openTopics(npc) {
    const topics = TOPICS[npc].map((t) => ({
      id: t.id,
      label: (state.topicsAsked[`${npc}:${t.id}`] ? '✓ ' : '') + t.label,
    }));
    const who = npc === 'dalang' ? 'Pak Dalang' : npc === 'mbok' ? 'Mbok Sate' : 'Ibu Senja';
    const intro = npc === 'senja'
      ? (state.flags.senjaTrusted
        ? 'Ibu Senja tersenyum. “Kau membawa lagunya, wayangnya, dan ingatan pasar itu.”'
        : 'Ibu Senja menatapmu lama. “Kau tahu ceritaku, Nak?”')
      : npc === 'dalang'
        ? (state.flags.dalangHelped ? 'Pak Dalang sedang berlatih wayang di panggung.' : 'Pak Dalang berhenti mengukir dan menoleh padamu.')
        : (state.flags.mbokHelped ? 'Mbok Sate mengipas api yang menyala hangat.' : 'Mbok Sate mengaduk bumbu, tangannya sibuk.');
    state.dialogue = { who, text: intro, options: topics, npc };
    state.dialogueQueue = [];
  }

  function advanceDialogue() {
    if (state.dialogue && state.dialogue.options) return 0; // topics stay until one is picked
    if (state.dialogueQueue.length > 0) {
      state.dialogue = state.dialogueQueue.shift();
      if (state.dialogue) logLine(state.dialogue.who, state.dialogue.text);
      return EVENT_TALK;
    }
    state.dialogue = null;
    return 0;
  }

  function setToast(text) {
    state.toast = text;
    state.toastUntil = state.elapsed + 2.6;
  }

  function hotspotAt(x, y) {
    const list = HOTSPOTS[state.scene];
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const h = list[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  function walkTo(x, run) {
    player.targetX = Math.max(50, Math.min(FIELD.width - 50, x));
    player.speed = run ? RUN_SPEED : WALK_SPEED;
    player.running = Boolean(run);
  }

  function startGame() {
    reset();
    state.screen = SCREEN_PLAY;
  }

  function saveData() {
    return {
      v: 2, scene: state.scene, flags: state.flags,
      inventory: state.inventory.map((i) => i.id),
      lanternsLit: state.lanternsLit, lanternsOiled: state.lanternsOiled,
      elapsed: state.elapsed, clicks: state.clicks,
      topicsAsked: state.topicsAsked, senjaTopics: state.senjaTopics,
    };
  }

  function loadData(d) {
    if (!d || d.v !== 2) return false;
    reset();
    state.screen = SCREEN_PLAY;
    state.scene = d.scene || SCENE_MARKET;
    state.flags = d.flags || {};
    state.inventory = (d.inventory || ['letter']).map((id) => itemById(id)).filter(Boolean);
    if (state.inventory.length === 0) state.inventory = [ITEM_LETTER];
    state.lanternsLit = d.lanternsLit || [];
    state.lanternsOiled = d.lanternsOiled || [];
    state.elapsed = d.elapsed || 0;
    state.clicks = d.clicks || 0;
    state.topicsAsked = d.topicsAsked || {};
    state.senjaTopics = d.senjaTopics || [];
    state.gateOpen = Boolean(state.flags.chainOpen);
    state.delivered = Boolean(state.flags.climax);
    player.x = 640;
    player.targetX = 640;
    return true;
  }

  function showHint() {
    const key = currentPuzzle(state.flags);
    const tier = Math.min((state.hintTier[key] || 0) + 1, 3);
    state.hintTier[key] = tier;
    say([{ who: 'Petunjuk', text: HINTS[key][tier - 1] }]);
    return EVENT_TALK;
  }

  function wrong(item, hotspot) {
    const line = WRONG_USE[`${item.id}:${hotspot.id}`]
      || `Itu tidak berhasil pada ${hotspot.label}.`;
    say([{ who: 'Laras', text: line }]);
    return EVENT_WRONG;
  }

  function chooseTopic(npc, topicId) {
    state.topicsAsked[`${npc}:${topicId}`] = true;
    if (npc === 'dalang') {
      if (topicId === 'wayang') {
        say(state.flags.dalangHelped ? DIALOGUE.dalangAfter : DIALOGUE.dalangFirst);
      } else if (topicId === 'lagu') say(DIALOGUE.dalangSong);
      else say(DIALOGUE.dalangSenja);
      return EVENT_TALK;
    }
    if (npc === 'mbok') {
      if (topicId === 'api') say(state.flags.mbokHelped ? DIALOGUE.mbokAfter : DIALOGUE.mbokFirst);
      else if (topicId === 'dulu') say(DIALOGUE.mbokPast);
      else say(state.flags.mbokHelped ? DIALOGUE.mbokAfter : DIALOGUE.mbokOil);
      return EVENT_TALK;
    }
    // Ibu Senja: topics must come in order lagu -> wayang -> pasar.
    const order = ['lagu', 'wayang', 'pasar'];
    const expect = order[state.senjaTopics.length];
    if (state.flags.senjaTrusted) { say(DIALOGUE.senjaAfter); return EVENT_TALK; }
    if (topicId !== expect) {
      say([{ who: 'Ibu Senja', text: '“Lagu itu… siapa yang mengajarimu?” Ceritakan dari awal, Nak — dari lagunya.' }]);
      return EVENT_TALK;
    }
    state.senjaTopics.push(topicId);
    if (topicId === 'lagu') say(DIALOGUE.senjaSong);
    else if (topicId === 'wayang') say(DIALOGUE.senjaWayang);
    else {
      say(DIALOGUE.senjaPast);
      // Third memory told: trust is earned once the queue is read.
      state.flags.senjaTrusted = true;
      state.dialogueQueue = state.dialogueQueue.concat(DIALOGUE.senjaTrust);
    }
    return EVENT_TALK;
  }

  /** Combine two inventory items (P2: fan + charcoal -> burning ember). */
  function combine(a, b) {
    const ids = [a.id, b.id].sort().join('+');
    if (ids === 'charcoal+fan') {
      removeItem(ITEM_FAN.id);
      removeItem(ITEM_CHARCOAL.id);
      addItem(ITEM_EMBER);
      state.selected = -1;
      say(DIALOGUE.combineEmber);
      return EVENT_PICKUP;
    }
    say([{ who: 'Laras', text: `${a.name} dan ${b.name} tidak cocok digabung.` }]);
    return EVENT_WRONG;
  }

  /** USE the selected item on a hotspot. state.selected is read here — always. */
  function useOn(hotspot) {
    const item = selectedItem();
    if (!item) return 0;
    const flags = state.flags;
    const id = hotspot.id;
    state.selected = -1;
    if (id === 'chest' && item.id === 'key') {
      if (flags.chestOpen) { say(DIALOGUE.chestEmpty); return EVENT_TALK; }
      flags.chestOpen = true;
      addItem(ITEM_PUPPET);
      addItem(ITEM_SONG);
      say(DIALOGUE.chestOpen);
      return EVENT_UNLOCK;
    }
    if (id === 'cart' && item.id === 'ember') {
      if (flags.mbokHelped) { say(DIALOGUE.mbokAfter); return EVENT_TALK; }
      flags.mbokHelped = true;
      removeItem(ITEM_EMBER.id);
      addItem(ITEM_OIL);
      addItem(ITEM_SKEWER);
      say(DIALOGUE.fireLit);
      return EVENT_UNLOCK;
    }
    if (id.startsWith('lantern-') && item.id === 'oil') {
      const colour = id.slice('lantern-'.length);
      if (!state.lanternsOiled.includes(colour)) {
        state.lanternsOiled.push(colour);
        say(DIALOGUE.lanternOiled[colour]);
        return EVENT_PICKUP;
      }
      say([{ who: 'Laras', text: `Lentera ${colour === 'red' ? 'merah' : colour === 'gold' ? 'emas' : 'hijau'} sudah diminyaki.` }]);
      return EVENT_TALK;
    }
    if (id === 'chain' && item.id === 'oil') {
      if (flags.chainOiled) { say([{ who: 'Laras', text: 'Rantai sudah licin oleh minyak.' }]); return EVENT_TALK; }
      flags.chainOiled = true;
      say(DIALOGUE.chainOiled);
      return EVENT_PICKUP;
    }
    if (id === 'chain' && item.id === 'skewer') {
      if (!flags.chainOiled) { say(DIALOGUE.chainBent); return EVENT_WRONG; }
      flags.chainOpen = true;
      state.gateOpen = true;
      say(DIALOGUE.chainLever);
      return EVENT_UNLOCK;
    }
    if (id === 'kelir' && item.id === 'puppet') {
      if (!flags.senjaTrusted) { say(DIALOGUE.senjaPuppetEarly); return EVENT_WRONG; }
      flags.puppetOnKelir = true;
      say(DIALOGUE.kelirPuppet);
      return EVENT_UNLOCK;
    }
    if (id === 'ibu' && item.id === 'letter') {
      if (!flags.senjaTrusted) { say(DIALOGUE.senjaRefuse); return EVENT_WRONG; }
      if (!flags.puppetOnKelir) { say([{ who: 'Ibu Senja', text: '“Pasang dulu wayang Arjuna di kelir, Nak.”' }]); return EVENT_WRONG; }
      return finishClimax();
    }
    if (id === 'kelir' && item.id === 'letter') {
      if (!flags.puppetOnKelir) { say([{ who: 'Laras', text: 'Surat dibacakan nanti — wayangnya dulu yang dipasang.' }]); return EVENT_WRONG; }
      if (!flags.senjaTrusted) { say(DIALOGUE.senjaPuppetEarly); return EVENT_WRONG; }
      return finishClimax();
    }
    return wrong(item, hotspot);
  }

  function finishClimax() {
    state.flags.climax = true;
    state.delivered = true;
    state.screen = SCREEN_ENDING;
    say(DIALOGUE.climax);
    return EVENT_WIN;
  }

  function interact(hotspot) {
    const id = hotspot.id;
    const flags = state.flags;
    // An item is selected: every hotspot click is a USE of that item.
    if (selectedItem()) return useOn(hotspot);
    if (state.lookMode) {
      state.lookMode = false;
      say([{ who: 'Laras', text: hotspot.look }]);
      return EVENT_TALK;
    }
    if (state.scene === SCENE_MARKET) {
      if (id === 'dalang') {
        if (has(ITEM_PUPPET.id) && !flags.dalangHelped) {
          flags.dalangHelped = true;
          say(DIALOGUE.dalangHelped);
          return EVENT_TALK;
        }
        openTopics('dalang');
        return EVENT_TALK;
      }
      if (id === 'mbok') { openTopics('mbok'); return EVENT_TALK; }
      if (id === 'cloth') {
        if (!has(ITEM_KEY.id)) { addItem(ITEM_KEY); say(DIALOGUE.cartKey); return EVENT_PICKUP; }
        say(DIALOGUE.cartEmpty); return EVENT_TALK;
      }
      if (id === 'fan') {
        if (!has(ITEM_FAN.id) && !flags.mbokHelped) { addItem(ITEM_FAN); say(DIALOGUE.fanTake); return EVENT_PICKUP; }
        say([{ who: 'Laras', text: 'Kipasnya sudah di tanganku.' }]); return EVENT_TALK;
      }
      if (id === 'charcoal') {
        if (!has(ITEM_CHARCOAL.id) && !flags.mbokHelped) { addItem(ITEM_CHARCOAL); say(DIALOGUE.charcoalTake); return EVENT_PICKUP; }
        say([{ who: 'Laras', text: 'Arangnya sudah cukup.' }]); return EVENT_TALK;
      }
      if (id === 'chest') {
        if (flags.chestOpen) { say(DIALOGUE.chestEmpty); return EVENT_TALK; }
        say(DIALOGUE.chestLocked); return EVENT_TALK;
      }
      if (id === 'cart') {
        if (flags.mbokHelped) { say(DIALOGUE.mbokAfter); return EVENT_TALK; }
        say(DIALOGUE.cartCold); return EVENT_TALK;
      }
      if (id === 'kiosk' || id === 'board') {
        say([{ who: 'Laras', text: hotspot.look }]);
        return EVENT_TALK;
      }
      if (id === 'exit-garden') {
        state.scene = SCENE_GARDEN;
        player.x = 120; player.targetX = 120;
        setToast('Taman Lentera — the lantern garden');
        return EVENT_TALK;
      }
    }
    if (state.scene === SCENE_GARDEN) {
      if (id.startsWith('lantern-')) {
        const colour = id.slice('lantern-'.length);
        if (!state.lanternsOiled.includes(colour)) { say(DIALOGUE.lanternDry); return EVENT_WRONG; }
        const next = LANTERN_ORDER[state.lanternsLit.length];
        if (colour === next) {
          state.lanternsLit.push(colour);
          say(DIALOGUE.lanternRight[colour]);
          if (state.lanternsLit.length === LANTERN_ORDER.length) {
            state.gateOpen = true;
            return EVENT_UNLOCK;
          }
          return EVENT_PICKUP;
        }
        state.lanternsLit = [];
        say(DIALOGUE.lanternWrong);
        return EVENT_WRONG;
      }
      if (id === 'tablet') {
        say(state.lanternsLit.length > 0 ? DIALOGUE.tabletShadow : DIALOGUE.tabletRead);
        return EVENT_TALK;
      }
      if (id === 'chain') {
        if (flags.chainOpen) {
          state.scene = SCENE_PENDOPO;
          player.x = 120; player.targetX = 120;
          setToast('Pendopo Ibu Senja');
          return EVENT_TALK;
        }
        say(DIALOGUE.chainLocked); return EVENT_TALK;
      }
      if (id === 'tree' || id === 'fireflies') {
        say([{ who: 'Laras', text: hotspot.look }]);
        return EVENT_TALK;
      }
      if (id === 'exit-market') {
        state.scene = SCENE_MARKET;
        player.x = 1160; player.targetX = 1160;
        setToast('Pasar Senja — the night market');
        return EVENT_TALK;
      }
    }
    if (state.scene === SCENE_PENDOPO) {
      if (id === 'ibu') {
        if (flags.climax) { say(DIALOGUE.senjaAfter); return EVENT_TALK; }
        openTopics('senja');
        return EVENT_TALK;
      }
      if (id === 'kelir') {
        say([{ who: 'Laras', text: flags.puppetOnKelir ? 'Wayang Arjuna berdiri di kelir, menunggu surat dibacakan.' : hotspot.look }]);
        return EVENT_TALK;
      }
      if (id === 'window') {
        const lit = state.lanternsLit.length;
        say([{ who: 'Laras', text: lit >= 3
          ? 'Dari jendela, ketiga lentera taman menyala — merah, emas, hijau.'
          : 'Dari jendela, taman masih gelap. Lentera-lenteranya menunggu nyala.' }]);
        return EVENT_TALK;
      }
      if (id === 'gamelan') {
        say([{ who: 'Laras', text: hotspot.look }]);
        return EVENT_TALK;
      }
      if (id === 'exit-garden') {
        state.scene = SCENE_GARDEN;
        player.x = 1160; player.targetX = 1160;
        setToast('Taman Lentera — the lantern garden');
        return EVENT_TALK;
      }
    }
    return 0;
  }

  /** A click in playfield coordinates. Returns event flags for sounds. */
  function clickAt(x, y, run) {
    state.clicks += 1;
    if (state.screen !== SCREEN_PLAY) return 0;
    // Hint button, top right (instant feedback, no walking).
    if (y >= HINT_RECT.y && y <= HINT_RECT.y + HINT_RECT.h && x >= HINT_RECT.x && x <= HINT_RECT.x + HINT_RECT.w) {
      if (state.dialogue) return advanceDialogue();
      return showHint();
    }
    // Dialogue with topic options: a click on a row picks that topic.
    if (state.dialogue && state.dialogue.options) {
      const n = state.dialogue.options.length;
      for (let i = 0; i < n; i += 1) {
        const rowY = 566 + i * 30;
        if (y >= rowY - 14 && y <= rowY + 14 && x >= 292 && x <= 1078) {
          const topic = state.dialogue.options[i];
          const npc = state.dialogue.npc;
          state.dialogue = null;
          return chooseTopic(npc, topic.id);
        }
      }
      return 0;
    }
    if (state.dialogue) return advanceDialogue();
    // Inventory strip: select an item, or combine two items.
    if (y >= INVENTORY_Y && y <= INVENTORY_Y + INVENTORY_H) {
      for (let i = 0; i < state.inventory.length; i += 1) {
        const r = inventorySlotRect(i);
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          if (state.selected >= 0 && state.selected !== i) {
            const a = state.inventory[state.selected];
            const b = state.inventory[i];
            setToast(`Mencoba ${a.name} + ${b.name}…`);
            return combine(a, b);
          }
          state.selected = state.selected === i ? -1 : i;
          const it = state.selected >= 0 ? state.inventory[state.selected] : null;
          setToast(it ? `${it.name} dipilih — klik hotspot untuk memakainya.` : '');
          return 0;
        }
      }
      return 0;
    }
    const hotspot = hotspotAt(x, y);
    if (hotspot) {
      // Instant feedback (<150 ms) before Laras walks over.
      setToast(hotspot.kind === 'exit' ? `Laras berjalan ${hotspot.label}…` : `Laras menuju ${hotspot.label}…`);
      walkTo(hotspot.x + hotspot.w / 2, run);
      state.pendingAction = hotspot;
      return 0;
    }
    walkTo(x, run);
    state.pendingAction = null;
    return 0;
  }

  /** Right-click (or L key): look at whatever is under the cursor. */
  function clickRight(x, y) {
    if (state.screen !== SCREEN_PLAY) return 0;
    if (state.dialogue) return advanceDialogue();
    const hotspot = hotspotAt(x, y);
    if (hotspot) {
      say([{ who: 'Laras', text: hotspot.look }]);
      return EVENT_TALK;
    }
    say([{ who: 'Laras', text: 'Langit senja… pasar sebentar lagi tutup.' }]);
    return EVENT_TALK;
  }

  /** Keyboard: arrows/WASD walk, Tab cycles hotspots, H labels, Esc pauses. */
  function pressKey(code) {
    if (state.screen === SCREEN_TITLE && (code === 'Space' || code === 'Enter')) {
      startGame();
      return EVENT_TALK;
    }
    if (state.screen === SCREEN_ENDING && (code === 'Space' || code === 'Enter')) {
      startGame();
      return EVENT_TALK;
    }
    if (state.screen !== SCREEN_PLAY) return 0;
    if (code === 'Escape' || code === 'KeyP') {
      state.screen = SCREEN_PAUSED;
      return 0;
    }
    if (code === 'KeyH') { state.showLabels = !state.showLabels; return 0; }
    if (code === 'KeyL') { state.lookMode = !state.lookMode; setToast(state.lookMode ? 'Mode Lihat: klik hotspot untuk melihatnya.' : ''); return 0; }
    if (code === 'Slash' || code === 'KeyQ') return showHint();
    if (code === 'Space' || code === 'Enter') {
      if (state.dialogue) return advanceDialogue();
      return 0;
    }
    if (code === 'Tab') {
      const list = HOTSPOTS[state.scene];
      const current = list.findIndex((h) => state.hover === h);
      state.hover = list[(current + 1) % list.length];
      state.hoverVerb = verbFor(state.hover, selectedItem());
      return 0;
    }
    if (code === 'ArrowLeft' || code === 'KeyA') { walkTo(player.x - 90, false); return 0; }
    if (code === 'ArrowRight' || code === 'KeyD') { walkTo(player.x + 90, false); return 0; }
    return 0;
  }

  function resume() {
    if (state.screen === SCREEN_PAUSED) state.screen = SCREEN_PLAY;
  }

  /** One fixed step. Returns event flags for sounds and announcements. */
  function step(dt) {
    if (state.screen === SCREEN_TITLE || state.screen === SCREEN_ENDING) {
      state.elapsed += dt;
      return 0;
    }
    if (state.screen === SCREEN_PAUSED) return 0;
    state.elapsed += dt;
    let events = 0;
    const dx = player.targetX - player.x;
    if (Math.abs(dx) > 4) {
      const dir = dx > 0 ? 1 : -1;
      player.facing = dir;
      player.walking = true;
      player.x += dir * player.speed * dt;
      player.bob += dt * 11;
      if (player.bob - state.lastStepAt >= Math.PI) {
        state.lastStepAt = player.bob;
        events |= EVENT_STEP;
      }
      if (Math.abs(player.targetX - player.x) <= 4) player.x = player.targetX;
    } else {
      player.walking = false;
    }
    if (!player.walking && state.pendingAction) {
      const action = state.pendingAction;
      state.pendingAction = null;
      events |= interact(action);
    }
    return events;
  }

  function objective() { return objectiveFor(state.flags); }

  reset();
  return {
    state, player, reset, startGame, step, clickAt, clickRight, pressKey, resume,
    hotspotAt, has, say, objective, openTopics, chooseTopic, showHint,
    saveData, loadData, selectedItem, combine, useOn, verbFor, inventorySlotRect,
  };
}
