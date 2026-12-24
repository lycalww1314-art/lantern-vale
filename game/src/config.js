// Lantern Vale — shared constants: view size, world bounds, palette, tuning.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const WORLD_W = 3600;
export const WORLD_H = 2600;

export const PALETTE = {
  ink: '#21303a', parchment: '#f6ead2', parchmentDark: '#e3d0a8',
  gold: '#f2b544', ember: '#e2603c', teal: '#2e7d7b', cream: '#fff7e6',
  grassA: '#7db35c', grassB: '#6da34f', meadow: '#93c46a', sand: '#e8cf96',
  water: '#3f8fae', waterDeep: '#2f7292', snow: '#eef3f2', rock: '#8d9299',
  pine: '#2f6b46', pineDark: '#24543a', trunk: '#6d4a2f', road: '#d9bd8a',
  roofRed: '#b5503c', roofBlue: '#46618c', wall: '#f0e2c4', wood: '#8a623e',
};

export const TUNING = {
  walkSpeed: 215, sprintSpeed: 330, cartSpeed: 430, cartTurn: 2.6,
  playerRadius: 16, interactRange: 86, discoverRange: 210,
  staminaMax: 100, staminaDrain: 26, staminaRegen: 20,
};

// Deterministic hash noise so the vale is the same on every visit.
export function hash2(x, y) {
  let h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
}
export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function dist(ax, ay, bx, by) { return Math.hypot(bx - ax, by - ay); }
export function lerp(a, b, t) { return a + (b - a) * t; }
