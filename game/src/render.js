// Gobble Dash — the renderer: every pixel is drawn with Canvas 2D, no
// external assets. Reads world state only; never mutates it.
import { GROUND_Y, STAGES, TURKEY_H, TURKEY_W, VIEW } from './config.js';
import { KIND_CORN, KIND_FENCE, KIND_FEATHER, KIND_HAY, KIND_KNIFE, KIND_OVEN, KIND_PUMPKIN } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The turkey: fanned tail, brown body, red wattle, running legs. */
function drawTurkey(ctx, x, y, runPhase, sliding, invuln) {
  ctx.save();
  if (invuln > 0 && Math.floor(invuln * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.translate(x, y);
  if (sliding) {
    // Low slide: body stretched flat, tail up.
    ctx.rotate(-0.12);
    ctx.fillStyle = '#8a5a2b';
    ellipse(ctx, 30, 18, 34, 13);
    ctx.fillStyle = '#a06a33';
    ellipse(ctx, 58, 10, 12, 9);
    ctx.fillStyle = '#e8b13c';
    ctx.beginPath(); ctx.moveTo(68, 8); ctx.lineTo(80, 12); ctx.lineTo(68, 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d23c2e'; ellipse(ctx, 60, 20, 5, 8);
    ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(20, 28); ctx.lineTo(10, 34); ctx.moveTo(30, 30); ctx.lineTo(24, 36); ctx.stroke();
    ctx.restore();
    return;
  }
  const legSwing = Math.sin(runPhase * 10) * 10;
  // Tail feathers, fanned.
  const featherCols = ['#b5762f', '#8a5a2b', '#d99a3d', '#7a4a22', '#c98a3f'];
  for (let i = 0; i < 5; i += 1) {
    ctx.save();
    ctx.translate(12, 22);
    ctx.rotate(-0.9 + i * 0.45);
    ctx.fillStyle = featherCols[i];
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    ctx.beginPath(); ctx.ellipse(0, -40, 4, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8a13c'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(28, 52); ctx.lineTo(28 + legSwing, 62);
  ctx.moveTo(40, 52); ctx.lineTo(40 - legSwing, 62);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, 34, 34, 26, 22);
  ctx.fillStyle = '#a06a33';
  ellipse(ctx, 40, 38, 18, 15);
  // Wing.
  ctx.fillStyle = '#6e4520';
  ctx.beginPath(); ctx.ellipse(30, 34, 15, 10, -0.4, 0, Math.PI * 2); ctx.fill();
  // Head + beak + wattle + eye.
  ctx.fillStyle = '#a06a33';
  ellipse(ctx, 56, 12, 11, 10);
  ctx.fillStyle = '#e8b13c';
  ctx.beginPath(); ctx.moveTo(64, 10); ctx.lineTo(78, 14); ctx.lineTo(64, 18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d23c2e';
  ellipse(ctx, 60, 22, 4, 7);
  ctx.fillStyle = '#1d1d1d';
  ellipse(ctx, 59, 9, 2.5, 2.5);
  ctx.fillStyle = '#fff';
  ellipse(ctx, 60, 8, 1, 1);
  ctx.restore();
}

/** The farmer: straw hat, overalls, apron, red cheeks, running after dinner. */
function drawFarmer(ctx, x, y, runPhase) {
  ctx.save();
  ctx.translate(x, y);
  const swing = Math.sin(runPhase * 10) * 8;
  // Legs (blue overalls).
  ctx.strokeStyle = '#3a5a8c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 44); ctx.lineTo(-6 + swing, 66);
  ctx.moveTo(8, 44); ctx.lineTo(8 - swing, 66);
  ctx.stroke();
  // Body + apron.
  ctx.fillStyle = '#3a5a8c';
  rr(ctx, -14, 8, 34, 38, 8); ctx.fill();
  ctx.fillStyle = '#f2ead8';
  rr(ctx, -8, 18, 22, 28, 4); ctx.fill();
  // Arms reaching forward.
  ctx.strokeStyle = '#e8b88a'; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(16, 18); ctx.lineTo(34, 10 + swing * 0.4);
  ctx.moveTo(14, 28); ctx.lineTo(32, 26 - swing * 0.4);
  ctx.stroke();
  // Head.
  ctx.fillStyle = '#e8b88a';
  ellipse(ctx, 4, -2, 13, 12);
  ctx.fillStyle = '#d23c2e';
  ellipse(ctx, -4, 2, 4, 3); ellipse(ctx, 12, 2, 4, 3);
  ctx.fillStyle = '#1d1d1d';
  ellipse(ctx, 0, -4, 2, 2); ellipse(ctx, 9, -4, 2, 2);
  // Straw hat.
  ctx.fillStyle = '#e8c95a';
  ellipse(ctx, 4, -10, 20, 5);
  ctx.fillStyle = '#d9b23c';
  ctx.beginPath(); ctx.ellipse(4, -14, 11, 7, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#a33c2e';
  ctx.fillRect(-7, -14, 22, 3);
  // Moustache.
  ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 4); ctx.quadraticCurveTo(5, 8, 10, 4); ctx.stroke();
  ctx.restore();
}

function drawFence(ctx, o) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(o.x, o.y + 8, o.w, 8);
  ctx.fillRect(o.x, o.y + 28, o.w, 8);
  ctx.fillStyle = '#6e4520';
  ctx.fillRect(o.x + 2, o.y, 6, o.h);
  ctx.fillRect(o.x + o.w - 8, o.y, 6, o.h);
  ctx.fillStyle = '#a06a33';
  ctx.beginPath();
  ctx.moveTo(o.x + 2, o.y); ctx.lineTo(o.x + 5, o.y - 6); ctx.lineTo(o.x + 8, o.y); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(o.x + o.w - 8, o.y); ctx.lineTo(o.x + o.w - 5, o.y - 6); ctx.lineTo(o.x + o.w - 2, o.y); ctx.closePath(); ctx.fill();
}

function drawHay(ctx, o, time) {
  ctx.fillStyle = '#d9a83c';
  rr(ctx, o.x, o.y, o.w, o.h, 12); ctx.fill();
  ctx.strokeStyle = '#b5852a'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(o.x + 8, o.y + 10 + i * 9);
    ctx.quadraticCurveTo(o.x + o.w / 2, o.y + 6 + i * 9, o.x + o.w - 8, o.y + 10 + i * 9);
    ctx.stroke();
  }
  ctx.fillStyle = '#c98a3f';
  ellipse(ctx, o.x + o.w - 10, o.y + 6, 12, 5);
  void time;
}

function drawOven(ctx, o, time) {
  // A hot kitchen oven with a fire glow and a "HOT!" warning.
  const glow = 0.6 + Math.sin(time * 6) * 0.25;
  ctx.fillStyle = '#4a4a52';
  rr(ctx, o.x, o.y, o.w, o.h, 6); ctx.fill();
  ctx.fillStyle = '#2e2e36';
  ctx.fillRect(o.x + 6, o.y + 6, o.w - 12, 12);
  ctx.fillStyle = `rgba(255, 140, 40, ${glow})`;
  rr(ctx, o.x + 10, o.y + 26, o.w - 20, o.h - 36, 4); ctx.fill();
  ctx.fillStyle = '#ff5a1a';
  ctx.beginPath();
  ctx.moveTo(o.x + o.w / 2 - 10, o.y + o.h - 14);
  ctx.quadraticCurveTo(o.x + o.w / 2 - 16, o.y + o.h - 34, o.x + o.w / 2, o.y + o.h - 42);
  ctx.quadraticCurveTo(o.x + o.w / 2 + 16, o.y + o.h - 34, o.x + o.w / 2 + 10, o.y + o.h - 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.moveTo(o.x + o.w / 2 - 5, o.y + o.h - 14);
  ctx.quadraticCurveTo(o.x + o.w / 2 - 8, o.y + o.h - 26, o.x + o.w / 2, o.y + o.h - 30);
  ctx.quadraticCurveTo(o.x + o.w / 2 + 8, o.y + o.h - 26, o.x + o.w / 2 + 5, o.y + o.h - 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', o.x + o.w / 2, o.y - 6);
}

function drawKnife(ctx, o, time) {
  ctx.save();
  ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
  ctx.rotate(Math.sin(time * 3 + o.x * 0.01) * 0.35);
  ctx.fillStyle = '#d8dde2';
  ctx.beginPath();
  ctx.moveTo(-26, -5); ctx.lineTo(8, -7); ctx.lineTo(16, 0); ctx.lineTo(8, 7); ctx.lineTo(-26, 5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a3a1a';
  rr(ctx, -30, -6, 12, 12, 3); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(-20, -4, 18, 2);
  ctx.restore();
}

function drawCorn(ctx, p) {
  const y = p.y + Math.sin(p.bob) * 4;
  ctx.fillStyle = '#3f7d2e';
  ctx.beginPath(); ctx.ellipse(p.x + 15, y + 4, 6, 12, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(p.x + 15, y + 4, 6, 12, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ellipse(ctx, p.x + 15, y + 15, 9, 13);
  ctx.fillStyle = '#e8b13c';
  for (let i = 0; i < 3; i += 1) ctx.fillRect(p.x + 9 + i * 5, y + 6, 2, 18);
}

function drawPumpkin(ctx, p) {
  const y = p.y + Math.sin(p.bob) * 4;
  ctx.fillStyle = '#ff8c1a';
  ellipse(ctx, p.x + 15, y + 15, 15, 13);
  ctx.fillStyle = '#e8720a';
  ellipse(ctx, p.x + 9, y + 15, 4, 12);
  ellipse(ctx, p.x + 21, y + 15, 4, 12);
  ctx.fillStyle = '#3f7d2e';
  ctx.fillRect(p.x + 13, y - 2, 4, 8);
}

function drawFeather(ctx, p) {
  const y = p.y + Math.sin(p.bob) * 4;
  ctx.save();
  ctx.translate(p.x + 15, y + 15);
  ctx.rotate(Math.sin(p.bob * 0.5) * 0.3);
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.ellipse(0, 0, 7, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ellipse(ctx, 0, -10, 3, 5);
  ctx.restore();
}

function drawBackground(ctx, stage, distance, time) {
  const st = STAGES[stage];
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, st.sky[0]);
  grad.addColorStop(0.75, st.sky[1]);
  grad.addColorStop(1, '#8a5a2e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Sun + clouds.
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 830, 70, 34, 34);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [cx, cy, s] of [[150, 80, 1], [420, 55, 0.7], [640, 110, 0.85]]) {
    const x = ((cx - distance * 0.05) % 1100 + 1100) % 1100 - 70;
    ellipse(ctx, x, cy, 34 * s, 14 * s);
    ellipse(ctx, x + 22 * s, cy + 4, 24 * s, 11 * s);
    ellipse(ctx, x - 24 * s, cy + 5, 22 * s, 10 * s);
  }
  // Hills (parallax).
  ctx.fillStyle = st.hill;
  ctx.beginPath();
  ctx.moveTo(0, 430);
  for (let x = 0; x <= VIEW.width; x += 60) {
    const px = x - ((distance * 0.35) % 120);
    ctx.lineTo(px, 400 + Math.sin((x + distance * 0.2) * 0.012) * 18);
  }
  ctx.lineTo(VIEW.width, 470); ctx.lineTo(0, 470); ctx.closePath(); ctx.fill();
  // Distant farmhouse / barn / kitchen silhouettes per stage.
  ctx.fillStyle = 'rgba(90, 50, 20, 0.55)';
  if (stage === 0) {
    ctx.fillRect(700 - ((distance * 0.5) % 1400), 330, 110, 100);
    ctx.beginPath();
    ctx.moveTo(690 - ((distance * 0.5) % 1400), 330); ctx.lineTo(755 - ((distance * 0.5) % 1400), 290); ctx.lineTo(820 - ((distance * 0.5) % 1400), 330); ctx.closePath(); ctx.fill();
  } else if (stage === 1) {
    ctx.fillRect(620 - ((distance * 0.5) % 1300), 320, 130, 110);
    ctx.beginPath();
    ctx.moveTo(610 - ((distance * 0.5) % 1300), 320); ctx.lineTo(685 - ((distance * 0.5) % 1300), 270); ctx.lineTo(760 - ((distance * 0.5) % 1300), 320); ctx.closePath(); ctx.fill();
  } else if (stage === 2) {
    // Kitchen windows with warm light.
    ctx.fillStyle = 'rgba(255, 200, 90, 0.9)';
    for (let i = 0; i < 3; i += 1) ctx.fillRect(180 + i * 260 - ((distance * 0.4) % 260), 300, 60, 80);
  } else {
    // Forest gate: pine trees.
    ctx.fillStyle = '#2e5a26';
    for (let i = 0; i < 8; i += 1) {
      const tx = 60 + i * 130 - ((distance * 0.5) % 130);
      ctx.beginPath();
      ctx.moveTo(tx, 300); ctx.lineTo(tx + 30, 380); ctx.lineTo(tx - 30, 380); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tx, 330); ctx.lineTo(tx + 36, 420); ctx.lineTo(tx - 36, 420); ctx.closePath(); ctx.fill();
    }
  }
  // Ground.
  ctx.fillStyle = st.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, GROUND_Y, VIEW.width, 6);
  // Scrolling ground marks.
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i += 1) {
    const gx = ((i * 97 - distance * 2.2) % 1100 + 1100) % 1100 - 70;
    ctx.beginPath(); ctx.moveTo(gx, GROUND_Y + 22); ctx.lineTo(gx + 30, GROUND_Y + 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(gx + 14, GROUND_Y + 46); ctx.lineTo(gx + 44, GROUND_Y + 46); ctx.stroke();
  }
  void time;
}

function drawHUD(ctx, state, best) {
  // Top bar.
  ctx.fillStyle = 'rgba(43, 29, 18, 0.72)';
  rr(ctx, 12, 10, 936, 52, 12); ctx.fill();
  ctx.fillStyle = '#fff8ec';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${Math.floor(state.score)}`, 28, 38);
  ctx.fillText(`BEST ${Math.floor(Math.max(best, state.score))}`, 240, 38);
  // Lives as hearts.
  for (let i = 0; i < 3; i += 1) {
    const hx = 470 + i * 34;
    ctx.fillStyle = i < state.lives ? '#ff5a5a' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, 36);
    ctx.bezierCurveTo(hx - 12, 24, hx - 22, 32, hx, 46);
    ctx.bezierCurveTo(hx + 22, 32, hx + 12, 24, hx, 36);
    ctx.fill();
  }
  // Distance + progress to freedom.
  const pct = Math.min(1, state.distance / 1000);
  ctx.fillStyle = '#fff8ec';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.floor(state.distance)} m / 1000 m`, 930, 32);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  rr(ctx, 640, 42, 290, 10, 5); ctx.fill();
  ctx.fillStyle = '#7dc24a';
  rr(ctx, 640, 42, 290 * pct, 10, 5); ctx.fill();
  ctx.fillStyle = '#fff8ec';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('FREEDOM', 630, 50);
  // Stage label (dark pill so white text stays readable over clouds).
  ctx.fillStyle = '#fff8ec';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const stageLabel = `— ${STAGES[state.stage].name} —`;
  const labelW = ctx.measureText(stageLabel).width;
  ctx.fillStyle = 'rgba(43, 29, 18, 0.72)';
  rr(ctx, 20, 68, labelW + 16, 24, 8); ctx.fill();
  ctx.fillStyle = '#fff8ec';
  ctx.fillText(stageLabel, 28, 84);
  // Farmer warning when he is close.
  if (state.farmer.gap < 90 && !state.over && !state.won) {
    const blink = Math.floor(state.time * 6) % 2 === 0;
    if (blink) {
      ctx.fillStyle = '#ff3b30';
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HE IS RIGHT BEHIND YOU — RUN!', VIEW.width / 2, 120);
    }
  }
}

function drawTitle(ctx, state, best) {
  ctx.fillStyle = 'rgba(43, 29, 18, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff8ec';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('GOBBLE DASH', VIEW.width / 2, 150);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText("The turkey's great escape", VIEW.width / 2, 190);
  ctx.fillStyle = '#fff8ec';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Thanksgiving is coming. The farmer is hungry. Run for the forest!', VIEW.width / 2, 232);
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('SPACE / CLICK — jump      DOWN / S — slide under knives', VIEW.width / 2, 292);
  ctx.fillText('Grab corn & pumpkins. Jump fences, hay bales and ovens.', VIEW.width / 2, 322);
  ctx.fillText('Stumble and the farmer gains on you. Reach 1000 m to escape!', VIEW.width / 2, 352);
  const blink = Math.floor(state.time * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('Press SPACE or click to start', VIEW.width / 2, 420);
  }
  if (best > 0) {
    ctx.fillStyle = '#fff8ec';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(`Best score: ${Math.floor(best)}`, VIEW.width / 2, 460);
  }
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,248,236,0.75)';
  ctx.fillText('M — sound on/off      P — pause', VIEW.width / 2, 500);
}

function drawOver(ctx, state, best) {
  ctx.fillStyle = 'rgba(30, 10, 5, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff6b5e';
  ctx.font = 'bold 58px system-ui, sans-serif';
  ctx.fillText('CAUGHT!', VIEW.width / 2, 170);
  ctx.fillStyle = '#fff8ec';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('The farmer got his Thanksgiving dinner…', VIEW.width / 2, 214);
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(`You ran ${Math.floor(state.distance)} m   •   Score ${Math.floor(state.score)}`, VIEW.width / 2, 268);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(`Best: ${Math.floor(Math.max(best, state.score))}   •   Best combo: x${state.bestCombo}`, VIEW.width / 2, 300);
  const blink = Math.floor(state.time * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('Press SPACE or click to run again', VIEW.width / 2, 380);
  }
}

function drawWin(ctx, state, best) {
  ctx.fillStyle = 'rgba(20, 50, 20, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7dc24a';
  ctx.font = 'bold 58px system-ui, sans-serif';
  ctx.fillText('ESCAPED!', VIEW.width / 2, 170);
  ctx.fillStyle = '#fff8ec';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('The turkey made it to the forest. Thanksgiving is cancelled!', VIEW.width / 2, 214);
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(`1000 m in ${state.time.toFixed(1)} s   •   Score ${Math.floor(state.score)}`, VIEW.width / 2, 268);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(`Best: ${Math.floor(Math.max(best, state.score))}   •   Best combo: x${state.bestCombo}`, VIEW.width / 2, 300);
  const blink = Math.floor(state.time * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('Press SPACE or click to run again', VIEW.width / 2, 380);
  }
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(43, 29, 18, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff8ec';
  ctx.font = 'bold 48px system-ui, sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, 240);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Press P or SPACE to keep running', VIEW.width / 2, 290);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    offsetX = (canvas.width - VIEW.width * scale) / 2;
    offsetY = (canvas.height - VIEW.height * scale) / 2;
  }

  function draw(state, screen, best) {
    resize();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2b1d12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    drawBackground(ctx, state.stage, state.distance, state.time);
    // Farmer (behind the turkey, on the left).
    if (state.farmer.x > -80) drawFarmer(ctx, state.farmer.x, GROUND_Y - 66, state.time);
    // Pickups, obstacles, particles.
    for (const p of state.pickups) {
      if (!p.active) continue;
      if (p.kind === KIND_CORN) drawCorn(ctx, p);
      else if (p.kind === KIND_PUMPKIN) drawPumpkin(ctx, p);
      else if (p.kind === KIND_FEATHER) drawFeather(ctx, p);
    }
    for (const o of state.obstacles) {
      if (!o.active) continue;
      if (o.kind === KIND_FENCE) drawFence(ctx, o);
      else if (o.kind === KIND_HAY) drawHay(ctx, o, state.time);
      else if (o.kind === KIND_OVEN) drawOven(ctx, o, state.time);
      else if (o.kind === KIND_KNIFE) drawKnife(ctx, o, state.time);
    }
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.colour;
      ellipse(ctx, p.x, p.y, p.size, p.size);
      ctx.globalAlpha = 1;
    }
    // The turkey.
    const t = state.turkey;
    drawTurkey(ctx, t.x, t.y, state.time, t.sliding, t.invulnT);
    drawHUD(ctx, state, best);
    if (screen === SCREEN_TITLE) drawTitle(ctx, state, best);
    else if (screen === SCREEN_OVER) drawOver(ctx, state, best);
    else if (screen === SCREEN_WIN) drawWin(ctx, state, best);
    else if (screen === SCREEN_PAUSED) drawPaused(ctx);
  }

  return { draw, resize };
}
