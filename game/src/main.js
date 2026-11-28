// Snowflake Ring boot: a fixed 1280x480 canvas, one slow ring to turn, a pad
// that starts on the first gesture and quiets as the night deepens. With
// ?shot=start|play|end the world is staged to that scene and drawn once, so a
// screenshot is a deterministic frame of a real session.
import { createWorld, stepWorld, pickRing } from './world.js';
import { drawWorld } from './render.js';
import { attachInput, takeInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';
import { TITLE } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1280;
canvas.height = 480;
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '1');
const shot = params.get('shot');
const world = createWorld(seed);
const audio = createAudio(174);
const input = attachInput(canvas, pickRing);

function setStatus(text) {
  status.textContent = text;
}

function frameText() {
  if (world.phase === 'breathe') return `${TITLE}：雪花环完成了，跟着圆圈慢慢呼吸`;
  return `${TITLE}：夜色 ${Math.round(world.progress * 100)}%，继续慢慢转动`;
}

if (shot) {
  const staged = stageShot(shot, world);
  drawWorld(ctx, world);
  setStatus(shot === 'end' ? `${TITLE}：呼吸收尾` : `${TITLE} · ${staged.screen}`);
} else {
  let last = performance.now();
  let audioStarted = false;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (input.gestured && !audioStarted) {
      audio.start();
      audioStarted = true;
    }
    stepWorld(world, dt, takeInput(input));
    audio.setVolume(world.volume);
    drawWorld(ctx, world);
    setStatus(frameText());
    requestAnimationFrame(loop);
  }
  drawWorld(ctx, world);
  requestAnimationFrame(loop);
}
