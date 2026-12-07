// The game's rules and state, with no drawing and no browser in it: Laras's
// walk, the inventory, the dialogue queue, the chest key, the puppet, and the
// three-lantern puzzle. step() advances one fixed step; clicks arrive through
// clickAt() and key presses through pressKey(), so the world can be driven by
// the real loop or by the screenshot stager alike.

import { FIELD, STEP, WALK_SPEED } from './config.js';
import {
  DIALOGUE, ENDING_LINES, HOTSPOTS, ITEM_KEY, ITEM_LETTER, ITEM_PUPPET,
  LANTERN_ORDER, OBJECTIVES, SCENE_GARDEN, SCENE_MARKET,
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

const INVENTORY_Y = 648;
const INVENTORY_H = 64;

/** The rectangle of one inventory slot, in playfield coordinates. */
export function inventorySlotRect(index) {
  return { x: 470 + index * 76, y: INVENTORY_Y + 4, w: 64, h: 56 };
}

export function createWorld(random) {
  const player = { x: 640, y: FIELD.groundY, targetX: 640, facing: 1, walking: false, bob: 0 };
  const state = {
    screen: SCREEN_TITLE,
    scene: SCENE_MARKET,
    flags: {},
    inventory: [],
    selected: -1,
    dialogue: null,
    dialogueQueue: [],
    hover: null,
    showLabels: true,
    elapsed: 0,
    clicks: 0,
    lanternsLit: [],
    gateOpen: false,
    delivered: false,
    toast: '',
    toastUntil: 0,
    pendingAction: null,
    fireflies: [],
    stars: [],
  };

  // Fireflies and stars are placed once, from the seeded random, so every
  // run of the same seed paints the same sky.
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
    state.showLabels = true;
    state.elapsed = 0;
    state.clicks = 0;
    state.lanternsLit = [];
    state.gateOpen = false;
    state.delivered = false;
    state.toast = '';
    state.toastUntil = 0;
    state.pendingAction = null;
    player.x = 640;
    player.targetX = 640;
    player.facing = 1;
    player.walking = false;
    player.bob = 0;
  }

  function has(id) {
    return state.inventory.some((item) => item.id === id);
  }

  function addItem(item) {
    if (!has(item.id)) state.inventory.push(item);
  }

  function say(lines) {
    state.dialogueQueue = lines.slice();
    state.dialogue = state.dialogueQueue.shift() ?? null;
  }

  function advanceDialogue() {
    if (state.dialogueQueue.length > 0) {
      state.dialogue = state.dialogueQueue.shift();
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

  function walkTo(x) {
    player.targetX = Math.max(50, Math.min(FIELD.width - 50, x));
  }

  function startGame() {
    reset();
    state.screen = SCREEN_PLAY;
  }

  function interact(hotspot) {
    const id = hotspot.id;
    const flags = state.flags;
    if (state.scene === SCENE_MARKET) {
      if (id === 'dalang') {
        if (has(ITEM_PUPPET.id) && !flags.dalangHelped) {
          flags.dalangHelped = true;
          say(DIALOGUE.dalangPuppet);
          return EVENT_TALK;
        }
        if (flags.dalangHelped) { say(DIALOGUE.dalangAgain); return EVENT_TALK; }
        say(DIALOGUE.dalangFirst);
        return EVENT_TALK;
      }
      if (id === 'cart') {
        if (!has(ITEM_KEY.id)) {
          addItem(ITEM_KEY);
          say(DIALOGUE.cartKey);
          return EVENT_PICKUP;
        }
        say(DIALOGUE.cartEmpty);
        return EVENT_TALK;
      }
      if (id === 'chest') {
        if (flags.chestOpen) { say(DIALOGUE.chestEmpty); return EVENT_TALK; }
        if (has(ITEM_KEY.id)) {
          flags.chestOpen = true;
          addItem(ITEM_PUPPET);
          say(DIALOGUE.chestOpen);
          return EVENT_UNLOCK;
        }
        say(DIALOGUE.chestLocked);
        return EVENT_TALK;
      }
      if (id === 'lanterns') {
        say([{ who: 'Laras', text: HOTSPOTS.market.find((h) => h.id === 'lanterns').look }]);
        return EVENT_TALK;
      }
    }
    if (state.scene === SCENE_GARDEN) {
      if (id.startsWith('lantern-')) {
        const colour = id.slice('lantern-'.length);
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
      if (id === 'tablet') { say(DIALOGUE.tabletRead); return EVENT_TALK; }
      if (id === 'gate') {
        if (state.gateOpen) {
          say(DIALOGUE.gateOpen);
          state.pendingAction = 'deliver';
          walkTo(1180);
          return EVENT_TALK;
        }
        say(DIALOGUE.gateLocked);
        return EVENT_TALK;
      }
    }
    return 0;
  }

  /** A click in playfield coordinates. Returns event flags for sounds. */
  function clickAt(x, y) {
    state.clicks += 1;
    if (state.screen !== SCREEN_PLAY) return 0;
    if (state.dialogue) return advanceDialogue();
    // Inventory strip: pick an item up (select it) or put it back down.
    if (y >= INVENTORY_Y && y <= INVENTORY_Y + INVENTORY_H) {
      for (let i = 0; i < state.inventory.length; i += 1) {
        const r = inventorySlotRect(i);
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          state.selected = state.selected === i ? -1 : i;
          return 0;
        }
      }
      return 0;
    }
    const hotspot = hotspotAt(x, y);
    if (hotspot) {
      walkTo(hotspot.x + hotspot.w / 2);
      state.pendingAction = hotspot;
      return 0;
    }
    walkTo(x);
    state.pendingAction = null;
    return 0;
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
    if (code === 'KeyH') {
      state.showLabels = !state.showLabels;
      return 0;
    }
    if (code === 'Space' || code === 'Enter') {
      if (state.dialogue) return advanceDialogue();
      return 0;
    }
    if (code === 'Tab') {
      const list = HOTSPOTS[state.scene];
      const current = list.findIndex((h) => state.hover === h);
      state.hover = list[(current + 1) % list.length];
      return 0;
    }
    if (code === 'ArrowLeft' || code === 'KeyA') { walkTo(player.x - 90); return 0; }
    if (code === 'ArrowRight' || code === 'KeyD') { walkTo(player.x + 90); return 0; }
    return 0;
  }

  function resume() {
    if (state.screen === SCREEN_PAUSED) state.screen = SCREEN_PLAY;
  }

  function finishDelivery() {
    state.delivered = true;
    state.screen = SCREEN_ENDING;
    return EVENT_WIN;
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
      player.x += dir * WALK_SPEED * dt;
      player.bob += dt * 11;
      if (Math.abs(player.targetX - player.x) <= 4) player.x = player.targetX;
    } else {
      player.walking = false;
    }
    if (!player.walking && state.pendingAction) {
      const action = state.pendingAction;
      state.pendingAction = null;
      if (action === 'deliver') {
        events |= finishDelivery();
      } else if (action === 'go-garden') {
        state.scene = SCENE_GARDEN;
        player.x = 120;
        player.targetX = 120;
        setToast('Taman Lentera — the lantern garden');
      } else {
        events |= interact(action);
      }
    }
    // Leaving the market for the garden: after helping the dalang, walking to
    // the right edge carries Laras into the lantern garden.
    if (state.scene === SCENE_MARKET && state.flags.dalangHelped && !state.dialogue && player.x >= FIELD.width - 60 && !player.walking) {
      state.pendingAction = 'go-garden';
    }
    return events;
  }

  function objective() {
    return OBJECTIVES[state.scene];
  }

  function endingLines() {
    return ENDING_LINES;
  }

  reset();
  return {
    state, player, reset, startGame, step, clickAt, pressKey, resume,
    hotspotAt, has, say, objective, endingLines, inventorySlotRect,
  };
}
