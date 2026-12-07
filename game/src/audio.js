// Tiny synthesised sound effects through WebAudio: no audio files, no network.
// Every call is guarded, so a browser without audio (or a headless screenshot
// run) simply stays silent instead of throwing.

export function createAudio() {
  let context = null;
  let muted = false;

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

  return {
    click() { tone(660, 0, 0.07, 'triangle', 0.08); },
    step() { tone(220, 0, 0.04, 'sine', 0.03); },
    pickup() { tone(523, 0, 0.1, 'sine', 0.12); tone(784, 0.08, 0.14, 'sine', 0.12); },
    talk() { tone(392, 0, 0.09, 'triangle', 0.07); tone(494, 0.07, 0.09, 'triangle', 0.06); },
    wrong() { tone(196, 0, 0.16, 'sawtooth', 0.05); },
    unlock() { tone(440, 0, 0.1, 'triangle', 0.1); tone(554, 0.09, 0.1, 'triangle', 0.1); tone(659, 0.18, 0.18, 'triangle', 0.12); },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.22, 'sine', 0.12));
    },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
  };
}
