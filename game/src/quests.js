// The Dawn Road quest chain: five errands that teach the whole vale —
// talk, gather, deliver across the bridge, drive the cart, light the beacons.
export const QUESTS = [
  { id: 'elder', title: 'A Word with Elder Brann',
    text: 'Find Elder Brann by the village green and hear what the vale needs.',
    target: { x: 800, y: 1740, label: 'Elder Brann' }, reward: 5 },
  { id: 'herbs', title: 'Dawn Herbs for the Light',
    text: 'Gather 5 dawn herbs glowing in the meadows north of Emberwick.',
    target: { x: 1060, y: 1100, label: 'Herb meadows' }, reward: 10, need: 5 },
  { id: 'deliver', title: 'Across Stonebridge',
    text: 'Carry the herbs over Stonebridge to Keeper Sella at Gullspire Light.',
    target: { x: 2880, y: 700, label: 'Keeper Sella' }, reward: 20 },
  { id: 'cart', title: 'The Miller’s Cart',
    text: 'Take the cart (F) and drive the south road to Old Marn Windmill.',
    target: { x: 2260, y: 1960, label: 'Old Marn Windmill' }, reward: 20 },
  { id: 'beacons', title: 'Light the Three Beacons',
    text: 'Light the beacons at the Standing Stones, Thornkeep and Pale Peak (E).',
    target: { x: 700, y: 560, label: 'Stones beacon' }, reward: 40, need: 3 },
  { id: 'home', title: 'Home by Lanternlight',
    text: 'Return to Elder Brann in Emberwick and tell the tale.',
    target: { x: 800, y: 1740, label: 'Elder Brann' }, reward: 30 },
];

export function questState() {
  return { index: 0, herbs: 0, beaconsLit: 0, done: false, log: [] };
}
export function currentQuest(q) { return q.done ? null : QUESTS[q.index]; }

// Advance when the step's condition is met; returns a banner line or null.
export function advanceQuest(q, event) {
  const step = currentQuest(q);
  if (!step) return null;
  const finish = () => {
    q.log.push(step.title);
    q.index++;
    if (q.index >= QUESTS.length) { q.done = true; return '★ The Dawn Road is charted — the vale is yours to roam!'; }
    return '✓ ' + step.title + '  ·  Next: ' + QUESTS[q.index].title;
  };
  if (step.id === 'elder' && event === 'talk-elder') return finish();
  if (step.id === 'herbs' && event === 'herb' && ++q.herbs >= step.need) return finish();
  if (step.id === 'deliver' && event === 'talk-keeper') return finish();
  if (step.id === 'cart' && event === 'reach-windmill-by-cart') return finish();
  if (step.id === 'beacons' && event === 'beacon' && ++q.beaconsLit >= step.need) return finish();
  if (step.id === 'home' && event === 'talk-elder') return finish();
  return null;
}
export function questProgress(q) {
  const step = currentQuest(q);
  if (!step) return 'Free roam — chart every landmark';
  if (step.id === 'herbs') return `Dawn herbs ${Math.min(q.herbs, step.need)}/${step.need}`;
  if (step.id === 'beacons') return `Beacons lit ${q.beaconsLit}/${step.need}`;
  return step.text;
}
