// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a
// gentle autopilot that turns the ring toward its target at a sleepy pace, so
// the frame is what a short session really looks like and the same seed always
// gives the same frame.
import { angleDiff, stepWorld } from './world.js';

const SAMPLE = 1 / 60;

/** One autopilot turn: a small step toward the target, never a rush. */
function pilot(w, dt, rate) {
  const diff = angleDiff(w.target, w.angle);
  const d = Math.max(-rate * dt, Math.min(rate * dt, diff * 0.6));
  return { ring: 0, delta: d };
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it.
 */
export function stageShot(name, world) {
  if (name === 'play') {
    for (let i = 0; i < 26 / SAMPLE; i += 1) stepWorld(world, SAMPLE, pilot(world, SAMPLE, 0.05));
    return { screen: 'play' };
  }
  if (name === 'end') {
    let guard = 0;
    while (world.phase !== 'breathe' && guard < 3600) {
      stepWorld(world, SAMPLE, pilot(world, SAMPLE, 0.15));
      guard += 1;
    }
    for (let i = 0; i < 3.5 / SAMPLE; i += 1) stepWorld(world, SAMPLE, null);
    return { screen: 'end' };
  }
  for (let i = 0; i < 5 / SAMPLE; i += 1) stepWorld(world, SAMPLE, pilot(world, SAMPLE, 0.06));
  return { screen: 'start' };
}
