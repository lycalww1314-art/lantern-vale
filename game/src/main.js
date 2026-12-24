// Lantern Vale — Chart the Dawn Road. An open-world errand: walk or drive
// one lamplit vale, follow the traced route, light the three beacons.
import { VIEW_W, VIEW_H, WORLD_W, WORLD_H, TUNING, clamp, dist } from './config.js';
import { LANDMARKS, BEACONS, HERBS, COINS, CRYSTALS, COLLIDERS, inWater } from './world.js';
import { makePlayer, makeCart, NPCS, ANIMALS, BIRDS, wanderAnimals, driftBirds } from './entities.js';
import { questState, currentQuest, advanceQuest } from './quests.js';
import { drawTerrain, drawWorldObjects, drawPickups, drawPlayer, drawNpc,
         drawCart, drawAnimals, drawCloudShadows, drawProps } from './render.js';
import { drawHud } from './hud.js';
import { makeInput, moveVector, sprinting } from './input.js';
import { ensureAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function freshState() {
  for (const list of [HERBS, COINS, CRYSTALS]) for (const p of list) p.taken = false;
  return {
    time: 0, title: true, mapOpen: false, dialogue: null, prompt: '',
    banner: '', bannerUntil: 0, player: makePlayer(), cart: makeCart(),
    quest: questState(), discovered: new Set(['village']), lit: new Set(),
    clickTarget: null, stepTimer: 0, splashTimer: 0,
  };
}
let state = freshState();
const cam = { x: 0, y: 0 };

function banner(msg, seconds = 4.2) {
  state.banner = msg; state.bannerUntil = state.time + seconds;
}
function questEvent(event) {
  const before = currentQuest(state.quest);
  const msg = advanceQuest(state.quest, event);
  if (msg) {
    banner(msg, 5);
    sfx.quest();
    if (before) state.player.coins += before.reward;
  }
  return !!msg;
}
function nearestNpc() {
  let best = null, bd = TUNING.interactRange;
  for (const npc of NPCS) {
    const d = dist(state.player.x, state.player.y, npc.x, npc.y);
    if (d < bd) { bd = d; best = npc; }
  }
  return best;
}
function nearestBeacon() {
  return BEACONS.find(b => !state.lit.has(b.id) &&
    dist(state.player.x, state.player.y, b.x, b.y) < TUNING.interactRange + 14) || null;
}
function talkTo(npc) {
  state.dialogue = npc; sfx.talk();
  if (npc.id === 'elder') questEvent('talk-elder');
  if (npc.id === 'keeper') {
    if (questEvent('talk-keeper')) state.player.herbsCarried = 0;
  }
}
function interact() {
  ensureAudio();
  if (state.title) { state.title = false; return; }
  if (state.dialogue) { state.dialogue = null; return; }
  const npc = nearestNpc();
  if (npc && !state.player.inCart) { talkTo(npc); return; }
  const beacon = nearestBeacon();
  if (beacon && !state.player.inCart) {
    state.lit.add(beacon.id); sfx.beacon();
    if (!questEvent('beacon')) banner(`♨ ${beacon.name} lit (${state.lit.size}/3)`);
    // Retarget the traced route at the next dark beacon.
    const q = currentQuest(state.quest);
    if (q && q.id === 'beacons') {
      const next = BEACONS.find(b => !state.lit.has(b.id));
      if (next) q.target = { x: next.x, y: next.y, label: next.name };
    }
  }
}
function toggleCart() {
  ensureAudio();
  const p = state.player, c = state.cart;
  if (p.inCart) {
    p.inCart = false; c.parked = true; c.speed = 0;
    p.x = c.x + Math.cos(c.angle + Math.PI / 2) * 64;
    p.y = c.y + Math.sin(c.angle + Math.PI / 2) * 64;
    banner('Cart parked. The pony approves.');
    sfx.cart();
  } else if (dist(p.x, p.y, c.x, c.y) < 120) {
    p.inCart = true; c.parked = false; state.clickTarget = null;
    banner('Driving the miller’s cart — W/S reins, A/D steer, F to hop off');
    sfx.cart();
  }
}

const input = makeInput(canvas, {
  onKey(k) {
    ensureAudio();
    if (state.title && (k === 'enter' || k === ' ')) { state.title = false; return; }
    if (k === 'e') interact();
    else if (k === 'f') toggleCart();
    else if (k === 'm') state.mapOpen = !state.mapOpen;
    else if (k === 'escape') { state.mapOpen = false; state.dialogue = null; }
    else if (k === 'r') { state = freshState(); state.title = false; banner('A new chart, a fresh dawn.'); }
  },
  onClick(x, y) {
    ensureAudio();
    if (state.title) { state.title = false; return; }
    if (state.dialogue) { state.dialogue = null; return; }
    if (state.mapOpen) { state.mapOpen = false; return; }
    if (!state.player.inCart) state.clickTarget = { x: x + cam.x, y: y + cam.y };
  },
});

function blocked(x, y, radius) {
  if (x < 40 || y < 40 || x > WORLD_W - 40 || y > WORLD_H - 40) return true;
  if (inWater(x, y)) return true;
  return COLLIDERS.some(c => dist(x, y, c.x, c.y) < c.r + radius);
}
function movePlayer(dt) {
  const p = state.player;
  const v = moveVector(input.keys);
  let tx = v.x, ty = v.y;
  if (!tx && !ty && state.clickTarget) {
    const dx = state.clickTarget.x - p.x, dy = state.clickTarget.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d < 14) state.clickTarget = null;
    else { tx = dx / d; ty = dy / d; }
  }
  const wantSprint = sprinting(input.keys) && (tx || ty) && p.stamina > 1;
  const speed = wantSprint ? TUNING.sprintSpeed : TUNING.walkSpeed;
  p.stamina = clamp(p.stamina + (wantSprint ? -TUNING.staminaDrain : TUNING.staminaRegen) * dt, 0, TUNING.staminaMax);
  if (tx || ty) {
    p.dir = Math.atan2(ty, tx);
    p.walk += dt * (wantSprint ? 13 : 9);
    state.stepTimer -= dt;
    if (state.stepTimer <= 0) { state.stepTimer = wantSprint ? 0.26 : 0.36; sfx.step(); }
    const nx = p.x + tx * speed * dt, ny = p.y + ty * speed * dt;
    if (!blocked(nx, p.y, TUNING.playerRadius)) p.x = nx;
    else if (inWater(nx, p.y) && state.time > state.splashTimer) { state.splashTimer = state.time + 1.2; sfx.splash(); banner('Too deep to wade — Stonebridge is the dry crossing.'); }
    if (!blocked(p.x, ny, TUNING.playerRadius)) p.y = ny;
  }
}
function driveCart(dt) {
  const p = state.player, c = state.cart;
  const v = moveVector(input.keys);
  const throttle = -v.y; // W drives forward, S reins back
  c.speed += throttle * 340 * dt;
  c.speed -= c.speed * 1.15 * dt;
  c.speed = clamp(c.speed, -150, TUNING.cartSpeed);
  if (Math.abs(c.speed) > 4)
    c.angle += v.x * TUNING.cartTurn * dt * Math.sign(c.speed) * clamp(Math.abs(c.speed) / 160, 0.25, 1);
  const nx = c.x + Math.cos(c.angle) * c.speed * dt;
  const ny = c.y + Math.sin(c.angle) * c.speed * dt;
  if (!blocked(nx, ny, 34)) { c.x = nx; c.y = ny; }
  else { c.speed *= -0.25; if (state.time > state.splashTimer) { state.splashTimer = state.time + 1.2; banner('The pony refuses. Water and walls are not roads.'); } }
  p.x = c.x; p.y = c.y; p.dir = c.angle; p.walk += dt * 4;
  const q = currentQuest(state.quest);
  if (q && q.id === 'cart' && dist(c.x, c.y, 2260, 1960) < 230) questEvent('reach-windmill-by-cart');
}
function pickupsAndDiscovery() {
  const p = state.player;
  for (const h of HERBS) if (!h.taken && dist(p.x, p.y, h.x, h.y) < 46) {
    h.taken = true; p.herbsCarried++; sfx.herb();
    if (!questEvent('herb')) banner(`✿ Dawn herb gathered (${Math.min(state.quest.herbs + (currentQuest(state.quest)?.id === 'herbs' ? 0 : 0), 5)}/5 for the light)`);
  }
  for (const c of COINS) if (!c.taken && dist(p.x, p.y, c.x, c.y) < 42) {
    c.taken = true; p.coins++; sfx.coin();
  }
  for (const c of CRYSTALS) if (!c.taken && dist(p.x, p.y, c.x, c.y) < 48) {
    c.taken = true; p.crystals++; sfx.crystal();
    banner(`✦ Vale crystal found (${p.crystals}/6) — off-road pays.`);
  }
  for (const l of LANDMARKS) {
    if (!state.discovered.has(l.id) && dist(p.x, p.y, l.x, l.y) < TUNING.discoverRange) {
      state.discovered.add(l.id); sfx.discover();
      banner(`⌂ Discovered: ${l.name} — ${l.blurb}`);
    }
  }
}
function updatePrompt() {
  const p = state.player;
  if (state.title || state.dialogue || state.mapOpen) { state.prompt = ''; return; }
  const npc = nearestNpc(), beacon = nearestBeacon();
  if (p.inCart) state.prompt = 'F — hop off the cart';
  else if (npc) state.prompt = `E — talk to ${npc.name}`;
  else if (beacon) state.prompt = `E — light the ${beacon.name}`;
  else if (dist(p.x, p.y, state.cart.x, state.cart.y) < 120) state.prompt = 'F — drive the miller’s cart';
  else state.prompt = '';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  state.time += dt;
  if (!state.title && !state.mapOpen && !state.dialogue) {
    if (state.player.inCart) driveCart(dt); else movePlayer(dt);
    pickupsAndDiscovery();
  }
  wanderAnimals(ANIMALS, dt, state.time);
  driftBirds(BIRDS, dt, state.time);
  updatePrompt();
  cam.x = clamp(state.player.x - VIEW_W / 2, 0, WORLD_W - VIEW_W);
  cam.y = clamp(state.player.y - VIEW_H / 2, 0, WORLD_H - VIEW_H);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawTerrain(ctx, cam, state.time);
  drawPickups(ctx, cam, state.time, HERBS, COINS, CRYSTALS);
  drawProps(ctx, cam, state.time);
  drawWorldObjects(ctx, cam, state.time, state.lit);
  drawAnimals(ctx, cam, ANIMALS, BIRDS);
  for (const npc of NPCS) {
    const q = currentQuest(state.quest);
    const questHere = q && ((q.id === 'elder' || q.id === 'home') && npc.id === 'elder' ||
                            q.id === 'deliver' && npc.id === 'keeper');
    drawNpc(ctx, npc, state.time, questHere);
  }
  drawCart(ctx, state.cart, state.time, state.player.inCart);
  if (!state.player.inCart) drawPlayer(ctx, state.player, state.time);
  else drawPlayer(ctx, { ...state.player, x: state.cart.x - Math.cos(state.cart.angle) * 26,
                         y: state.cart.y - Math.sin(state.cart.angle) * 26 - 6 }, state.time, true);
  drawCloudShadows(ctx, cam, state.time);
  // Click-to-stroll marker and quest direction arrow at the screen edge.
  if (state.clickTarget) {
    ctx.strokeStyle = '#f2b544'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(state.clickTarget.x, state.clickTarget.y, 14 + Math.sin(state.time * 6) * 4, 0, 6.29); ctx.stroke();
  }
  ctx.restore();
  const q = currentQuest(state.quest);
  if (q && !state.title) {
    const dx = q.target.x - state.player.x, dy = q.target.y - state.player.y;
    if (Math.hypot(dx, dy) > 420) {
      const a = Math.atan2(dy, dx);
      const ax = clamp(VIEW_W/2 + Math.cos(a) * 520, 70, VIEW_W - 70);
      const ay = clamp(VIEW_H/2 + Math.sin(a) * 280, 180, VIEW_H - 150);
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(a);
      ctx.fillStyle = '#e2603c'; ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(-14, -13); ctx.lineTo(-7, 0); ctx.lineTo(-14, 13);
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }
  drawHud(ctx, state);
  requestAnimationFrame(frame);
}

// Screenshot poses (?shot=cover|bridge|map|beacon): real gameplay states,
// posed so each frame shows the map, route, landmarks and current task.
function pose(name) {
  const p = state.player;
  state.title = false;
  if (name === 'cover') {
    p.x = 812; p.y = 1892; p.dir = -0.7; p.coins = 12; p.herbsCarried = 2;
    state.quest.index = 1; state.quest.herbs = 2;
    state.discovered = new Set(['village', 'market', 'lake']);
    banner('', 0);
  } else if (name === 'bridge') {
    state.quest.index = 2; p.herbsCarried = 5; p.coins = 27;
    state.cart.x = 1620; state.cart.y = 1500; state.cart.angle = -0.32; state.cart.speed = 260;
    p.inCart = true; p.x = 1620; p.y = 1500; p.dir = -0.32;
    state.discovered = new Set(['village', 'market', 'lake', 'bridge', 'farm']);
    banner('Driving the miller’s cart — Stonebridge over the Liss', 30);
  } else if (name === 'map') {
    state.quest.index = 3; p.coins = 47; p.crystals = 2;
    p.x = 1960; p.y = 1240; p.dir = 0.6;
    state.cart.x = 1900; state.cart.y = 1300; state.cart.angle = 0.6;
    state.discovered = new Set(['village','market','lake','bridge','farm','lighthouse','stones','ruin']);
    state.mapOpen = true;
  } else if (name === 'beacon') {
    state.quest.index = 5; state.quest.beaconsLit = 3; p.coins = 68; p.crystals = 4;
    state.lit = new Set(['b-stones', 'b-ruin', 'b-peak']);
    p.x = 3062; p.y = 2146; p.dir = -0.5;
    state.cart.x = 2820; state.cart.y = 2300; state.cart.angle = -0.4;
    state.discovered = new Set(LANDMARKS.map(l => l.id));
    banner('♨ Pale Peak beacon lit (3/3) — the vale answers with light', 30);
  }
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) pose(shot);
window.__lanternVale = { get state() { return state; }, pose, interact, toggleCart };
requestAnimationFrame(frame);
