// Snowflake Ring world: a single ring with one target angle. Dragging turns it
// slowly (each frame applies at most a small turn, so nothing ever hurries);
// when the ring settles on its target the session moves to the breathing close.
import { mulberry32, range } from './random.js';
import { BREATH_IN, BREATH_OUT } from './config.js';

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const target = range(rng, -Math.PI, Math.PI);
  const away = range(rng, 1.4, 2.6) * (rng() < 0.5 ? -1 : 1);
  return {
    seed,
    angle: target + away,
    target,
    locked: false,
    progress: 0,
    phase: 'play',
    breath: 0,
    dim: 0.18,
    volume: 1,
  };
}

export function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/** One ring only: every drag turns it. */
export function pickRing() {
  return 0;
}

export function stepWorld(w, dt, input) {
  if (w.phase === 'breathe') {
    w.breath += dt / (BREATH_IN + BREATH_OUT);
    w.dim = Math.min(0.92, 0.8 + 0.08 * Math.sin(w.breath * Math.PI * 2));
    w.volume = 0.12;
    return;
  }
  if (input && input.delta) {
    const d = Math.max(-0.05, Math.min(0.05, input.delta * 0.4));
    w.angle += d;
  }
  const diff = angleDiff(w.target, w.angle);
  if (Math.abs(diff) < 0.035) {
    w.angle = w.target;
    w.locked = true;
  }
  const align = 1 - Math.min(1, Math.abs(diff) / (Math.PI / 2));
  w.progress = w.locked ? 1 : align;
  w.dim = 0.18 + 0.62 * w.progress;
  w.volume = 1 - 0.75 * w.progress;
  if (w.locked) {
    w.phase = 'breathe';
    w.breath = 0;
  }
}

/** 'in' while the breath circle grows, 'out' while it shrinks. */
export function breathPhase(w) {
  const cycle = w.breath % 1;
  const inShare = BREATH_IN / (BREATH_IN + BREATH_OUT);
  return cycle < inShare ? 'in' : 'out';
}

/** 0.5 (small) to 1 (full) across one slow breath. */
export function breathAmount(w) {
  const cycle = w.breath % 1;
  const inShare = BREATH_IN / (BREATH_IN + BREATH_OUT);
  if (cycle < inShare) return 0.5 + 0.5 * (cycle / inShare);
  const t = (cycle - inShare) / (1 - inShare);
  return 1 - 0.5 * t;
}
