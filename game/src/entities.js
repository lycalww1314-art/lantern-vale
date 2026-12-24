// Living things: the player, named villagers with errands of their own,
// sheep and deer that amble, birds overhead, and the miller's cart.
import { hash2 } from './config.js';

export function makePlayer() {
  return { x: 760, y: 1860, vx: 0, vy: 0, dir: -Math.PI / 2, walk: 0,
           stamina: 100, coins: 0, crystals: 0, herbsCarried: 0, inCart: false };
}
export function makeCart() {
  return { x: 2920, y: 830, angle: Math.PI * 0.78, speed: 0, parked: true };
}

export const NPCS = [
  { id: 'elder', name: 'Elder Brann', role: 'Village elder', x: 800, y: 1740,
    home: [800, 1740], coat: '#7a5a9e', hat: '#4c3a66',
    lines: ['The beacons have gone dark, chart-maker.',
            'Gather dawn herbs, take them to Sella at the light,',
            'then wake the three beacons. The road will teach you.'] },
  { id: 'keeper', name: 'Keeper Sella', role: 'Gullspire keeper', x: 2880, y: 700,
    home: [2880, 700], coat: '#b5503c', hat: '#f2b544',
    lines: ['Dawn herbs! The lamp oil will burn gold tonight.',
            'Take my cart south to the windmill — she’s yours.',
            'Mind the bridge. She hums when the river is high.'] },
  { id: 'baker', name: 'Pip the Baker', role: 'Bakery', x: 660, y: 1760,
    home: [660, 1760], coat: '#f0e2c4', hat: '#e2603c',
    lines: ['Buns at dawn, chart-maker. Follow your nose.'] },
  { id: 'miller', name: 'Old Marn', role: 'Miller', x: 2180, y: 2040,
    home: [2180, 2040], coat: '#46618c', hat: '#8a623e',
    lines: ['Wind’s west today. Sails sing, flour flies.'] },
  { id: 'farmer', name: 'Wren', role: 'Barley farmer', x: 1500, y: 2200,
    home: [1500, 2200], coat: '#3f7d5a', hat: '#e8cf96',
    lines: ['Sheep counted twice. Still one extra.'] },
  { id: 'fisher', name: 'Tomas', role: 'Lake fisher', x: 1240, y: 1200,
    home: [1240, 1200], coat: '#2e7d7b', hat: '#21303a',
    lines: ['Mirror Lake doubles everything. Even mistakes.'] },
];

export const ANIMALS = [];
for (let i = 0; i < 16; i++)
  ANIMALS.push({ kind: 'sheep', x: 1380 + hash2(i, 7) * 420, y: 2220 + hash2(i, 13) * 220,
                 dir: hash2(i, 17) * 6.28, t: hash2(i, 19) * 9 });
for (let i = 0; i < 8; i++)
  ANIMALS.push({ kind: 'deer', x: 300 + hash2(i, 29) * 700, y: 300 + hash2(i, 31) * 700,
                 dir: hash2(i, 37) * 6.28, t: hash2(i, 41) * 9 });
export const BIRDS = [];
for (let i = 0; i < 14; i++)
  BIRDS.push({ x: hash2(i, 43) * 3600, y: hash2(i, 47) * 2600,
               vx: 26 + hash2(i, 53) * 30, phase: hash2(i, 59) * 6.28 });

export function wanderAnimals(animals, dt, time) {
  for (const a of animals) {
    a.t -= dt;
    if (a.t <= 0) { a.t = 2 + Math.random() * 4; a.dir += (Math.random() - 0.5) * 2.2; a.moving = Math.random() > 0.35; }
    if (a.moving) { a.x += Math.cos(a.dir) * 26 * dt; a.y += Math.sin(a.dir) * 26 * dt; }
    a.bob = Math.sin(time * 6 + a.x * 0.05) * (a.moving ? 2 : 0.6);
  }
}
export function driftBirds(birds, dt, time) {
  for (const b of birds) {
    b.x += b.vx * dt; b.y += Math.sin(time * 0.7 + b.phase) * 14 * dt;
    if (b.x > 3700) { b.x = -80; b.y = Math.random() * 2400; }
    b.flap = Math.sin(time * 9 + b.phase) * 6;
  }
}
