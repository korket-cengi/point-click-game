// The story content: scenes, hotspots, dialogue and the lantern puzzle.
// No drawing and no browser in here — just the words and the layout of what
// can be clicked, so the writing can be read (and judged) on its own.

export const SCENE_MARKET = 'market';
export const SCENE_GARDEN = 'garden';

/** The order the garden lanterns must be woken in. */
export const LANTERN_ORDER = ['red', 'gold', 'green'];

export const ITEM_LETTER = { id: 'letter', name: 'Sealed Letter', blurb: 'For Ibu Senja. Do not open.' };
export const ITEM_KEY = { id: 'key', name: 'Brass Key', blurb: 'Warm as fresh satay.' };
export const ITEM_PUPPET = { id: 'puppet', name: 'Wayang Puppet', blurb: 'Arjuna, painted gold.' };

/**
 * Hotspots are rectangles in the 1280x720 playfield, each with a short label
 * (shown on hover and in the screenshot scenes), a look line, and an id the
 * world uses to decide what a click does.
 */
export const HOTSPOTS = {
  market: [
    { id: 'dalang', label: 'Pak Dalang — puppet master', x: 820, y: 300, w: 170, h: 240,
      look: 'Pak Dalang carves a new puppet by lamplight, humming an old song.' },
    { id: 'cart', label: 'Satay cart', x: 210, y: 380, w: 190, h: 190,
      look: 'Smoke curls off the satay cart. Something glints under its cloth.' },
    { id: 'chest', label: 'Locked wayang chest', x: 1050, y: 420, w: 150, h: 140,
      look: 'A carved teak chest, padlocked. Painted puppets sleep inside.' },
    { id: 'lanterns', label: 'Lantern stall', x: 40, y: 330, w: 150, h: 220,
      look: 'Paper lanterns sway like sleepy fireflies. Red, gold, green — the colours of dusk.' },
  ],
  garden: [
    { id: 'lantern-red', label: 'Red lantern', x: 250, y: 240, w: 120, h: 200,
      look: 'A red paper lantern, unlit. It smells faintly of embers.' },
    { id: 'lantern-gold', label: 'Gold lantern', x: 580, y: 210, w: 120, h: 210,
      look: 'A gold paper lantern, unlit. It hums when the wind touches it.' },
    { id: 'lantern-green', label: 'Green lantern', x: 910, y: 240, w: 120, h: 200,
      look: 'A green paper lantern, unlit. Fireflies circle it, waiting.' },
    { id: 'tablet', label: 'Stone tablet', x: 60, y: 430, w: 130, h: 130,
      look: 'Carved in stone: “Wake them as dusk falls: first the red ember, then gold, last the green leaf.”' },
    { id: 'gate', label: 'Pendopo gate', x: 1120, y: 300, w: 130, h: 260,
      look: 'The gate to Ibu Senja’s pendopo. It opens only when the garden glows.' },
  ],
};

export const DIALOGUE = {
  dalangFirst: [
    { who: 'Pak Dalang', text: 'Laras! The letter for Ibu Senja? Ah — but first, my wayang chest is locked. The brass key sleeps under the satay cart’s cloth.' },
    { who: 'Laras', text: 'A key under a cloth, a chest full of puppets… I’ll find it, Pak. The letter can wait five minutes.' },
  ],
  dalangAgain: [
    { who: 'Pak Dalang', text: 'The key, child — under the satay cart’s cloth, where the smoke is thickest.' },
  ],
  dalangPuppet: [
    { who: 'Pak Dalang', text: 'My Arjuna! You found him! The garden gate is yours, child — light the lanterns as the market wakes: red, then gold, then green.' },
    { who: 'Laras', text: 'Red, gold, green. And then the letter finally reaches Ibu Senja. Thank you, Pak!' },
  ],
  cartKey: [
    { who: 'Laras', text: 'Under the cloth — a brass key, warm as fresh satay. (Picked up: Brass Key)' },
  ],
  cartEmpty: [
    { who: 'Laras', text: 'Only satay smoke and shallots now. The key already jingles in my pocket.' },
  ],
  chestLocked: [
    { who: 'Laras', text: 'Locked tight. The brass key must be somewhere in the market…' },
  ],
  chestOpen: [
    { who: 'Laras', text: 'Click! Inside: a wayang puppet, painted gold. Pak Dalang will want this back. (Picked up: Wayang Puppet)' },
  ],
  chestEmpty: [
    { who: 'Laras', text: 'The chest stands open, empty but for sawdust and starlight.' },
  ],
  lanternWrong: [
    { who: 'Laras', text: 'The lantern sputters out. The garden wants them in order — red, gold, green.' },
  ],
  lanternRight: {
    red: [{ who: 'Laras', text: 'The red lantern blooms with light, like an ember waking.' }],
    gold: [{ who: 'Laras', text: 'The gold lantern joins it — the garden glows a little warmer.' }],
    green: [{ who: 'Laras', text: 'The green lantern lights last. All three burn bright — the gate is open!' }],
  },
  gateLocked: [
    { who: 'Laras', text: 'The gate will not budge. The three lanterns must burn first.' },
  ],
  gateOpen: [
    { who: 'Laras', text: 'The gate swings open. Ibu Senja’s pendopo glows beyond the trees.' },
  ],
  tabletRead: [
    { who: 'Laras', text: '“Wake them as dusk falls: first the red ember, then gold, last the green leaf.” Red, gold, green.' },
  ],
};

export const OBJECTIVES = {
  market: 'Deliver the letter to Ibu Senja — first help Pak Dalang.',
  garden: 'Light the lanterns in order: red, gold, green.',
};

export const ENDING_LINES = [
  'The letter is delivered.',
  'Ibu Senja reads it by lamplight and smiles —',
  'and Pasar Senja sleeps under a sky of lanterns.',
];
