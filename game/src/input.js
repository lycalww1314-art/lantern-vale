// Keyboard and mouse: WASD/arrows to walk, click to stroll to a point,
// E to talk or light, F for the cart, M for the atlas, R to restart.
export function makeInput(canvas, hooks) {
  const keys = new Set();
  const input = { keys, clickTarget: null, mouse: { x: 640, y: 360 } };
  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
    if (e.repeat) return;
    keys.add(k);
    hooks.onKey(k);
  });
  window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) / r.width * 1280;
    input.mouse.y = (e.clientY - r.top) / r.height * 720;
  });
  canvas.addEventListener('pointerdown', e => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 1280;
    const y = (e.clientY - r.top) / r.height * 720;
    hooks.onClick(x, y);
  });
  return input;
}
export function moveVector(keys) {
  let x = 0, y = 0;
  if (keys.has('a') || keys.has('arrowleft')) x -= 1;
  if (keys.has('d') || keys.has('arrowright')) x += 1;
  if (keys.has('w') || keys.has('arrowup')) y -= 1;
  if (keys.has('s') || keys.has('arrowdown')) y += 1;
  const len = Math.hypot(x, y);
  return len ? { x: x / len, y: y / len } : { x: 0, y: 0 };
}
export const sprinting = keys => keys.has('shift');
