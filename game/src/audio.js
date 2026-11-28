// Soft bedtime pad, synthesized live with WebAudio: no audio files, no network.
// Two low detuned tones through a low-pass filter, breathing slowly on their own.
export function createAudio(baseFreq) {
  let ctx = null;
  let master = null;
  let started = false;

  function start() {
    if (started) return;
    started = true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 700;
      master.connect(filter);
      filter.connect(ctx.destination);
      const freqs = [baseFreq, baseFreq * 1.5, baseFreq * 2];
      freqs.forEach((f, i) => {
        const o = ctx.createOscillator();
        o.type = i === 0 ? 'sine' : 'triangle';
        o.frequency.value = f;
        o.detune.value = (i - 1) * 4;
        const g = ctx.createGain();
        g.gain.value = i === 0 ? 0.5 : 0.16;
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.07 + i * 0.03;
        const lg = ctx.createGain();
        lg.gain.value = 0.08;
        lfo.connect(lg);
        lg.connect(g.gain);
        o.connect(g);
        g.connect(master);
        o.start();
        lfo.start();
      });
      master.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 3);
    } catch {
      // Audio is a garnish; a silent game still plays.
    }
  }

  function setVolume(v) {
    if (ctx && master) {
      master.gain.setTargetAtTime(0.06 * Math.max(0, Math.min(1, v)), ctx.currentTime, 1.5);
    }
  }

  return { start, setVolume };
}
