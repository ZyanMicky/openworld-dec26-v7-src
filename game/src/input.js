// input.js — keyboard and mouse for crossing the atlas: WASD/arrows to walk,
// Shift to sprint, E to board a ride or talk, F to install a sun-shard,
// M for the full atlas map, Q for the quest log, click to set a gold waypoint.

export const keys = new Set();
export const pressed = new Set(); // one-frame presses, cleared each tick

export function installInput(canvas, onWaypoint) {
  addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
    if (!keys.has(k)) pressed.add(k);
    keys.add(k);
  });
  addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener("pointerdown", (e) => {
    const r = canvas.getBoundingClientRect();
    onWaypoint((e.clientX - r.left) * (canvas.width / r.width),
               (e.clientY - r.top) * (canvas.height / r.height));
  });
}

// Movement vector from held keys, normalised so diagonals are not faster.
export function moveVector() {
  let x = 0, y = 0;
  if (keys.has("a") || keys.has("arrowleft")) x -= 1;
  if (keys.has("d") || keys.has("arrowright")) x += 1;
  if (keys.has("w") || keys.has("arrowup")) y -= 1;
  if (keys.has("s") || keys.has("arrowdown")) y += 1;
  const len = Math.hypot(x, y) || 1;
  return { x: x / len, y: y / len, active: x !== 0 || y !== 0, sprint: keys.has("shift") };
}

export const wasPressed = (k) => pressed.has(k);
export function endInputFrame() { pressed.clear(); }

export const CONTROLS_LINE =
  "WASD walk · Shift sprint · E board ride / talk · F install sun-shard · M atlas map · Q quest log · click = gold waypoint";
