// Snowflake Ring rendering: a dimming winter sky, a moon, snow hills, and the
// ring itself — six crystal arms turning over faint target marks. As progress
// grows the whole scene darkens; the close is a pulsing breathing circle.
import { TITLE, SUBTITLE, HINT, PALETTE, BREATH_IN_TEXT, BREATH_OUT_TEXT, CENTER_X, CENTER_Y, RING_RADIUS } from './config.js';
import { breathPhase, breathAmount } from './world.js';
import { mulberry32 } from './random.js';

const STARS = (() => {
  const rng = mulberry32(7);
  const arr = [];
  for (let i = 0; i < 90; i += 1) {
    arr.push({ x: rng() * 1280, y: rng() * 300, r: 0.6 + rng() * 1.6, tw: rng() * Math.PI * 2 });
  }
  return arr;
})();

const FLAKES = (() => {
  const rng = mulberry32(21);
  const arr = [];
  for (let i = 0; i < 40; i += 1) {
    arr.push({ x: rng() * 1280, y: rng() * 480, r: 1 + rng() * 2.2, drift: 0.2 + rng() * 0.5 });
  }
  return arr;
})();

function shade(hex, dim) {
  const n = parseInt(hex.slice(1), 16);
  const f = 1 - dim * 0.72;
  const r = Math.round(((n >> 16) & 255) * f);
  const g = Math.round(((n >> 8) & 255) * f);
  const b = Math.round((n & 255) * f);
  return `rgb(${r},${g},${b})`;
}

function drawCrystal(ctx, x, y, size, color, glow) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI / 4);
  if (glow) {
    ctx.shadowColor = PALETTE.glow;
    ctx.shadowBlur = 18;
  }
  ctx.fillStyle = color;
  ctx.fillRect(-size / 2, -size / 2, size, size);
  ctx.restore();
}

export function drawWorld(ctx, w) {
  const dim = w.dim;
  const sky = ctx.createLinearGradient(0, 0, 0, 480);
  sky.addColorStop(0, shade(PALETTE.skyTop, dim));
  sky.addColorStop(0.6, shade(PALETTE.skyMid, dim));
  sky.addColorStop(1, shade(PALETTE.skyBottom, dim));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 480);

  // Stars fade as the night deepens.
  const starAlpha = Math.max(0.12, 0.9 - dim * 0.7);
  for (const s of STARS) {
    ctx.globalAlpha = starAlpha * (0.6 + 0.4 * Math.sin(s.tw + w.progress * 4));
    ctx.fillStyle = PALETTE.snow;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // A low moon, dimming with the scene.
  ctx.globalAlpha = Math.max(0.25, 0.95 - dim * 0.6);
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(1080, 82, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Snow hills along the bottom.
  ctx.fillStyle = shade(PALETTE.ground, dim);
  ctx.beginPath();
  ctx.moveTo(0, 480);
  ctx.lineTo(0, 420);
  ctx.quadraticCurveTo(320, 372, 640, 412);
  ctx.quadraticCurveTo(960, 452, 1280, 396);
  ctx.lineTo(1280, 480);
  ctx.closePath();
  ctx.fill();

  // Drifting snow, slower as the night deepens.
  ctx.fillStyle = PALETTE.snow;
  for (const f of FLAKES) {
    const y = (f.y + w.progress * 20 + f.drift * 8) % 480;
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(f.x);
    ctx.beginPath();
    ctx.arc(f.x, y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Target marks: faint dots where each arm belongs.
  ctx.fillStyle = PALETTE.flake;
  for (let k = 0; k < 6; k += 1) {
    const a = w.target + (k * Math.PI) / 3;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(CENTER_X + Math.cos(a) * RING_RADIUS, CENTER_Y + Math.sin(a) * RING_RADIUS, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The ring itself.
  ctx.strokeStyle = shade(PALETTE.ring, dim);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, RING_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, RING_RADIUS - 52, 0, Math.PI * 2);
  ctx.stroke();

  // Six crystal arms.
  for (let k = 0; k < 6; k += 1) {
    const a = w.angle + (k * Math.PI) / 3;
    const x1 = CENTER_X + Math.cos(a) * (RING_RADIUS - 52);
    const y1 = CENTER_Y + Math.sin(a) * (RING_RADIUS - 52);
    const x2 = CENTER_X + Math.cos(a) * RING_RADIUS;
    const y2 = CENTER_Y + Math.sin(a) * RING_RADIUS;
    ctx.strokeStyle = shade(PALETTE.accent, dim);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    // Small side branches, like a snowflake arm.
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx + Math.cos(a + 0.6) * 16, my + Math.sin(a + 0.6) * 16);
    ctx.moveTo(mx, my);
    ctx.lineTo(mx + Math.cos(a - 0.6) * 16, my + Math.sin(a - 0.6) * 16);
    ctx.stroke();
    drawCrystal(ctx, x2, y2, 13, shade(PALETTE.flake, dim), w.locked);
  }

  // Hub.
  ctx.fillStyle = shade(PALETTE.glow, dim);
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, 12, 0, Math.PI * 2);
  ctx.fill();

  // Title and hint.
  ctx.textAlign = 'left';
  ctx.fillStyle = shade(PALETTE.snow, dim * 0.5);
  ctx.font = '600 30px sans-serif';
  ctx.fillText(TITLE, 36, 52);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = shade(PALETTE.flake, dim * 0.5);
  ctx.fillText(SUBTITLE, 36, 80);

  // Night-deepening dots: twelve small marks that fill as the scene dims.
  ctx.textAlign = 'center';
  ctx.font = '15px sans-serif';
  ctx.fillStyle = shade(PALETTE.flake, dim * 0.4);
  ctx.fillText('夜色渐深', 640, 452);
  for (let i = 0; i < 12; i += 1) {
    ctx.beginPath();
    ctx.arc(600 + i * 8 - 44 + 44, 466, 3, 0, Math.PI * 2);
    ctx.fillStyle = i / 12 < w.progress ? shade(PALETTE.accent, dim * 0.3) : 'rgba(160,190,220,0.25)';
    ctx.fill();
  }
  ctx.font = '14px sans-serif';
  ctx.fillStyle = shade(PALETTE.flake, dim * 0.5);
  ctx.fillText(HINT, 640, 30);

  // Breathing close.
  if (w.phase === 'breathe') {
    ctx.fillStyle = 'rgba(4,10,18,0.45)';
    ctx.fillRect(0, 0, 1280, 480);
    const amount = breathAmount(w);
    const r = 46 + 58 * amount;
    ctx.strokeStyle = PALETTE.glow;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(CENTER_X, 210, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.arc(CENTER_X, 210, r + 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.glow;
    ctx.font = '600 34px sans-serif';
    ctx.fillText(breathPhase(w) === 'in' ? BREATH_IN_TEXT : BREATH_OUT_TEXT, CENTER_X, 216);
    ctx.font = '17px sans-serif';
    ctx.fillStyle = PALETTE.flake;
    ctx.fillText('跟着圆圈呼吸三次，然后合上眼睛', CENTER_X, 330);
    ctx.font = '15px sans-serif';
    ctx.fillText('雪花环已经安静下来 · 晚安', CENTER_X, 360);
  }
}
