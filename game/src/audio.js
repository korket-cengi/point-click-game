// Synthesised sound through WebAudio: no audio files, no network.
// A small gamelan loop (pelog pentatonic, 8-beat bonang pattern) per scene,
// plus ambience-ish textures, footstep and interaction blips.
// Every call is guarded, so a browser without audio (or a headless
// screenshot run) simply stays silent instead of throwing.

const PELOG = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3];
// Bonang pattern: beat -> scale degree (0 = rest). One bar = 8 beats.
const PATTERN = [0, 4, 2, 5, 3, 1, 4, 2];
const SCENE_ROOT = { market: 0, garden: -2, pendopo: 2 };

export function createAudio() {
  let context = null;
  let muted = false;
  let musicTimer = null;
  let beat = 0;
  let musicScene = 'market';
  let ambienceTimer = null;

  function ensure() {
    if (context !== null) return context;
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      context = new Ctor();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freq, when, dur, type, gain) {
    const ctx = ensure();
    if (ctx === null || muted) return;
    try {
      if (ctx.state === 'suspended') void ctx.resume();
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      amp.gain.setValueAtTime(0.0001, ctx.currentTime + when);
      amp.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + when + 0.02);
      amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + dur);
      osc.connect(amp).connect(ctx.destination);
      osc.start(ctx.currentTime + when);
      osc.stop(ctx.currentTime + when + dur + 0.05);
    } catch {
      // Sound is garnish: never let it break the game.
    }
  }

  function gong(freq) {
    // A gong-ish hit: fundamental + a detuned partial, long decay.
    tone(freq, 0, 1.6, 'sine', 0.10);
    tone(freq * 2.76, 0, 0.9, 'sine', 0.03);
  }

  function playBeat() {
    const root = SCENE_ROOT[musicScene] ?? 0;
    const deg = PATTERN[beat % 8];
    const f = PELOG[(deg + root + PELOG.length) % PELOG.length];
    tone(f, 0, 0.55, 'triangle', 0.055);
    tone(f * 2, 0, 0.3, 'sine', 0.02);
    if (beat % 8 === 0) gong(130.8);
    if (beat % 8 === 4) tone(PELOG[(1 + root + PELOG.length) % PELOG.length], 0, 0.8, 'sine', 0.04);
    beat += 1;
  }

  function startMusic(scene) {
    musicScene = scene || 'market';
    if (musicTimer !== null) return;
    try {
      musicTimer = setInterval(() => { if (!muted) playBeat(); }, 520);
      ambienceTimer = setInterval(() => {
        // Soft room tone: a cricket-like chirp in the garden, a low market hum elsewhere.
        if (muted) return;
        if (musicScene === 'garden') tone(4200 + Math.random() * 600, 0, 0.06, 'sine', 0.012);
        else tone(180, 0, 0.4, 'sine', 0.012);
      }, 2400);
    } catch {
      musicTimer = null;
    }
  }

  return {
    click() { tone(660, 0, 0.07, 'triangle', 0.08); },
    step() { tone(220, 0, 0.04, 'sine', 0.03); },
    pickup() { tone(523, 0, 0.1, 'sine', 0.12); tone(784, 0.08, 0.14, 'sine', 0.12); },
    talk() { tone(392, 0, 0.09, 'triangle', 0.07); tone(494, 0.07, 0.09, 'triangle', 0.06); },
    wrong() { tone(196, 0, 0.16, 'sawtooth', 0.05); },
    unlock() { tone(440, 0, 0.1, 'triangle', 0.1); tone(554, 0.09, 0.1, 'triangle', 0.1); tone(659, 0.18, 0.18, 'triangle', 0.12); },
    lantern() { tone(880, 0, 0.3, 'sine', 0.08); tone(1318, 0.1, 0.4, 'sine', 0.05); },
    chain() { tone(150, 0, 0.25, 'sawtooth', 0.06); tone(320, 0.12, 0.2, 'triangle', 0.07); },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.22, 'sine', 0.12));
      gong(130.8);
    },
    startMusic,
    setScene(scene) { musicScene = scene || musicScene; },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
  };
}
