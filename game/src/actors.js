// actors.js — the people of the atlas: the Dawnwarden herself (amber cloak,
// lantern, sun-scarf, drawn large so she reads when the cover shrinks) and
// the 126 folk who wait at landmarks with names, jobs and quest lines.

import { drawPill } from "./terrain-render.js";

// The Dawnwarden: hooded amber cloak, teal scarf streaming behind, a lit
// lantern in one hand — the small warm figure every screenshot is anchored by.
export function drawDawnwarden(ctx, x, y, t, facing = 1, walking = false, scale = 1) {
  const bob = walking ? Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2) * 1.6;
  const s = scale;
  ctx.save(); ctx.translate(x, y); ctx.scale(facing * s, s);
  ctx.fillStyle = "rgba(30,40,60,0.32)";
  ctx.beginPath(); ctx.ellipse(4, 4, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Scarf streaming behind her.
  ctx.fillStyle = "#2e8b8b";
  ctx.beginPath();
  ctx.moveTo(-6, -52 - bob);
  ctx.quadraticCurveTo(-44, -58 - bob + Math.sin(t * 6) * 5, -62, -40 - bob + Math.sin(t * 6 + 1) * 7);
  ctx.quadraticCurveTo(-38, -36 - bob, -8, -40 - bob);
  ctx.closePath(); ctx.fill();
  // Cloak: layered amber with a sun-hem.
  const cloak = ctx.createLinearGradient(0, -66, 0, 0);
  cloak.addColorStop(0, "#f4a259"); cloak.addColorStop(1, "#d96f32");
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(0, -68 - bob);
  ctx.quadraticCurveTo(24, -56 - bob, 21, -6 - bob * 0.4);
  ctx.quadraticCurveTo(10, 2, 0, -2);
  ctx.quadraticCurveTo(-12, 2, -21, -6 - bob * 0.4);
  ctx.quadraticCurveTo(-24, -56 - bob, 0, -68 - bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd23e";
  ctx.beginPath(); ctx.arc(0, -16 - bob * 0.4, 7, 0, Math.PI * 2); ctx.fill();
  // Boots stepping.
  ctx.fillStyle = "#5a4234";
  const step = walking ? Math.sin(t * 11) * 9 : 0;
  ctx.beginPath(); ctx.ellipse(-8 + step, 1, 8, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(9 - step, 1, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
  // Hood and face.
  ctx.fillStyle = "#e07b39";
  ctx.beginPath(); ctx.arc(0, -66 - bob, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(3, -63 - bob, 12.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5a3a26"; // hair fringe
  ctx.beginPath(); ctx.arc(1, -70 - bob, 12, Math.PI * 0.95, Math.PI * 1.95); ctx.fill();
  ctx.fillStyle = "#2b2d42";
  ctx.beginPath(); ctx.arc(8, -63 - bob, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#b5654a"; ctx.lineWidth = 2; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(7, -57 - bob, 4.5, 0.15, Math.PI * 0.75); ctx.stroke();
  // Arm + lantern with a warm halo.
  const swing = walking ? Math.sin(t * 11) * 6 : Math.sin(t * 2) * 2;
  ctx.strokeStyle = "#d96f32"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(14, -46 - bob); ctx.lineTo(28, -30 - bob + swing); ctx.stroke();
  const lx = 31, ly = -22 - bob + swing;
  const halo = ctx.createRadialGradient(lx, ly, 2, lx, ly, 46);
  halo.addColorStop(0, "rgba(255,214,110,0.85)"); halo.addColorStop(1, "rgba(255,214,110,0)");
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(lx, ly, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2b2d42"; ctx.fillRect(lx - 7, ly - 11, 14, 20);
  ctx.fillStyle = "#ffd76a"; ctx.fillRect(lx - 4.5, ly - 7, 9, 12);
  ctx.restore();
}

// One of the 126 folk: coloured coat and hat by hue, name pill when near.
export function drawFolk(ctx, folk, cam, t, showName) {
  const x = folk.x - cam.x, y = folk.y - cam.y + Math.sin(t * 2 + folk.hue) * 1.5;
  if (x < -80 || y < -120 || x > 1360 || y > 840) return;
  ctx.fillStyle = "rgba(30,40,60,0.28)";
  ctx.beginPath(); ctx.ellipse(x, y + 3, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `hsl(${folk.hue} 55% 48%)`;
  ctx.beginPath();
  ctx.moveTo(x, y - 46); ctx.quadraticCurveTo(x + 16, y - 38, x + 14, y - 2);
  ctx.lineTo(x - 14, y - 2); ctx.quadraticCurveTo(x - 16, y - 38, x, y - 46);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(x, y - 52, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `hsl(${(folk.hue + 140) % 360} 60% 42%)`;
  ctx.beginPath(); ctx.ellipse(x, y - 60, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 9, y - 74, 18, 13);
  if (showName) drawPill(ctx, x, y - 92, `${folk.name} · ${folk.role}`, "#fff", "rgba(20,26,44,0.8)", 15);
}

// Dawn-motes: the 567 collectibles, little suns waiting in the grass.
export function drawMote(ctx, mote, cam, t) {
  const x = mote.x - cam.x, y = mote.y - cam.y + Math.sin(t * 3 + mote.x) * 4;
  if (x < -30 || y < -30 || x > 1310 || y > 750) return;
  const g = ctx.createRadialGradient(x, y, 1, x, y, 17);
  g.addColorStop(0, "rgba(255,230,150,0.95)"); g.addColorStop(1, "rgba(255,190,60,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffd23e"; ctx.beginPath(); ctx.arc(x, y, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ffb703"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const a = t * 1.5 + i * Math.PI / 3;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8);
    ctx.lineTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13); ctx.stroke();
  }
}
