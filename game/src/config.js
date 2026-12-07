// Every tuning number and colour in one place. The playfield is a fixed 1280x720
// logical area; the renderer scales it to the window, so no rule below depends
// on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 600 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** How fast Laras walks, in logical pixels per second (420; double-click runs at 700). */
export const WALK_SPEED = 420;
export const RUN_SPEED = 700;

export const PALETTE = {
  skyTop: '#1b1440',
  skyMid: '#4a2560',
  skyLow: '#b4552d',
  horizon: '#e08a3c',
  ground: '#3a2b3f',
  groundLine: '#54405a',
  panel: '#241a33',
  panelEdge: '#6b4d8f',
  text: '#fff3d6',
  muted: '#c9b8d6',
  gold: '#f2c94c',
  goldDim: '#a8873a',
  teal: '#2fa8a0',
  rose: '#e2607a',
  leaf: '#5da864',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';

/** Where the best (fastest) finish is kept between visits (this browser only). */
export const BEST_KEY = 'pasar-senja.best-seconds';
/** Where the save (scene + inventory + flags) is kept between visits. */
export const SAVE_KEY = 'pasar-senja.save-v2';
