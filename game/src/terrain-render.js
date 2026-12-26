// terrain-render.js — paints the atlas itself: biome ground, bays and lakes,
// seeded flora, roads between landmarks, the gold quest route, and the long
// shadows that swing across the world as each sun-shard is installed.

import { BIOMES, BIOME_W, BIOME_H, WORLD, seededRandom, WATERS, inWater } from "./world-data.js";
export { WATERS, inWater };


// Seeded flora/props, precomputed once so every frame and the atlas agree.
export const PROPS = [];
for (const biome of BIOMES) {
  const rnd = seededRandom(31000 + biome.col * 101 + biome.row * 17);
  for (let i = 0; i < 150; i++) {
    const x = biome.col * BIOME_W + 40 + rnd() * (BIOME_W - 80);
    const y = biome.row * BIOME_H + 40 + rnd() * (BIOME_H - 80);
    if (inWater(x, y) && !(biome.id === "coral" && rnd() < 0.22)) continue;
    PROPS.push({ x, y, kind: biome.flora, s: 0.55 + rnd() * 0.75, seed: rnd() });
  }
}

// Soft patchwork so flat biome colour reads as meadow, dune, ash or snowfield.
const PATCHES = [];
for (const biome of BIOMES) {
  const rnd = seededRandom(41000 + biome.col * 31 + biome.row * 7);
  for (let i = 0; i < 26; i++) PATCHES.push({ biome, x: biome.col * BIOME_W + rnd() * BIOME_W,
    y: biome.row * BIOME_H + rnd() * BIOME_H, rx: 160 + rnd() * 380, ry: 90 + rnd() * 200, a: rnd() * 3 });
}

function ellipse(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
}

// Sun angle from dawn progress: shadows point west at first light, shrink to
// noon as shards come home, and stretch east again toward the last shard.
export function shadowVector(dawn) {
  const ang = Math.PI * (0.85 - dawn * 0.7);
  const len = 46 - Math.sin(dawn * Math.PI) * 30;
  return { dx: Math.cos(ang) * len, dy: Math.sin(ang) * len * 0.35 + 10 };
}

export function drawGround(ctx, cam, view, dawn, t) {
  for (const biome of BIOMES) {
    const x = biome.col * BIOME_W - cam.x, y = biome.row * BIOME_H - cam.y;
    if (x + BIOME_W < 0 || y + BIOME_H < 0 || x > view.w || y > view.h) continue;
    ctx.fillStyle = biome.ground; ctx.fillRect(x, y, BIOME_W + 2, BIOME_H + 2);
  }
  for (const p of PATCHES) {
    const x = p.x - cam.x, y = p.y - cam.y;
    if (x < -500 || y < -300 || x > view.w + 500 || y > view.h + 300) continue;
    ctx.globalAlpha = 0.35; ctx.fillStyle = p.biome.deep;
    ellipse(ctx, x, y, p.rx, p.ry, p.a); ctx.globalAlpha = 1;
  }
}

export function drawWaters(ctx, cam, view, t) {
  for (const w of WATERS) {
    const x = w.x - cam.x, y = w.y - cam.y;
    if (x + w.rx < 0 || y + w.ry < 0 || x - w.rx > view.w || y - w.ry > view.h) continue;
    const g = ctx.createRadialGradient(x, y, 40, x, y, w.rx);
    g.addColorStop(0, "#57c8e8"); g.addColorStop(0.7, "#2fa8c9"); g.addColorStop(1, "#1f7fa8");
    ctx.fillStyle = "#f7e7b8"; ellipse(ctx, x, y, w.rx + 26, w.ry + 18); // sandy shore
    ctx.fillStyle = g; ellipse(ctx, x, y, w.rx, w.ry);
    // Sparkle: short white dashes drifting with time, seeded per water body.
    const rnd = seededRandom(Math.floor(w.x + w.y));
    ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
    for (let i = 0; i < 70; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.92;
      const sx = x + Math.cos(a) * w.rx * r, sy = y + Math.sin(a) * w.ry * r;
      const drift = Math.sin(t * 1.6 + i * 1.7) * 7;
      ctx.beginPath(); ctx.moveTo(sx + drift, sy); ctx.lineTo(sx + drift + 16 + rnd() * 14, sy); ctx.stroke();
    }
  }
}

// Roads link each biome's landmarks in a chain; the atlas draws the same lines.
export function drawRoads(ctx, cam, landmarks) {
  ctx.strokeStyle = "rgba(255,246,220,0.55)"; ctx.lineWidth = 13; ctx.lineCap = "round";
  for (let b = 0; b < 9; b++) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const l = landmarks[b * 10 + i];
      const x = l.x - cam.x, y = l.y - cam.y;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(160,120,70,0.5)"; ctx.lineWidth = 3; ctx.setLineDash([2, 16]);
  for (let b = 0; b < 9; b++) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const l = landmarks[b * 10 + i];
      const x = l.x - cam.x, y = l.y - cam.y;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

// The gold route: a glowing dashed ribbon from the player to the quest target,
// with marching chevrons — the one line the eye follows across the whole atlas.
export function drawGoldRoute(ctx, cam, from, to, t, label) {
  const ax = from.x - cam.x, ay = from.y - cam.y, bx = to.x - cam.x, by = to.y - cam.y;
  const mx = (ax + bx) / 2, my = Math.min(ay, by) - 130;
  ctx.save();
  ctx.strokeStyle = "rgba(255,190,40,0.35)"; ctx.lineWidth = 17; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke();
  ctx.strokeStyle = "#ffd23e"; ctx.lineWidth = 6; ctx.setLineDash([20, 15]);
  ctx.lineDashOffset = -t * 60;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke();
  ctx.setLineDash([]);
  // Target beacon: pulsing ring + bouncing pin.
  const pulse = 26 + Math.sin(t * 4) * 6;
  ctx.strokeStyle = "#ffd23e"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(bx, by, pulse, pulse * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#ffcf3e";
  ctx.beginPath(); ctx.arc(bx, by - 66 + Math.sin(t * 3) * 7, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7a4b00"; ctx.font = "900 22px system-ui"; ctx.textAlign = "center";
  ctx.fillText("!", bx, by - 58 + Math.sin(t * 3) * 7);
  if (label) drawPill(ctx, (ax + bx) / 2, my + 26, label, "#7a4b00", "#ffd23e", 19);
  ctx.restore();
}

// Rounded label pill used for landmarks, rides and route distances.
export function drawPill(ctx, x, y, text, fg = "#fff", bg = "rgba(20,26,44,0.82)", size = 17) {
  ctx.font = `800 ${size}px system-ui`;
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - size * 0.85, w, size * 1.55, size * 0.75); ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 1); ctx.textBaseline = "alphabetic";
}

// One flora prop: pine, oak, palm, crystal, cactus-like basalt, wheat, reed, coral.
export function drawProp(ctx, p, cam, shadow) {
  const x = p.x - cam.x, y = p.y - cam.y, s = p.s;
  ctx.fillStyle = "rgba(30,40,60,0.22)";
  ellipse(ctx, x + shadow.dx * 0.5, y + 4, 17 * s, 6 * s);
  if (p.kind === "pine") {
    ctx.fillStyle = "#6b4a2f"; ctx.fillRect(x - 3 * s, y - 12 * s, 6 * s, 14 * s);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ["#2f5d4a", "#38705a", "#448468"][i];
      ctx.beginPath();
      ctx.moveTo(x, y - (58 - i * 15) * s);
      ctx.lineTo(x - (24 - i * 5) * s, y - (12 + i * 13) * s);
      ctx.lineTo(x + (24 - i * 5) * s, y - (12 + i * 13) * s);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath(); ctx.arc(x, y - 56 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
  } else if (p.kind === "oak" || p.kind === "palm") {
    ctx.strokeStyle = "#7a5230"; ctx.lineWidth = 6 * s; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4 * s, y - 20 * s, x + 2 * s, y - 34 * s); ctx.stroke();
    const greens = p.kind === "palm" ? ["#2e9e6b", "#37b57c", "#45cc8f"] : ["#3f7d3a", "#4f9a45", "#63b354"];
    for (let i = 0; i < 5; i++) {
      const a = p.seed * 6 + i * 1.26;
      ctx.fillStyle = greens[i % 3];
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * 15 * s, y - 42 * s + Math.sin(a) * 9 * s, 17 * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = greens[2];
    ctx.beginPath(); ctx.arc(x, y - 50 * s, 15 * s, 0, Math.PI * 2); ctx.fill();
  } else if (p.kind === "crystal" || p.kind === "coral") {
    const cols = p.kind === "crystal" ? ["#8f7ee0", "#b39df0", "#7ee0d2"] : ["#ff8fa3", "#ffb3c1", "#ff6b8a"];
    for (let i = -1; i <= 1; i++) {
      ctx.fillStyle = cols[i + 1];
      ctx.beginPath();
      ctx.moveTo(x + i * 13 * s, y);
      ctx.lineTo(x + i * 13 * s + 6 * s, y - (34 - Math.abs(i) * 10) * s);
      ctx.lineTo(x + i * 13 * s + 12 * s, y);
      ctx.closePath(); ctx.fill();
    }
  } else if (p.kind === "basalt") {
    ctx.fillStyle = "#5a4234";
    ctx.beginPath(); ctx.moveTo(x - 16 * s, y); ctx.lineTo(x - 6 * s, y - 34 * s);
    ctx.lineTo(x + 8 * s, y - 26 * s); ctx.lineTo(x + 17 * s, y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ff8c42"; ctx.lineWidth = 2.4 * s;
    ctx.beginPath(); ctx.moveTo(x - 4 * s, y - 30 * s); ctx.lineTo(x + 2 * s, y - 12 * s); ctx.stroke();
  } else { // wheat / reed: golden or violet grass tufts
    ctx.strokeStyle = p.kind === "wheat" ? "#c99a2e" : "#8a7ec9";
    ctx.lineWidth = 2.6 * s; ctx.lineCap = "round";
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * 5 * s, y);
      ctx.quadraticCurveTo(x + i * 7 * s, y - 16 * s, x + i * 9 * s, y - 27 * s); ctx.stroke();
    }
  }
}

// Flower/mote sparkles sprinkled on grass biomes for close-up richness.
export function drawFlowers(ctx, cam, view, t) {
  const rnd = seededRandom(777);
  for (let i = 0; i < 500; i++) {
    const x = rnd() * WORLD.w - cam.x, y = rnd() * WORLD.h - cam.y;
    if (x < 0 || y < 0 || x > view.w || y > view.h) continue;
    ctx.fillStyle = ["#ffffff", "#ffd23e", "#ff9ecb", "#b39df0"][i % 4];
    ctx.beginPath(); ctx.arc(x, y, 2.6 + Math.sin(t * 2 + i) * 0.7, 0, Math.PI * 2); ctx.fill();
  }
}
