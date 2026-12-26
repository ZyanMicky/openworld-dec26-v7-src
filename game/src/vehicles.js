// vehicles.js — sail, ride and fly: the 30 rides of the atlas (boat, ferry,
// kart, balloon, skyrail train, glider), how each is drawn big and readable,
// and the boarding rule that lets the Dawnwarden cross water, land and sky.

import { drawPill } from "./terrain-render.js";

export const RIDE_ICON = { boat: "⛵", ferry: "⛴", kart: "🏎", balloon: "🎈", train: "🚂", glider: "🪂" };
// Balloons and gliders ignore water; boats and ferries belong on it.
export const RIDE_TERRAIN = { boat: "water", ferry: "water", kart: "land", train: "land", balloon: "sky", glider: "sky" };

function hull(ctx, x, y, w, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y - 14); ctx.lineTo(x + w / 2, y - 14);
  ctx.lineTo(x + w / 2 - 26, y + 22); ctx.lineTo(x - w / 2 + 26, y + 22);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a6a4a"; ctx.fillRect(x - w / 2, y - 22, w, 10);
}

function drawBoat(ctx, x, y, t, ferry) {
  ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(x - 70 + i * 58, y + 30, 20 + Math.sin(t * 3 + i) * 4, 0.15, Math.PI - 0.15); ctx.stroke();
  }
  hull(ctx, x, y, ferry ? 190 : 158, ferry ? "#2e8b8b" : "#b5651d");
  if (ferry) {
    ctx.fillStyle = "#fdf3e0"; ctx.fillRect(x - 62, y - 66, 124, 46);
    ctx.fillStyle = "#c8553d"; ctx.fillRect(x - 70, y - 78, 140, 14);
    ctx.fillStyle = "#ffd76a";
    for (let i = 0; i < 4; i++) ctx.fillRect(x - 48 + i * 30, y - 56, 18, 20);
    ctx.fillStyle = "#5a4234"; ctx.fillRect(x + 38, y - 112, 17, 36);
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.beginPath(); ctx.arc(x + 52, y - 124 - Math.sin(t * 2) * 3, 13, 0, Math.PI * 2);
    ctx.arc(x + 70, y - 140, 17, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = "#6b4a2f"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x, y - 138); ctx.stroke();
    const billow = Math.sin(t * 2.2) * 9;
    ctx.fillStyle = "#fff8ea";
    ctx.beginPath(); ctx.moveTo(x + 4, y - 134);
    ctx.quadraticCurveTo(x + 74 + billow, y - 84, x + 6, y - 30);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd23e";
    ctx.beginPath(); ctx.arc(x + 30 + billow * 0.5, y - 82, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffe9c9";
    ctx.beginPath(); ctx.moveTo(x - 4, y - 124);
    ctx.quadraticCurveTo(x - 52 - billow, y - 80, x - 5, y - 32);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e63946";
    ctx.beginPath(); ctx.moveTo(x, y - 138); ctx.lineTo(x + 34, y - 129); ctx.lineTo(x, y - 120);
    ctx.closePath(); ctx.fill();
  }
}

function drawKart(ctx, x, y, t, moving) {
  ctx.fillStyle = "rgba(30,40,60,0.3)";
  ctx.beginPath(); ctx.ellipse(x, y + 18, 58, 13, 0, 0, Math.PI * 2); ctx.fill();
  const bounce = moving ? Math.abs(Math.sin(t * 16)) * 3 : 0;
  ctx.fillStyle = "#e07b39";
  ctx.beginPath(); ctx.roundRect(x - 52, y - 26 - bounce, 104, 34, 13); ctx.fill();
  ctx.fillStyle = "#c8553d";
  ctx.beginPath(); ctx.roundRect(x - 30, y - 50 - bounce, 56, 30, 11); ctx.fill();
  ctx.fillStyle = "#bfeaff"; ctx.fillRect(x - 22, y - 46 - bounce, 40, 17);
  ctx.fillStyle = "#ffd23e"; ctx.fillRect(x + 40, y - 20 - bounce, 13, 10);
  for (const dx of [-34, 34]) {
    ctx.fillStyle = "#2b2d42"; ctx.beginPath(); ctx.arc(x + dx, y + 10, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#cfd6e4"; ctx.beginPath(); ctx.arc(x + dx, y + 10, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#8a93a8"; ctx.lineWidth = 3;
    const a = moving ? t * 14 : 0.6;
    ctx.beginPath(); ctx.moveTo(x + dx, y + 10);
    ctx.lineTo(x + dx + Math.cos(a) * 13, y + 10 + Math.sin(a) * 13); ctx.stroke();
  }
  if (moving) { // dust puffs behind the wheels
    ctx.fillStyle = "rgba(230,215,180,0.7)";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(x - 62 - i * 22, y + 8 - i * 5, 9 + i * 4, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawBalloon(ctx, x, y, t) {
  const bob = Math.sin(t * 1.3) * 8;
  ctx.fillStyle = "rgba(30,40,60,0.28)";
  ctx.beginPath(); ctx.ellipse(x + 26, y + 150, 62, 16, 0, 0, Math.PI * 2); ctx.fill();
  const stripes = ["#e63946", "#ffd23e", "#2e8b8b", "#fff8ea", "#e07b39"];
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, y - 96 + bob, 76, 88, 0, 0, Math.PI * 2); ctx.clip();
  stripes.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(x - 76 + i * 30.4, y - 190 + bob, 30.4, 190);
  });
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath(); ctx.ellipse(x - 30, y - 140 + bob, 20, 38, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(90,60,30,0.55)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(x, y - 96 + bob, 76, 88, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#ffd23e"; ctx.beginPath(); ctx.arc(x, y - 96 + bob, 19, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#6b4a2f"; ctx.lineWidth = 3.4;
  for (const dx of [-34, 34]) {
    ctx.beginPath(); ctx.moveTo(x + dx, y - 26 + bob); ctx.lineTo(x + dx * 0.62, y + 22 + bob); ctx.stroke();
  }
  ctx.fillStyle = "#a8794a";
  ctx.beginPath(); ctx.roundRect(x - 30, y + 20 + bob, 60, 38, 7); ctx.fill();
  ctx.strokeStyle = "#8a6a4a"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 30, y + 33 + bob); ctx.lineTo(x + 30, y + 33 + bob);
  ctx.moveTo(x - 30, y + 46 + bob); ctx.lineTo(x + 30, y + 46 + bob); ctx.stroke();
  // Sandbags and a trailing dawn-banner.
  ctx.fillStyle = "#c9b18a";
  ctx.beginPath(); ctx.ellipse(x - 38, y + 40 + bob, 10, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 38, y + 40 + bob, 10, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffd23e";
  ctx.beginPath(); ctx.moveTo(x + 30, y + 26 + bob);
  ctx.quadraticCurveTo(x + 86, y + 18 + bob + Math.sin(t * 4) * 6, x + 108, y + 34 + bob);
  ctx.quadraticCurveTo(x + 72, y + 40 + bob, x + 30, y + 44 + bob);
  ctx.closePath(); ctx.fill();
}

function drawTrain(ctx, x, y, t, moving) {
  ctx.fillStyle = "rgba(30,40,60,0.3)";
  ctx.beginPath(); ctx.ellipse(x, y + 20, 128, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#6b7280"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - 190, y + 24); ctx.lineTo(x + 190, y + 24); ctx.stroke();
  ctx.strokeStyle = "#8a6a4a"; ctx.lineWidth = 4;
  for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(x + i * 30, y + 17); ctx.lineTo(x + i * 30, y + 31); ctx.stroke(); }
  for (let car = 0; car < 3; car++) {
    const cx = x + 86 - car * 92;
    ctx.fillStyle = ["#2e8b8b", "#e07b39", "#8a5aa8"][car];
    ctx.beginPath(); ctx.roundRect(cx - 42, y - 52, 84, 56, 9); ctx.fill();
    ctx.fillStyle = "#2b2d42"; ctx.fillRect(cx - 46, y - 62, 92, 13);
    ctx.fillStyle = "#ffd76a";
    for (let i = 0; i < 3; i++) ctx.fillRect(cx - 32 + i * 26, y - 42, 17, 20);
    for (const dx of [-26, 26]) {
      ctx.fillStyle = "#2b2d42"; ctx.beginPath(); ctx.arc(cx + dx, y + 12, 13, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  const puff = moving ? (t * 2) % 1 : 0.4;
  ctx.beginPath(); ctx.arc(x + 118, y - 84 - puff * 26, 12 + puff * 10, 0, Math.PI * 2); ctx.fill();
}

function drawGlider(ctx, x, y, t) {
  const bob = Math.sin(t * 2) * 6;
  ctx.fillStyle = "rgba(30,40,60,0.25)";
  ctx.beginPath(); ctx.ellipse(x + 20, y + 120, 54, 13, 0, 0, Math.PI * 2); ctx.fill();
  const wing = ctx.createLinearGradient(x - 110, y, x + 110, y);
  wing.addColorStop(0, "#e07b39"); wing.addColorStop(0.5, "#ffd23e"); wing.addColorStop(1, "#e63946");
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(x - 118, y - 30 + bob);
  ctx.quadraticCurveTo(x, y - 86 + bob, x + 118, y - 30 + bob);
  ctx.quadraticCurveTo(x, y - 52 + bob, x - 118, y - 30 + bob);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#6b4a2f"; ctx.lineWidth = 3;
  for (const dx of [-70, 0, 70]) {
    ctx.beginPath(); ctx.moveTo(x + dx, y - 44 + bob); ctx.lineTo(x, y + 16 + bob); ctx.stroke();
  }
}

// Draw one ride at its world spot (or under the player while boarded).
export function drawRide(ctx, ride, cam, t, opts = {}) {
  const x = (opts.x ?? ride.x) - cam.x, y = (opts.y ?? ride.y) - cam.y;
  if (x < -260 || y < -320 || x > 1560 || y > 1040) return;
  if (ride.kind === "boat") drawBoat(ctx, x, y, t, false);
  else if (ride.kind === "ferry") drawBoat(ctx, x, y, t, true);
  else if (ride.kind === "kart") drawKart(ctx, x, y, t, opts.moving);
  else if (ride.kind === "balloon") drawBalloon(ctx, x, y, t);
  else if (ride.kind === "train") drawTrain(ctx, x, y, t, opts.moving);
  else drawGlider(ctx, x, y, t);
  if (opts.label) drawPill(ctx, x, y + (ride.kind === "balloon" ? 92 : 58),
    `${RIDE_ICON[ride.kind]} ${ride.name}`, "#fff", "rgba(20,26,44,0.85)", 17);
}
