// Keyboard and pointer input. Clicks are translated into the 1280x720 logical
// playfield, hovered hotspots are tracked for their labels, and one-shot key
// presses are queued as event flags and taken once by the loop, so a press
// between two frames is never lost and never counted twice.

import { FIELD } from './config.js';
import { SCREEN_ENDING, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import { EVENT_TALK } from './world.js';

const WALK_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD']);

export function createInput(canvas, world, actions) {
  let events = 0;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const state = world.state;
    if (state.screen !== SCREEN_PLAY || state.dialogue) {
      state.hover = null;
      return;
    }
    const p = toLogical(event);
    state.hover = world.hotspotAt(p.x, p.y);
    canvas.style.cursor = state.hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    const state = world.state;
    const p = toLogical(event);
    if (state.screen === SCREEN_TITLE || state.screen === SCREEN_ENDING) {
      world.startGame();
      events |= EVENT_TALK;
      return;
    }
    if (state.screen === SCREEN_PAUSED) {
      world.resume();
      return;
    }
    events |= world.clickAt(p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyM') {
      if (actions && actions.toggleMute) actions.toggleMute();
      return;
    }
    if (event.code === 'Tab') {
      event.preventDefault();
      events |= world.pressKey('Tab');
      return;
    }
    if (WALK_KEYS.has(event.code)) {
      event.preventDefault();
      if (!event.repeat) events |= world.pressKey(event.code);
      return;
    }
    if (event.code === 'Space' || event.code === 'Enter') {
      event.preventDefault();
      if (!event.repeat) events |= world.pressKey(event.code);
      return;
    }
    if (event.code === 'Escape' || event.code === 'KeyP' || event.code === 'KeyH') {
      event.preventDefault();
      if (!event.repeat) events |= world.pressKey(event.code);
    }
  });

  // A key released while the tab is hidden never sends keyup: nothing held
  // here needs releasing, but a hidden tab still pauses a running game.
  document.addEventListener('visibilitychange', () => {
    const state = world.state;
    if (document.hidden && state.screen === SCREEN_PLAY) state.screen = SCREEN_PAUSED;
  });

  return {
    /** The event flags queued since the last call. */
    takeEvents() {
      const taken = events;
      events = 0;
      return taken;
    },
  };
}
