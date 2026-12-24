// Painting the vale: terrain, the Dawn Road, river and lake, landmark
// buildings, forest, and every living sprite — all procedural canvas art.
import { PALETTE as P, WORLD_W, WORLD_H, hash2, clamp } from './config.js';
import { ROADS, RIVER, LAKE, BRIDGE, HOUSES, TREES, ROCKS, FLOWERS, TUFTS,
         LANDMARKS, BEACONS } from './world.js';

const inView = (cam, x, y, m = 90) =>
  x > cam.x - m && x < cam.x + 1280 + m && y > cam.y - m && y < cam.y + 720 + m;

export function drawTerrain(ctx, cam, time) {
  ctx.fillStyle = P.grassA; ctx.fillRect(cam.x, cam.y, 1280, 720);
  // Mown patches and meadow variation on a coarse seeded grid.
  const cell = 180;
  for (let gx = Math.floor(cam.x / cell); gx * cell < cam.x + 1280; gx++)
    for (let gy = Math.floor(cam.y / cell); gy * cell < cam.y + 720; gy++) {
      const h = hash2(gx, gy);
      ctx.fillStyle = h > 0.66 ? P.meadow : h > 0.33 ? P.grassA : P.grassB;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(gx * cell, gy * cell, cell + 1, cell + 1);
    }
  ctx.globalAlpha = 1;
  // Barley fields south, sand shore north-east, snow cap on Pale Peak.
  ctx.fillStyle = '#dcb45e';
  for (const [x, y, w, h] of [[1320,2240,520,240],[1900,2280,420,200],[1080,2260,220,180]]) {
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(146,104,32,.45)'; ctx.lineWidth = 3;
    for (let i = 1; i < 8; i++) { ctx.beginPath(); ctx.moveTo(x, y + h*i/8); ctx.lineTo(x + w, y + h*i/8); ctx.stroke(); }
  }
  ctx.fillStyle = P.sand;
  ctx.beginPath(); ctx.ellipse(3160, 420, 620, 430, -0.4, 0, 6.29); ctx.fill();
  ctx.fillStyle = P.water;
  ctx.beginPath(); ctx.ellipse(3480, 300, 520, 380, -0.4, 0, 6.29); ctx.fill();
  const snow = ctx.createRadialGradient(3160, 2140, 60, 3160, 2140, 480);
  snow.addColorStop(0, P.snow); snow.addColorStop(0.62, '#cfdcd8'); snow.addColorStop(1, 'rgba(207,220,216,0)');
  ctx.fillStyle = snow;
  ctx.beginPath(); ctx.arc(3160, 2140, 480, 0, 6.29); ctx.fill();
  // Mirror Lake and the River Liss, with a slow sparkle.
  ctx.fillStyle = P.waterDeep;
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx + 16, LAKE.ry + 16, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = P.water;
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = P.water; ctx.lineWidth = 148; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); RIVER.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 4;
  for (let i = 0; i < 26; i++) {
    const x = LAKE.x - 240 + hash2(i, 3) * 480, y = LAKE.y - 130 + hash2(i, 5) * 260;
    if (!inView(cam, x, y)) continue;
    const w = 18 + 14 * Math.sin(time * 1.6 + i * 1.7);
    ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  // The Dawn Road: pale dirt with a darker worn edge.
  for (const [width, style] of [[46, 'rgba(146,110,64,.55)'], [36, P.road]]) {
    ctx.strokeStyle = style; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const road of ROADS) {
      ctx.beginPath(); road.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    }
  }
  drawBridge(ctx);
  for (const t of TUFTS) if (inView(cam, t.x, t.y, 30)) {
    ctx.strokeStyle = 'rgba(47,107,70,.7)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y); ctx.lineTo(t.x - 4 * t.s, t.y - 9 * t.s);
    ctx.moveTo(t.x, t.y); ctx.lineTo(t.x + 4 * t.s, t.y - 10 * t.s); ctx.stroke();
  }
  for (const f of FLOWERS) if (inView(cam, f.x, f.y, 30)) {
    ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x, f.y, 3.4, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#fff7e6'; ctx.beginPath(); ctx.arc(f.x, f.y, 1.4, 0, 6.29); ctx.fill();
  }
}

function drawBridge(ctx) {
  const { x, y, w, h } = BRIDGE;
  ctx.fillStyle = '#9aa0a6'; ctx.fillRect(x - w/2, y - h/2, w, h);
  ctx.fillStyle = '#b7bcc0'; ctx.fillRect(x - w/2, y - h/2 + 10, w, h - 20);
  ctx.strokeStyle = 'rgba(60,66,72,.5)'; ctx.lineWidth = 3;
  for (let i = 0; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(x - w/2 + w*i/10, y - h/2 + 8); ctx.lineTo(x - w/2 + w*i/10, y + h/2 - 8); ctx.stroke(); }
  ctx.fillStyle = '#7d838a';
  ctx.fillRect(x - w/2, y - h/2, w, 10); ctx.fillRect(x - w/2, y + h/2 - 10, w, 10);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    ctx.fillStyle = '#6d737a'; ctx.beginPath();
    ctx.arc(x + sx * (w/2 - 16), y + sy * (h/2 - 5), 11, 0, 6.29); ctx.fill();
    ctx.fillStyle = P.gold; ctx.beginPath();
    ctx.arc(x + sx * (w/2 - 16), y + sy * (h/2 - 5), 5, 0, 6.29); ctx.fill();
  }
}

function shadow(ctx, x, y, rx, ry = rx * 0.36) {
  ctx.fillStyle = 'rgba(30,48,38,.28)';
  ctx.beginPath(); ctx.ellipse(x + 8, y + 6, rx, ry, 0, 0, 6.29); ctx.fill();
}
function drawTree(ctx, t, time) {
  const s = t.s, sway = Math.sin(time * 1.1 + t.x * 0.02) * 2;
  shadow(ctx, t.x, t.y + 26 * s, 30 * s);
  ctx.fillStyle = P.trunk; ctx.fillRect(t.x - 5 * s, t.y + 8 * s, 10 * s, 24 * s);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i === 2 ? P.pine : P.pineDark;
    const w = (44 - i * 11) * s, top = t.y - (58 - i * 26) * s + sway * i * 0.4;
    ctx.beginPath();
    ctx.moveTo(t.x + sway, top); ctx.lineTo(t.x - w, top + 52 * s); ctx.lineTo(t.x + w, top + 52 * s);
    ctx.closePath(); ctx.fill();
  }
  if (t.hue > 0.82) { ctx.fillStyle = '#e8a13c'; ctx.beginPath(); ctx.arc(t.x - 12*s, t.y - 18*s, 5*s, 0, 6.29); ctx.arc(t.x + 14*s, t.y - 34*s, 5*s, 0, 6.29); ctx.fill(); }
}
function drawHouse(ctx, h) {
  shadow(ctx, h.x, h.y + h.h/2, h.w * 0.58);
  ctx.fillStyle = P.wall; ctx.fillRect(h.x - h.w/2, h.y - h.h/2 + 22, h.w, h.h - 22);
  ctx.fillStyle = 'rgba(109,74,47,.25)';
  for (let i = 1; i < 4; i++) ctx.fillRect(h.x - h.w/2, h.y - h.h/2 + 22 + (h.h-22)*i/4, h.w, 3);
  ctx.fillStyle = h.roof;
  ctx.beginPath();
  ctx.moveTo(h.x - h.w/2 - 14, h.y - h.h/2 + 30); ctx.lineTo(h.x, h.y - h.h/2 - 34);
  ctx.lineTo(h.x + h.w/2 + 14, h.y - h.h/2 + 30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.18)';
  ctx.beginPath(); ctx.moveTo(h.x, h.y - h.h/2 - 34); ctx.lineTo(h.x + h.w/2 + 14, h.y - h.h/2 + 30); ctx.lineTo(h.x, h.y - h.h/2 + 30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.wood; ctx.fillRect(h.x - 15, h.y + h.h/2 - 46, 30, 46);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(h.x - h.w/2 + 16, h.y + 2, 24, 24); ctx.fillRect(h.x + h.w/2 - 40, h.y + 2, 24, 24);
  ctx.strokeStyle = P.wood; ctx.lineWidth = 3;
  ctx.strokeRect(h.x - h.w/2 + 16, h.y + 2, 24, 24); ctx.strokeRect(h.x + h.w/2 - 40, h.y + 2, 24, 24);
  label(ctx, h.label, h.x, h.y + h.h/2 + 24, 15);
}
export function label(ctx, text, x, y, size = 17, color = '#fff7e6') {
  ctx.font = `700 ${size}px Georgia, serif`; ctx.textAlign = 'center';
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(33,48,58,.75)';
  ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y);
}

function drawLandmarks(ctx, cam, time, lit) {
  // Gullspire Light: striped tower, rotating beam.
  const lx = 2920, ly = 620;
  if (inView(cam, lx, ly, 420)) {
    shadow(ctx, lx, ly + 70, 66);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#f6ead2' : '#c14b38';
      const w = 76 - i * 7;
      ctx.fillRect(lx - w/2, ly + 64 - (i + 1) * 38, w, 38);
    }
    ctx.fillStyle = P.ink; ctx.fillRect(lx - 24, ly - 164, 48, 40);
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(lx, ly - 144, 15, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#8a3b2c';
    ctx.beginPath(); ctx.moveTo(lx - 34, ly - 164); ctx.lineTo(lx, ly - 204); ctx.lineTo(lx + 34, ly - 164); ctx.closePath(); ctx.fill();
    const beam = time * 0.45;
    const grad = ctx.createRadialGradient(lx, ly - 144, 10, lx, ly - 144, 430);
    grad.addColorStop(0, 'rgba(255,233,168,.5)'); grad.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(lx, ly - 144);
    ctx.arc(lx, ly - 144, 430, beam - 0.16, beam + 0.16); ctx.closePath(); ctx.fill();
    label(ctx, 'Gullspire Light', lx, ly + 104, 19);
  }
  // Old Marn Windmill: stone tower, turning sails.
  const wx = 2260, wy = 1960;
  if (inView(cam, wx, wy, 320)) {
    shadow(ctx, wx, wy + 78, 70);
    ctx.fillStyle = '#d8c9a8';
    ctx.beginPath(); ctx.moveTo(wx - 52, wy + 80); ctx.lineTo(wx - 34, wy - 92);
    ctx.lineTo(wx + 34, wy - 92); ctx.lineTo(wx + 52, wy + 80); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a3b2c';
    ctx.beginPath(); ctx.moveTo(wx - 46, wy - 92); ctx.lineTo(wx, wy - 148); ctx.lineTo(wx + 46, wy - 92); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.wood; ctx.fillRect(wx - 16, wy + 34, 32, 46);
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(wx - 12, wy - 46, 24, 24);
    ctx.save(); ctx.translate(wx, wy - 108); ctx.rotate(time * 0.55);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#f6ead2'; ctx.fillRect(6, -13, 118, 26);
      ctx.strokeStyle = P.wood; ctx.lineWidth = 4; ctx.strokeRect(6, -13, 118, 26);
      ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(124, 0); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = P.wood; ctx.beginPath(); ctx.arc(wx, wy - 108, 13, 0, 6.29); ctx.fill();
    label(ctx, 'Old Marn Windmill', wx, wy + 116, 19);
  }
  // Standing Stones ring.
  if (inView(cam, 620, 640, 300)) {
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * 6.283, x = 620 + Math.cos(a) * 104, y = 640 + Math.sin(a) * 72;
      shadow(ctx, x, y + 30, 24);
      ctx.fillStyle = i % 2 ? '#8d9299' : '#7a8087';
      ctx.beginPath();
      ctx.moveTo(x - 18, y + 34); ctx.lineTo(x - 13, y - 44 - (i % 3) * 10);
      ctx.lineTo(x + 13, y - 52 - (i % 2) * 12); ctx.lineTo(x + 18, y + 34);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(x - 13, y - 44, 8, 74);
    }
    label(ctx, 'Standing Stones', 620, 770, 19);
  }
  // Thornkeep Ruin: broken towers and ivy.
  if (inView(cam, 1960, 700, 340)) {
    shadow(ctx, 1960, 800, 130);
    ctx.fillStyle = '#9aa0a6'; ctx.fillRect(1860, 640, 200, 150);
    ctx.fillStyle = '#848b92'; ctx.fillRect(1840, 540, 74, 250); ctx.fillRect(2010, 580, 70, 210);
    ctx.fillStyle = '#6d737a';
    for (let i = 0; i < 4; i++) ctx.fillRect(1846 + i * 18, 522 - (i % 2) * 14, 14, 26);
    ctx.fillStyle = P.ink; ctx.fillRect(1936, 716, 48, 74);
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(1866, 590, 20, 30); ctx.fillRect(2034, 630, 20, 30);
    ctx.fillStyle = 'rgba(47,107,70,.85)';
    for (let i = 0; i < 22; i++) {
      const x = 1850 + hash2(i, 9) * 220, y = 560 + hash2(i, 15) * 220;
      ctx.beginPath(); ctx.arc(x, y, 12 + hash2(i, 21) * 16, 0, 6.29); ctx.fill();
    }
    label(ctx, 'Thornkeep Ruin', 1960, 836, 19);
  }
  // Pale Peak summit crags.
  if (inView(cam, 3160, 2140, 420)) {
    for (const [dx, dy, s] of [[-170, 80, 0.72], [150, 110, 0.6], [10, 10, 0.92], [-70, 150, 0.55]]) {
      ctx.fillStyle = '#aeb8bc';
      ctx.beginPath();
      ctx.moveTo(3160 + dx - 110*s, 2140 + dy + 90*s); ctx.lineTo(3160 + dx, 2140 + dy - 130*s);
      ctx.lineTo(3160 + dx + 110*s, 2140 + dy + 90*s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(3160 + dx - 42*s, 2140 + dy - 52*s); ctx.lineTo(3160 + dx, 2140 + dy - 130*s);
      ctx.lineTo(3160 + dx + 42*s, 2140 + dy - 52*s); ctx.lineTo(3160 + dx + 12*s, 2140 + dy - 34*s);
      ctx.lineTo(3160 + dx - 14*s, 2140 + dy - 40*s); ctx.closePath(); ctx.fill();
    }
    label(ctx, 'Pale Peak', 3160, 2400, 19);
  }
  label(ctx, 'Emberwick Village', 760, 1620, 20);
  label(ctx, 'Dawn Market', 1080, 1480, 18);
  label(ctx, 'Stonebridge', 1620, 1410, 18);
  label(ctx, 'Mirror Lake', 1240, 980, 18, '#eaf6fb');
  label(ctx, 'Barley Farm', 1560, 1980, 18);
  // Beacons: stone bowls, flame when lit.
  for (const b of BEACONS) {
    if (!inView(cam, b.x, b.y, 200)) continue;
    shadow(ctx, b.x, b.y + 26, 34);
    ctx.fillStyle = '#7a8087';
    ctx.beginPath(); ctx.moveTo(b.x - 26, b.y + 30); ctx.lineTo(b.x - 14, b.y - 18);
    ctx.lineTo(b.x + 14, b.y - 18); ctx.lineTo(b.x + 26, b.y + 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d646b'; ctx.beginPath(); ctx.ellipse(b.x, b.y - 20, 30, 11, 0, 0, 6.29); ctx.fill();
    if (lit.has(b.id)) {
      const f = 1 + Math.sin(time * 11 + b.x) * 0.14;
      const grad = ctx.createRadialGradient(b.x, b.y - 46, 4, b.x, b.y - 46, 90);
      grad.addColorStop(0, 'rgba(255,214,120,.9)'); grad.addColorStop(1, 'rgba(226,96,60,0)');
      ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(b.x, b.y - 46, 90, 0, 6.29); ctx.fill();
      ctx.fillStyle = P.ember;
      ctx.beginPath(); ctx.moveTo(b.x - 17, b.y - 22);
      ctx.quadraticCurveTo(b.x, b.y - 92 * f, b.x + 17, b.y - 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = P.gold;
      ctx.beginPath(); ctx.moveTo(b.x - 9, b.y - 22);
      ctx.quadraticCurveTo(b.x, b.y - 62 * f, b.x + 9, b.y - 22); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = P.wood; ctx.fillRect(b.x - 16, b.y - 30, 32, 8);
      label(ctx, '◇ beacon', b.x, b.y - 48, 15, '#ffe9a8');
    }
  }
}

export function drawWorldObjects(ctx, cam, time, lit) {
  for (const h of HOUSES) if (inView(cam, h.x, h.y, 240)) drawHouse(ctx, h);
  drawLandmarks(ctx, cam, time, lit);
  const sorted = TREES.filter(t => inView(cam, t.x, t.y, 140)).sort((a, b) => a.y - b.y);
  for (const t of sorted) drawTree(ctx, t, time);
  for (const r of ROCKS) if (inView(cam, r.x, r.y, 80)) {
    shadow(ctx, r.x, r.y + 12 * r.s, 22 * r.s);
    ctx.fillStyle = '#8d9299';
    ctx.beginPath();
    ctx.moveTo(r.x - 24*r.s, r.y + 14*r.s); ctx.lineTo(r.x - 10*r.s, r.y - 18*r.s);
    ctx.lineTo(r.x + 14*r.s, r.y - 22*r.s); ctx.lineTo(r.x + 26*r.s, r.y + 14*r.s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    ctx.beginPath(); ctx.moveTo(r.x - 10*r.s, r.y - 18*r.s); ctx.lineTo(r.x + 14*r.s, r.y - 22*r.s); ctx.lineTo(r.x + 4*r.s, r.y); ctx.closePath(); ctx.fill();
  }
}


// Roadside furniture that makes the route feel travelled: lantern posts
// along the Dawn Road, signposts at junctions, market awnings, farm fences.
export function drawProps(ctx, cam, time) {
  for (const road of ROADS) for (let i = 0; i < road.length - 1; i++) {
    const [ax, ay] = road[i], [bx, by] = road[i + 1];
    const len = Math.hypot(bx - ax, by - ay), steps = Math.floor(len / 300);
    for (let s = 1; s <= steps; s++) {
      const t = s / (steps + 1), x = ax + (bx - ax) * t, y = ay + (by - ay) * t - 34;
      if (!inView(cam, x, y, 80)) continue;
      ctx.strokeStyle = '#4c3620'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y + 34); ctx.lineTo(x, y - 26); ctx.stroke();
      const glow = ctx.createRadialGradient(x, y - 34, 2, x, y - 34, 46);
      glow.addColorStop(0, 'rgba(255,214,120,.75)'); glow.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 34, 46, 0, 6.29); ctx.fill();
      ctx.fillStyle = P.gold; ctx.fillRect(x - 8, y - 44, 16, 20);
      ctx.strokeStyle = P.ink; ctx.lineWidth = 2.5; ctx.strokeRect(x - 8, y - 44, 16, 20);
      ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.arc(x, y - 34, 5, 0, 6.29); ctx.fill();
    }
  }
  const signs = [[1080,1620,'Stonebridge →'],[1620,1430,'← Emberwick · Gullspire →'],
                 [2260,1880,'Windmill · Pale Peak →'],[1240,900,'Mirror Lake']];
  for (const [x, y, s] of signs) {
    if (!inView(cam, x, y, 160)) continue;
    ctx.strokeStyle = '#6d4a2f'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x, y + 30); ctx.lineTo(x, y - 34); ctx.stroke();
    ctx.fillStyle = '#a5764a';
    ctx.beginPath(); ctx.roundRect(x - 86, y - 62, 172, 30, 6); ctx.fill();
    ctx.strokeStyle = '#6d4a2f'; ctx.lineWidth = 2.5; ctx.stroke();
    label(ctx, s, x, y - 41, 15, '#fff7e6');
  }
  for (const [x, y, c] of [[1000,1660,'#e2603c'],[1130,1580,'#2e7d7b'],[1040,1740,'#f2b544']]) {
    if (!inView(cam, x, y, 160)) continue;
    shadow(ctx, x, y + 34, 62);
    ctx.fillStyle = '#8a623e'; ctx.fillRect(x - 54, y, 108, 34);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#f6ead2' : c;
      ctx.beginPath();
      ctx.moveTo(x - 66 + i * 22, y - 6); ctx.lineTo(x - 55 + i * 22, y - 44);
      ctx.lineTo(x - 44 + i * 22, y - 6); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#e8a13c';
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(x - 42 + i * 14, y + 12, 7, 0, 6.29); ctx.fill(); }
  }
  ctx.strokeStyle = '#8a623e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const [x1, y1, x2, y2] of [[1300,2210,1900,2210],[1300,2210,1300,2440],[1900,2210,1900,2440]]) {
    if (!inView(cam, (x1+x2)/2, (y1+y2)/2, 420)) continue;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    const n = Math.floor(Math.hypot(x2-x1, y2-y1) / 70);
    for (let i = 0; i <= n; i++) {
      const x = x1 + (x2-x1)*i/n, y = y1 + (y2-y1)*i/n;
      ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x, y + 14); ctx.stroke();
    }
  }
  // Village well on the green.
  if (inView(cam, 760, 1800, 160)) {
    shadow(ctx, 760, 1836, 44);
    ctx.fillStyle = '#8d9299'; ctx.beginPath(); ctx.ellipse(760, 1816, 42, 26, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = P.waterDeep; ctx.beginPath(); ctx.ellipse(760, 1812, 32, 18, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#6d4a2f'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(726, 1816); ctx.lineTo(726, 1752); ctx.moveTo(794, 1816); ctx.lineTo(794, 1752); ctx.stroke();
    ctx.fillStyle = '#b5503c';
    ctx.beginPath(); ctx.moveTo(712, 1756); ctx.lineTo(760, 1722); ctx.lineTo(808, 1756); ctx.closePath(); ctx.fill();
  }
}

export function drawPickups(ctx, cam, time, herbs, coins, crystals) {
  for (const c of coins) if (!c.taken && inView(cam, c.x, c.y, 40)) {
    const bob = Math.sin(time * 3 + c.x * 0.05) * 3;
    ctx.fillStyle = P.gold; ctx.beginPath(); ctx.arc(c.x, c.y + bob, 9, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#b97e1e'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#fff3cf'; ctx.font = '700 11px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('¢', c.x, c.y + bob + 4);
  }
  for (const h of herbs) if (!h.taken && inView(cam, h.x, h.y, 60)) {
    const pulse = 1 + Math.sin(time * 4 + h.x) * 0.18;
    const grad = ctx.createRadialGradient(h.x, h.y, 2, h.x, h.y, 44 * pulse);
    grad.addColorStop(0, 'rgba(255,233,168,.85)'); grad.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(h.x, h.y, 44 * pulse, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#3f7d5a'; ctx.lineWidth = 4;
    for (const dx of [-9, 0, 9]) { ctx.beginPath(); ctx.moveTo(h.x + dx, h.y + 14); ctx.quadraticCurveTo(h.x + dx * 1.6, h.y - 8, h.x + dx * 2, h.y - 22); ctx.stroke(); }
    ctx.fillStyle = '#ffe9a8';
    for (const dx of [-18, 0, 18]) { ctx.beginPath(); ctx.arc(h.x + dx, h.y - 24, 7, 0, 6.29); ctx.fill(); }
    label(ctx, 'dawn herb', h.x, h.y + 38, 14, '#ffe9a8');
  }
  for (const c of crystals) if (!c.taken && inView(cam, c.x, c.y, 60)) {
    const bob = Math.sin(time * 2.4 + c.y) * 4;
    ctx.fillStyle = '#7fd4e8';
    ctx.beginPath(); ctx.moveTo(c.x, c.y - 30 + bob); ctx.lineTo(c.x + 14, c.y + bob);
    ctx.lineTo(c.x, c.y + 22 + bob); ctx.lineTo(c.x - 14, c.y + bob); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath(); ctx.moveTo(c.x, c.y - 30 + bob); ctx.lineTo(c.x + 7, c.y + bob); ctx.lineTo(c.x, c.y + 22 + bob); ctx.closePath(); ctx.fill();
    label(ctx, '✦', c.x, c.y - 42 + bob, 17, '#bdeffb');
  }
}

function drawPerson(ctx, x, y, coat, hat, walk, dir, name, role) {
  shadow(ctx, x, y + 24, 22);
  const step = Math.sin(walk) * 7;
  ctx.strokeStyle = '#3c4a55'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 6, y + 10); ctx.lineTo(x - 6 + step * 0.5, y + 27); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6, y + 10); ctx.lineTo(x + 6 - step * 0.5, y + 27); ctx.stroke();
  ctx.fillStyle = coat;
  ctx.beginPath(); ctx.moveTo(x - 16, y + 16); ctx.quadraticCurveTo(x - 18, y - 22, x, y - 26);
  ctx.quadraticCurveTo(x + 18, y - 22, x + 16, y + 16); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = coat; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x - 14, y - 12); ctx.lineTo(x - 22, y + 8 - step * 0.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 14, y - 12); ctx.lineTo(x + 22, y + 8 + step * 0.6); ctx.stroke();
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(x, y - 38, 14, 0, 6.29); ctx.fill();
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.ellipse(x, y - 48, 20, 7, 0, 0, 6.29); ctx.fill();
  ctx.fillRect(x - 11, y - 64, 22, 17);
  ctx.fillStyle = P.ink;
  const ex = Math.cos(dir) * 4;
  ctx.beginPath(); ctx.arc(x - 5 + ex, y - 38, 2.2, 0, 6.29); ctx.arc(x + 5 + ex, y - 38, 2.2, 0, 6.29); ctx.fill();
  if (name) { label(ctx, name, x, y - 78, 16); if (role) label(ctx, role, x, y - 60, 12, '#e3d0a8'); }
}
export function drawPlayer(ctx, p, time, seated = false) {
  // Lantern glow the chart-maker carries everywhere.
  const grad = ctx.createRadialGradient(p.x + 24, p.y - 6, 4, p.x + 24, p.y - 6, 120);
  grad.addColorStop(0, 'rgba(255,214,120,.55)'); grad.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(p.x + 24, p.y - 6, 120, 0, 6.29); ctx.fill();
  drawPerson(ctx, p.x, p.y, '#2e7d7b', '#e2603c', p.walk, p.dir, seated ? null : 'You · chart-maker', null);
  ctx.fillStyle = P.gold; ctx.fillRect(p.x + 18, p.y - 16, 13, 17);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 2.5; ctx.strokeRect(p.x + 18, p.y - 16, 13, 17);
  ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.arc(p.x + 24.5, p.y - 7.5, 4, 0, 6.29); ctx.fill();
  // Route scarf streaming behind.
  ctx.strokeStyle = '#f2b544'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p.x, p.y - 30);
  ctx.quadraticCurveTo(p.x - Math.cos(p.dir) * 30, p.y - 26 + Math.sin(time * 6) * 4,
                       p.x - Math.cos(p.dir) * 48, p.y - 18 + Math.sin(time * 6 + 1) * 6);
  ctx.stroke();
}
export function drawNpc(ctx, npc, time, questHere) {
  drawPerson(ctx, npc.x, npc.y, npc.coat, npc.hat, Math.sin(time * 1.4 + npc.x) * 0.6, Math.PI / 2, npc.name, null);
  if (questHere) {
    const bob = Math.sin(time * 4) * 5;
    ctx.fillStyle = P.gold; ctx.beginPath(); ctx.arc(npc.x, npc.y - 112 + bob, 17, 0, 6.29); ctx.fill();
    ctx.strokeStyle = P.ink; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = P.ink; ctx.font = '900 24px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('!', npc.x, npc.y - 104 + bob);
  }
}
export function drawCart(ctx, cart, time, occupied) {
  ctx.save(); ctx.translate(cart.x, cart.y); ctx.rotate(cart.angle);
  shadow(ctx, 0, 26, 74, 30);
  ctx.fillStyle = '#8a623e'; ctx.fillRect(-62, -30, 124, 60);
  ctx.fillStyle = '#a5764a'; ctx.fillRect(-62, -30, 124, 14); ctx.fillRect(-62, 16, 124, 14);
  ctx.fillStyle = '#e8cf96';
  for (const [x, y] of [[-34, -8], [2, 6], [34, -10]]) {
    ctx.beginPath(); ctx.ellipse(x, y, 24, 16, 0.3, 0, 6.29); ctx.fill();
  }
  ctx.fillStyle = '#6d4a2f'; ctx.fillRect(48, -26, 20, 52);
  for (const [x, y] of [[-42, -38], [-42, 38], [42, -38], [42, 38]]) {
    ctx.fillStyle = '#4c3620'; ctx.beginPath(); ctx.arc(x, y, 19, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
    const spin = time * cart.speed * 0.02;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(spin + i * 2.09) * 16, y + Math.sin(spin + i * 2.09) * 16); ctx.stroke();
    }
    ctx.fillStyle = P.gold; ctx.beginPath(); ctx.arc(x, y, 5, 0, 6.29); ctx.fill();
  }
  // Pony at the front, lanterns on the corners.
  ctx.fillStyle = '#7a5a44';
  ctx.beginPath(); ctx.ellipse(104, 0, 40, 22, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(146, -4, 20, 13, -0.4, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#4c3620';
  ctx.beginPath(); ctx.ellipse(128, -14, 22, 8, -0.5, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  const trot = Math.sin(time * 9) * clamp(Math.abs(cart.speed) / 40, 0, 9);
  for (const [x, y, ph] of [[84, -14, 0], [84, 14, 3.1], [122, -14, 3.1], [122, 14, 0]]) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + trot * Math.cos(ph), y + Math.sign(y) * 12); ctx.stroke();
  }
  ctx.strokeStyle = '#6d4a2f'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(62, -18); ctx.lineTo(96, -12); ctx.moveTo(62, 18); ctx.lineTo(96, 12); ctx.stroke();
  for (const y of [-34, 34]) {
    ctx.fillStyle = P.gold; ctx.fillRect(52, y - 7, 13, 15);
    ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.arc(58.5, y, 4, 0, 6.29); ctx.fill();
  }
  ctx.restore();
  if (!occupied) label(ctx, 'Miller’s cart · F to drive', cart.x, cart.y - 84, 16, '#ffe9a8');
}
export function drawAnimals(ctx, cam, animals, birds) {
  for (const a of animals) {
    if (!inView(cam, a.x, a.y, 80)) continue;
    shadow(ctx, a.x, a.y + 16, 26);
    if (a.kind === 'sheep') {
      ctx.fillStyle = '#f6f1e4';
      for (const [dx, dy, r] of [[0,0,24],[-18,4,16],[18,4,16],[0,-12,17]])
        { ctx.beginPath(); ctx.arc(a.x + dx, a.y + dy + (a.bob || 0), r, 0, 6.29); ctx.fill(); }
      ctx.fillStyle = '#4c4238'; ctx.beginPath();
      ctx.ellipse(a.x + Math.cos(a.dir) * 26, a.y + Math.sin(a.dir) * 10, 11, 8, a.dir, 0, 6.29); ctx.fill();
    } else {
      ctx.fillStyle = '#a5764a';
      ctx.beginPath(); ctx.ellipse(a.x, a.y + (a.bob || 0), 30, 17, a.dir, 0, 6.29); ctx.fill();
      const hx = a.x + Math.cos(a.dir) * 36, hy = a.y + Math.sin(a.dir) * 20 - 12;
      ctx.beginPath(); ctx.ellipse(hx, hy, 13, 9, a.dir, 0, 6.29); ctx.fill();
      ctx.strokeStyle = '#6d4a2f'; ctx.lineWidth = 3.5;
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(hx, hy - 6);
        ctx.lineTo(hx + s * 12, hy - 26); ctx.lineTo(hx + s * 20, hy - 30); ctx.stroke();
      }
      ctx.fillStyle = '#f6ead2';
      for (const [dx, dy] of [[-12,-4],[6,4],[14,-6]]) { ctx.beginPath(); ctx.arc(a.x+dx, a.y+dy, 4, 0, 6.29); ctx.fill(); }
    }
  }
  ctx.strokeStyle = 'rgba(33,48,58,.8)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const b of birds) {
    if (!inView(cam, b.x, b.y, 60)) continue;
    ctx.beginPath();
    ctx.moveTo(b.x - 15, b.y - (b.flap || 0)); ctx.quadraticCurveTo(b.x - 5, b.y + 4, b.x, b.y);
    ctx.quadraticCurveTo(b.x + 5, b.y + 4, b.x + 15, b.y - (b.flap || 0)); ctx.stroke();
  }
}
export function drawCloudShadows(ctx, cam, time) {
  ctx.fillStyle = 'rgba(38,66,84,.13)';
  for (let i = 0; i < 7; i++) {
    const x = ((hash2(i, 31) * 4200 + time * 17) % 4400) - 400;
    const y = hash2(i, 37) * WORLD_H;
    if (!inView(cam, x, y, 340)) continue;
    for (const [dx, dy, r] of [[0,0,190],[-150,30,130],[150,24,140],[40,-50,120]]) {
      ctx.beginPath(); ctx.ellipse(x + dx, y + dy, r, r * 0.42, 0, 0, 6.29); ctx.fill();
    }
  }
}
export { LANDMARKS };
