// Everything the chart-maker reads at a glance: quest tracker, compass,
// minimap with the traced route, the full parchment map, dialogue and banners.
import { PALETTE as P, WORLD_W, WORLD_H, clamp } from './config.js';
import { LANDMARKS, ROADS, RIVER, LAKE } from './world.js';
import { currentQuest, questProgress } from './quests.js';

function panel(ctx, x, y, w, h, alpha = 0.92) {
  ctx.fillStyle = `rgba(246,234,210,${alpha})`;
  ctx.strokeStyle = '#8a623e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(138,98,62,.45)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 10); ctx.stroke();
}
function text(ctx, s, x, y, size, color = P.ink, weight = 700, align = 'left') {
  ctx.font = `${weight} ${size}px Georgia, serif`; ctx.textAlign = align;
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function wrap(ctx, s, x, y, maxW, size, lh, color = P.ink) {
  ctx.font = `600 ${size}px Georgia, serif`; ctx.textAlign = 'left'; ctx.fillStyle = color;
  let line = '', yy = y;
  for (const word of s.split(' ')) {
    if (ctx.measureText(line + word).width > maxW && line) { ctx.fillText(line, x, yy); yy += lh; line = ''; }
    line += word + ' ';
  }
  if (line) ctx.fillText(line.trim(), x, yy);
  return yy;
}

// Shared parchment-map painter for minimap and the M-key atlas.
export function paintMap(ctx, x, y, w, h, state, big) {
  const sx = v => x + v / WORLD_W * w, sy = v => y + v / WORLD_H * h;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, big ? 18 : 12); ctx.clip();
  ctx.fillStyle = '#a9c47e'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#e8cf96'; ctx.beginPath(); ctx.ellipse(sx(3160), sy(420), w*0.17, h*0.17, -0.4, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#7fb8cc'; ctx.beginPath(); ctx.ellipse(sx(3520), sy(240), w*0.15, h*0.16, -0.4, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#eef3f2'; ctx.beginPath(); ctx.arc(sx(3160), sy(2140), w*0.062, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#7db35c'; ctx.beginPath(); ctx.ellipse(sx(560), sy(640), w*0.15, h*0.2, 0.3, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#dcb45e'; ctx.fillRect(sx(1250), sy(2220), w*0.3, h*0.11);
  ctx.strokeStyle = P.water; ctx.lineWidth = big ? 13 : 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); RIVER.forEach(([rx, ry], i) => i ? ctx.lineTo(sx(rx), sy(ry)) : ctx.moveTo(sx(rx), sy(ry))); ctx.stroke();
  ctx.fillStyle = P.water;
  ctx.beginPath(); ctx.ellipse(sx(LAKE.x), sy(LAKE.y), LAKE.rx/WORLD_W*w, LAKE.ry/WORLD_H*h, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#d9bd8a'; ctx.lineWidth = big ? 9 : 4.5;
  for (const road of ROADS) {
    ctx.beginPath(); road.forEach(([rx, ry], i) => i ? ctx.lineTo(sx(rx), sy(ry)) : ctx.moveTo(sx(rx), sy(ry))); ctx.stroke();
  }
  // Traced route to the current quest target: dashed ember line.
  const q = currentQuest(state.quest);
  if (q) {
    ctx.strokeStyle = P.ember; ctx.lineWidth = big ? 5 : 3.5; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(sx(state.player.x), sy(state.player.y));
    ctx.lineTo(sx(q.target.x), sy(q.target.y)); ctx.stroke(); ctx.setLineDash([]);
    const pulse = 1 + Math.sin(state.time * 5) * 0.25;
    ctx.fillStyle = P.ember; ctx.beginPath(); ctx.arc(sx(q.target.x), sy(q.target.y), (big ? 13 : 9) * pulse, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#fff7e6'; ctx.font = `900 ${big ? 17 : 12}px Georgia, serif`; ctx.textAlign = 'center';
    ctx.fillText('!', sx(q.target.x), sy(q.target.y) + (big ? 6 : 4));
  }
  for (const l of LANDMARKS) {
    const found = state.discovered.has(l.id);
    ctx.fillStyle = found ? P.ink : 'rgba(33,48,58,.4)';
    ctx.beginPath(); ctx.arc(sx(l.x), sy(l.y), big ? 6 : 4, 0, 6.29); ctx.fill();
    if (big) text(ctx, `${l.icon} ${l.name}`, sx(l.x) + (l.id==='peak'||l.id==='windmill' ? -12 : 10), sy(l.y) + 5, 19,
                           found ? P.ink : 'rgba(33,48,58,.55)', 700, (l.id==='peak'||l.id==='windmill') ? 'right' : 'left');
  }
  // Cart and player markers.
  ctx.fillStyle = '#8a623e'; ctx.fillRect(sx(state.cart.x) - 6, sy(state.cart.y) - 5, 12, 10);
  ctx.save(); ctx.translate(sx(state.player.x), sy(state.player.y)); ctx.rotate(state.player.dir);
  ctx.fillStyle = P.teal; ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(big ? 15 : 11, 0); ctx.lineTo(-9, -8); ctx.lineTo(-5, 0); ctx.lineTo(-9, 8);
  ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.restore();
  ctx.strokeStyle = '#8a623e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, big ? 18 : 12); ctx.stroke();
}

export function drawHud(ctx, state) {
  const { player, quest } = state;
  const q = currentQuest(quest);
  // Quest tracker, top-left.
  panel(ctx, 18, 16, 392, q ? 140 : 96);
  text(ctx, '✦ LANTERN VALE', 38, 46, 21, P.ember, 900);
  if (q) {
    text(ctx, `Quest ${quest.index + 1}/6 · ${q.title}`, 38, 76, 19);
    const wrappedTo = wrap(ctx, questProgress(quest), 38, 102, 356, 16.5, 21, '#4c4238');
    const d = Math.round(Math.hypot(q.target.x - player.x, q.target.y - player.y) / 10);
    const near = d <= 9 ? ' · you are close — look around' : '';
    text(ctx, `➤ ${q.target.label} · ${d} paces${near}`, 38, Math.max(132, wrappedTo + 26), 16, d <= 9 ? P.ember : P.teal);
  } else {
    wrap(ctx, 'The Dawn Road is charted. Roam free, find every crystal.', 38, 78, 356, 16.5, 21, '#4c4238');
  }
  // Compass strip, top-centre.
  panel(ctx, 500, 16, 280, 44, 0.88);
  const dirs = ['E','SE','S','SW','W','NW','N','NE'];
  const heading = dirs[Math.round(((player.dir % 6.283) + 6.283) % 6.283 / (Math.PI/4)) % 8];
  text(ctx, `◈  N · NE · E · SE · S      facing ${heading}`, 640, 45, 17, P.ink, 700, 'center');
  // Minimap, top-right, with the route traced.
  panel(ctx, 928, 16, 334, 252, 0.94);
  text(ctx, 'Chart of the Vale  (M)', 948, 44, 17, P.ink, 900);
  paintMap(ctx, 944, 54, 302, 198, state, false);
  // Satchel + stamina, bottom-left.
  panel(ctx, 18, 596, 372, 106, 0.92);
  text(ctx, `¢ ${player.coins} coins    ✿ ${player.herbsCarried} herbs    ✦ ${player.crystals}/6 crystals`, 38, 630, 19);
  text(ctx, `⌂ landmarks ${state.discovered.size}/10    ♨ beacons ${state.lit.size}/3`, 38, 660, 18, '#4c4238');
  ctx.fillStyle = 'rgba(33,48,58,.25)'; ctx.beginPath(); ctx.roundRect(38, 674, 320, 13, 7); ctx.fill();
  ctx.fillStyle = player.stamina > 25 ? P.teal : P.ember;
  ctx.beginPath(); ctx.roundRect(38, 674, 320 * clamp(player.stamina, 0, 100) / 100, 13, 7); ctx.fill();
  text(ctx, 'stamina', 366, 686, 13, '#4c4238', 700, 'right');
  // Controls, bottom-right.
  panel(ctx, 872, 620, 390, 82, 0.86);
  text(ctx, 'WASD walk · Shift sprint · click to stroll', 892, 650, 16.5);
  text(ctx, 'E talk / light · F cart · M map · R restart', 892, 678, 16.5);
  if (state.prompt) {
    const w = ctx.measureText(state.prompt).width;
    panel(ctx, 640 - 190, 640, 380, 48, 0.96);
    text(ctx, state.prompt, 640, 671, 19, P.ember, 900, 'center');
  }
  if (state.banner && state.time < state.bannerUntil) {
    ctx.fillStyle = 'rgba(33,48,58,.82)';
    ctx.beginPath(); ctx.roundRect(290, 164, 700, 54, 16); ctx.fill();
    ctx.strokeStyle = P.gold; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, state.banner, 640, 199, 20, '#ffe9a8', 900, 'center');
  }
  if (state.dialogue) drawDialogue(ctx, state.dialogue);
  if (state.mapOpen) drawAtlas(ctx, state);
  if (state.title) drawTitle(ctx, state);
}

function drawDialogue(ctx, d) {
  panel(ctx, 250, 486, 780, 196, 0.97);
  ctx.fillStyle = d.coat; ctx.beginPath(); ctx.arc(322, 566, 40, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(322, 552, 24, 0, 6.29); ctx.fill();
  ctx.fillStyle = d.hat; ctx.beginPath(); ctx.ellipse(322, 534, 34, 11, 0, 0, 6.29); ctx.fill();
  ctx.fillRect(304, 506, 36, 26);
  text(ctx, d.name, 386, 536, 25, P.ink, 900);
  text(ctx, d.role, 386, 562, 16, '#8a623e');
  let y = 596;
  for (const line of d.lines) { text(ctx, '“' + line + '”', 386, y, 19, '#33424e', 600); y += 27; }
  text(ctx, 'E / click to close', 1000, 660, 15, '#8a623e', 700, 'right');
}
function drawAtlas(ctx, state) {
  ctx.fillStyle = 'rgba(20,32,43,.72)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 90, 36, 1100, 648, 0.98);
  text(ctx, 'Chart of Lantern Vale — the Dawn Road', 640, 84, 31, P.ink, 900, 'center');
  paintMap(ctx, 140, 104, 1000, 500, state, true);
  const q = currentQuest(state.quest);
  text(ctx, q ? `➤ Route to ${q.target.label}: follow the dashed ember line.  M / Esc to close.`
              : 'Every road is yours.  M / Esc to close.', 640, 646, 19, P.teal, 700, 'center');
}
function drawTitle(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, 'rgba(20,32,43,.18)'); grad.addColorStop(1, 'rgba(20,32,43,.78)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 720);
  text(ctx, 'LANTERN VALE', 640, 470, 76, '#fff7e6', 900, 'center');
  text(ctx, 'Chart the Dawn Road — an open-world errand across one small, lamplit vale', 640, 512, 22, '#ffe9a8', 600, 'center');
  panel(ctx, 390, 540, 500, 118, 0.96);
  text(ctx, 'WASD / click — walk the vale      Shift — sprint', 640, 578, 18, P.ink, 700, 'center');
  text(ctx, 'E — talk & light beacons      F — drive the cart      M — map', 640, 606, 18, P.ink, 700, 'center');
  const pulse = 0.72 + Math.sin(state.time * 4) * 0.28;
  ctx.globalAlpha = pulse;
  text(ctx, 'Press Enter or click to set out', 640, 642, 19, P.ember, 900, 'center');
  ctx.globalAlpha = 1;
}
