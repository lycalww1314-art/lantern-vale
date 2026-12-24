// The vale itself: landmarks, roads, river, forest and everything scattered
// between them. All placement is seeded, so the map matches the world exactly.
import { WORLD_W, WORLD_H, hash2, dist } from './config.js';

export const LANDMARKS = [
  { id: 'village',  name: 'Emberwick Village', x: 760,  y: 1780, icon: '⌂', blurb: 'Home. Lanterns on every porch.' },
  { id: 'market',   name: 'Dawn Market',       x: 1080, y: 1620, icon: '⚖', blurb: 'Stalls, gossip and warm buns.' },
  { id: 'bridge',   name: 'Stonebridge',       x: 1620, y: 1500, icon: '⌒', blurb: 'The only dry crossing of the Liss.' },
  { id: 'lighthouse', name: 'Gullspire Light', x: 2920, y: 620,  icon: '♜', blurb: 'Its lamp guides carts home at dusk.' },
  { id: 'windmill', name: 'Old Marn Windmill', x: 2260, y: 1960, icon: '✳', blurb: 'Sails creak in a west wind.' },
  { id: 'stones',   name: 'Standing Stones',   x: 620,  y: 640,  icon: '♟', blurb: 'Older than the road. Older than names.' },
  { id: 'ruin',     name: 'Thornkeep Ruin',    x: 1960, y: 700,  icon: '♞', blurb: 'A keep the ivy won.' },
  { id: 'peak',     name: 'Pale Peak',         x: 3160, y: 2140, icon: '▲', blurb: 'Snow in midsummer. Beacon on top.' },
  { id: 'lake',     name: 'Mirror Lake',       x: 1240, y: 980,  icon: '≈', blurb: 'Still enough to double the sky.' },
  { id: 'farm',     name: 'Barley Farm',       x: 1560, y: 2140, icon: '♧', blurb: 'Gold fields, patient sheep.' },
];

// The Dawn Road: one loop joining every landmark, drawn as a worn dirt track
// and reused as the quest route the minimap traces.
export const ROADS = [
  [[760,1780],[1080,1620],[1360,1560],[1620,1500],[1960,1240],[2260,980],[2620,760],[2920,620]],
  [[1080,1620],[1240,1280],[1240,980],[1080,760],[620,640]],
  [[760,1780],[980,2020],[1560,2140],[2260,1960],[2720,2060],[3160,2140]],
  [[1620,1500],[1800,1760],[1960,1960],[2260,1960]],
  [[1960,1240],[1960,980],[1960,700]],
  [[2260,980],[2560,1280],[2720,2060]],
];

// River Liss runs north-south; the bridge is the only ford on foot.
export const RIVER = [[1760,-80],[1680,420],[1740,900],[1620,1500],[1700,2050],[1620,2680]];
export const LAKE = { x: 1240, y: 980, rx: 300, ry: 190 };
export const BRIDGE = { x: 1620, y: 1500, w: 300, h: 92 };

export const HOUSES = [
  { x: 640, y: 1660, w: 150, h: 110, roof: '#b5503c', label: 'Bakery' },
  { x: 880, y: 1680, w: 140, h: 104, roof: '#46618c', label: 'Inn' },
  { x: 700, y: 1900, w: 132, h: 98,  roof: '#7a5a9e', label: 'Smithy' },
  { x: 920, y: 1880, w: 146, h: 106, roof: '#3f7d5a', label: 'Post house' },
  { x: 1040, y: 1540, w: 120, h: 90, roof: '#c98a2d', label: 'Stall row' },
  { x: 1160, y: 1700, w: 118, h: 88, roof: '#b5503c', label: 'Cheese stall' },
  { x: 1500, y: 2060, w: 150, h: 104, roof: '#8a623e', label: 'Barn' },
  { x: 2820, y: 760,  w: 124, h: 94,  roof: '#46618c', label: "Keeper's cottage" },
];

export const BEACONS = [
  { id: 'b-stones', name: 'Stones beacon', x: 700, y: 560 },
  { id: 'b-ruin',   name: 'Thornkeep beacon', x: 2040, y: 620 },
  { id: 'b-peak',   name: 'Pale Peak beacon', x: 3160, y: 2060 },
];

function nearRoad(x, y, pad) {
  for (const road of ROADS) for (let i = 0; i < road.length - 1; i++) {
    const [ax, ay] = road[i], [bx, by] = road[i + 1];
    const t = Math.max(0, Math.min(1, ((x-ax)*(bx-ax) + (y-ay)*(by-ay)) / ((bx-ax)**2 + (by-ay)**2 || 1)));
    if (dist(x, y, ax + (bx-ax)*t, ay + (by-ay)*t) < pad) return true;
  }
  return false;
}
export function inWater(x, y) {
  const dx = (x - LAKE.x) / LAKE.rx, dy = (y - LAKE.y) / LAKE.ry;
  if (dx*dx + dy*dy < 1) return true;
  for (let i = 0; i < RIVER.length - 1; i++) {
    const [ax, ay] = RIVER[i], [bx, by] = RIVER[i + 1];
    const t = Math.max(0, Math.min(1, ((x-ax)*(bx-ax) + (y-ay)*(by-ay)) / ((bx-ax)**2 + (by-ay)**2 || 1)));
    if (dist(x, y, ax + (bx-ax)*t, ay + (by-ay)*t) < 74) {
      if (Math.abs(x - BRIDGE.x) < BRIDGE.w/2 && Math.abs(y - BRIDGE.y) < BRIDGE.h/2) return false;
      return true;
    }
  }
  return false;
}
const clearOf = (x, y) => !inWater(x, y) && !nearRoad(x, y, 64) &&
  LANDMARKS.every(l => dist(x, y, l.x, l.y) > 150) &&
  HOUSES.every(h => Math.abs(x-h.x) > h.w/2 + 46 || Math.abs(y-h.y) > h.h/2 + 46);

// Forest belts, rocks, flowers, grass tufts — seeded scatter, kept off roads.
export const TREES = [], ROCKS = [], FLOWERS = [], TUFTS = [];
for (let i = 0; i < 900; i++) {
  const x = 60 + hash2(i, 11) * (WORLD_W - 120), y = 60 + hash2(i, 23) * (WORLD_H - 120);
  const forest = (x < 1100 && y < 1300) || (x > 2300 && y > 1300 && y < 1900) || hash2(i, 37) > 0.86;
  if (forest && clearOf(x, y) && dist(x, y, 3160, 2140) > 420)
    TREES.push({ x, y, s: 0.8 + hash2(i, 41) * 0.7, hue: hash2(i, 43) });
}
for (let i = 0; i < 260; i++) {
  const x = 60 + hash2(i, 53) * (WORLD_W - 120), y = 60 + hash2(i, 59) * (WORLD_H - 120);
  if (clearOf(x, y)) ROCKS.push({ x, y, s: 0.6 + hash2(i, 61) * 1.1, seed: i });
}
for (let i = 0; i < 700; i++) {
  const x = 40 + hash2(i, 67) * (WORLD_W - 80), y = 40 + hash2(i, 71) * (WORLD_H - 80);
  if (!inWater(x, y) && !nearRoad(x, y, 40))
    FLOWERS.push({ x, y, c: ['#f2b544','#e2603c','#f6ead2','#c97bb8'][i % 4] });
}
for (let i = 0; i < 900; i++) {
  const x = 30 + hash2(i, 73) * (WORLD_W - 60), y = 30 + hash2(i, 79) * (WORLD_H - 60);
  if (!inWater(x, y)) TUFTS.push({ x, y, s: 0.7 + hash2(i, 83) * 0.8 });
}

// Pickups: dawn herbs for the quest, coins and crystals for wandering off-road.
export const HERBS = [
  { x: 980, y: 1420 }, { x: 1180, y: 1180 }, { x: 880, y: 1080 },
  { x: 1420, y: 1320 }, { x: 1060, y: 860 }, { x: 700, y: 1280 },
].map((p, i) => ({ ...p, id: 'herb' + i, taken: false }));
export const COINS = [];
for (let i = 0; i < 60; i++) {
  const road = ROADS[i % ROADS.length], seg = Math.floor(hash2(i, 89) * (road.length - 1));
  const t = hash2(i, 97), [ax, ay] = road[seg], [bx, by] = road[seg + 1];
  COINS.push({ id: 'coin' + i, x: ax + (bx-ax)*t + (hash2(i,101)-.5)*90,
               y: ay + (by-ay)*t + (hash2(i,103)-.5)*90, taken: false });
}
export const CRYSTALS = [
  { x: 560, y: 520 }, { x: 2040, y: 560 }, { x: 3240, y: 1980 },
  { x: 3000, y: 480 }, { x: 420, y: 2200 }, { x: 2480, y: 1500 },
].map((p, i) => ({ ...p, id: 'crystal' + i, taken: false }));

export const COLLIDERS = [
  ...HOUSES.map(h => ({ x: h.x, y: h.y + 14, r: Math.max(h.w, h.h) * 0.42 })),
  { x: 2920, y: 620, r: 62 }, { x: 2260, y: 1960, r: 58 },
  { x: 1960, y: 700, r: 96 }, { x: 620, y: 640, r: 70 },
];
export const landmarkById = id => LANDMARKS.find(l => l.id === id);
