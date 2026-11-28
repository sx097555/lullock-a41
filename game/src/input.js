// Pointer and keyboard input: drag around the centre to turn the ring, slowly;
// arrow keys turn it a little at a time; number keys pick a ring where there
// is more than one. The drag delta is gathered here and spent one frame at a time.
import { CENTER_X, CENTER_Y } from './config.js';

export function attachInput(canvas, pickRing) {
  const input = { ring: 0, delta: 0, gestured: false };
  let dragging = false;
  let last = 0;

  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (1280 / r.width),
      y: (e.clientY - r.top) * (480 / r.height),
    };
  }
  function angle(e) {
    const p = pos(e);
    return Math.atan2(p.y - CENTER_Y, p.x - CENTER_X);
  }
  function radius(e) {
    const p = pos(e);
    return Math.hypot(p.x - CENTER_X, p.y - CENTER_Y);
  }

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    last = angle(e);
    input.ring = pickRing ? pickRing(radius(e)) : 0;
    input.gestured = true;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Older browsers may not support capture; dragging still works.
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const a = angle(e);
    let d = a - last;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    input.delta += d;
    last = a;
  });
  const end = () => {
    dragging = false;
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      input.delta -= 0.07;
      input.gestured = true;
    } else if (e.key === 'ArrowRight') {
      input.delta += 0.07;
      input.gestured = true;
    } else if (e.key >= '1' && e.key <= '9') {
      input.ring = Number(e.key) - 1;
    }
  });
  return input;
}

/** Take this frame's gathered turn and clear it. */
export function takeInput(input) {
  const out = { ring: input.ring, delta: input.delta };
  input.delta = 0;
  return out;
}
