// landmarks.js — the silhouettes that pull you forward: lighthouse, castle,
// windmill, arch, observatory, port towns and the nine floating sun-shards,
// each drawn tall with a name pill so the horizon reads at a glance.

import { drawPill } from "./terrain-render.js";

const ROOFS = ["#c8553d", "#e07b39", "#8a5aa8", "#2e8b8b", "#d9a441", "#b56576"];
const WALLS = ["#fdf3e0", "#f7e3c3", "#e8f0f2", "#fbe8e8", "#eef3d8"];

function shadow(ctx, x, y, rx, sh) {
  ctx.fillStyle = "rgba(30,40,60,0.25)";
  ctx.beginPath(); ctx.ellipse(x + sh.dx, y + 6, rx, rx * 0.32, 0, 0, Math.PI * 2); ctx.fill();
}

// One cottage: cream walls, coloured roof, glowing windows, chimney smoke.
export function drawHouse(ctx, x, y, s, seed, night) {
  ctx.fillStyle = WALLS[seed % WALLS.length];
  ctx.fillRect(x - 26 * s, y - 34 * s, 52 * s, 34 * s);
  ctx.fillStyle = ROOFS[seed % ROOFS.length];
  ctx.beginPath(); ctx.moveTo(x - 32 * s, y - 32 * s); ctx.lineTo(x, y - 58 * s);
  ctx.lineTo(x + 32 * s, y - 32 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a6a4a"; ctx.fillRect(x + 12 * s, y - 56 * s, 8 * s, 16 * s);
  ctx.fillStyle = night ? "#ffd76a" : "#7fb8d8";
  ctx.fillRect(x - 18 * s, y - 26 * s, 11 * s, 12 * s);
  ctx.fillRect(x + 8 * s, y - 26 * s, 11 * s, 12 * s);
  ctx.fillStyle = "#6b4a2f"; ctx.fillRect(x - 6 * s, y - 20 * s, 12 * s, 20 * s);
  if (night) { // window glow spilling onto the street
    const g = ctx.createRadialGradient(x, y - 18 * s, 4, x, y - 18 * s, 52 * s);
    g.addColorStop(0, "rgba(255,200,80,0.5)"); g.addColorStop(1, "rgba(255,200,80,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 18 * s, 52 * s, 0, Math.PI * 2); ctx.fill();
  }
}

function drawTowerBody(ctx, x, y, w, h, wall, roof) {
  ctx.fillStyle = wall; ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = roof;
  ctx.beginPath(); ctx.moveTo(x - w / 2 - 8, y - h); ctx.lineTo(x, y - h - w * 0.95);
  ctx.lineTo(x + w / 2 + 8, y - h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd76a"; ctx.fillRect(x - 6, y - h + 18, 12, 16);
  ctx.fillStyle = "#5a4234"; ctx.fillRect(x - 8, y - 26, 16, 26);
}

// Every landmark kind, drawn ~90-200px tall so it towers over the character.
export function drawLandmark(ctx, lm, cam, sh, t, night) {
  const x = lm.x - cam.x, y = lm.y - cam.y;
  const seed = lm.id.length * 7 + lm.name.length;
  if (lm.biome === "coral") { // island ground rising out of the shallows
    ctx.fillStyle = "#f7e7b8";
    ctx.beginPath(); ctx.ellipse(x, y + 16, 190, 58, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#a8d89a";
    ctx.beginPath(); ctx.ellipse(x, y + 8, 158, 46, 0, 0, Math.PI * 2); ctx.fill();
  }
  shadow(ctx, x, y, lm.kind === "town" || lm.kind === "port" ? 120 : 52, sh);
  ctx.save();
  switch (lm.kind) {
    case "lighthouse": {
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? "#e63946" : "#fdf6ec";
        const wTop = 34 - i * 3.4, wBot = 34 - (i + 1) * 3.4;
        ctx.beginPath();
        ctx.moveTo(x - wBot, y - i * 34); ctx.lineTo(x - wTop, y - (i + 1) * 34);
        ctx.lineTo(x + wTop, y - (i + 1) * 34); ctx.lineTo(x + wBot, y - i * 34);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = "#2b2d42"; ctx.fillRect(x - 20, y - 196, 40, 26);
      const lamp = night ? 1 : 0.75 + Math.sin(t * 2.4) * 0.25;
      ctx.fillStyle = `rgba(255,220,110,${lamp})`;
      ctx.beginPath(); ctx.arc(x, y - 183, 13, 0, Math.PI * 2); ctx.fill();
      const beamA = t * 0.55;
      const grad = ctx.createLinearGradient(x, y - 183, x + Math.cos(beamA) * 430, y - 183 + Math.sin(beamA) * 120);
      grad.addColorStop(0, "rgba(255,225,130,0.55)"); grad.addColorStop(1, "rgba(255,225,130,0)");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.moveTo(x, y - 183);
      ctx.lineTo(x + Math.cos(beamA) * 430, y - 230 + Math.sin(beamA) * 120);
      ctx.lineTo(x + Math.cos(beamA) * 430, y - 136 + Math.sin(beamA) * 120);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#e63946";
      ctx.beginPath(); ctx.moveTo(x - 24, y - 196); ctx.lineTo(x, y - 228); ctx.lineTo(x + 24, y - 196);
      ctx.closePath(); ctx.fill();
      break;
    }
    case "castle": {
      ctx.fillStyle = "#cfd6e4"; ctx.fillRect(x - 78, y - 96, 156, 96);
      ctx.fillStyle = "#aeb9cf";
      for (let i = 0; i < 7; i++) ctx.fillRect(x - 78 + i * 24, y - 112, 15, 18);
      drawTowerBody(ctx, x - 88, y, 46, 138, "#dde4f0", "#5a6fa8");
      drawTowerBody(ctx, x + 88, y, 46, 138, "#dde4f0", "#5a6fa8");
      drawTowerBody(ctx, x, y - 40, 56, 150, "#e8edf7", "#e07b39");
      ctx.fillStyle = "#ffd23e";
      ctx.beginPath(); ctx.moveTo(x, y - 243); ctx.lineTo(x + 34, y - 232); ctx.lineTo(x, y - 221);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#4a3a2c";
      ctx.beginPath(); ctx.arc(x, y, 24, Math.PI, 0); ctx.fill(); ctx.fillRect(x - 24, y - 30, 48, 30);
      break;
    }
    case "tower": drawTowerBody(ctx, x, y, 52, 158, "#e8dcc8", ROOFS[seed % 6]); break;
    case "observatory": {
      drawTowerBody(ctx, x, y, 64, 104, "#d8d2e8", "#5a6fa8");
      ctx.fillStyle = "#8a9cc9";
      ctx.beginPath(); ctx.arc(x, y - 104, 42, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = "#2b2d42"; ctx.lineWidth = 13; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x + 6, y - 128); ctx.lineTo(x + 66, y - 178); ctx.stroke();
      ctx.strokeStyle = "#ffd23e"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x + 58, y - 172); ctx.lineTo(x + 72, y - 184); ctx.stroke();
      break;
    }
    case "windmill": {
      ctx.fillStyle = "#f3e9d2";
      ctx.beginPath(); ctx.moveTo(x - 34, y); ctx.lineTo(x - 20, y - 128);
      ctx.lineTo(x + 20, y - 128); ctx.lineTo(x + 34, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = ROOFS[seed % 6];
      ctx.beginPath(); ctx.moveTo(x - 26, y - 126); ctx.lineTo(x, y - 158); ctx.lineTo(x + 26, y - 126);
      ctx.closePath(); ctx.fill();
      ctx.save(); ctx.translate(x, y - 118); ctx.rotate(t * 0.9 + seed);
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = "#fff8ea"; ctx.fillRect(6, -11, 74, 22);
        ctx.strokeStyle = "#b08d57"; ctx.lineWidth = 3; ctx.strokeRect(6, -11, 74, 22);
      }
      ctx.restore();
      ctx.fillStyle = "#6b4a2f"; ctx.beginPath(); ctx.arc(x, y - 118, 9, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "arch": {
      ctx.fillStyle = "#d9c9a8";
      ctx.fillRect(x - 72, y - 118, 30, 118); ctx.fillRect(x + 42, y - 118, 30, 118);
      ctx.beginPath(); ctx.arc(x, y - 118, 72, Math.PI, 0); ctx.lineTo(x + 42, y - 118);
      ctx.arc(x, y - 118, 42, 0, Math.PI, true); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffd23e"; ctx.beginPath(); ctx.arc(x, y - 196, 11, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "statue": {
      ctx.fillStyle = "#9aa5b8"; ctx.fillRect(x - 34, y - 26, 68, 26);
      ctx.fillStyle = "#c3ccd9";
      ctx.beginPath(); ctx.ellipse(x, y - 92, 30, 66, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y - 172, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#c3ccd9"; ctx.lineWidth = 17; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x + 18, y - 128); ctx.lineTo(x + 66, y - 196); ctx.stroke();
      ctx.fillStyle = "#ffd23e"; ctx.beginPath(); ctx.arc(x + 72, y - 206, 15, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "mountain": {
      ctx.fillStyle = "#7d8aa5";
      ctx.beginPath(); ctx.moveTo(x - 150, y); ctx.lineTo(x, y - 238); ctx.lineTo(x + 150, y);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#66738e";
      ctx.beginPath(); ctx.moveTo(x, y - 238); ctx.lineTo(x + 150, y); ctx.lineTo(x + 30, y);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.moveTo(x - 42, y - 172); ctx.lineTo(x, y - 238); ctx.lineTo(x + 42, y - 172);
      ctx.lineTo(x + 16, y - 188); ctx.lineTo(x, y - 172); ctx.lineTo(x - 18, y - 190);
      ctx.closePath(); ctx.fill();
      break;
    }
    case "crystal": {
      const cols = ["#8f7ee0", "#b39df0", "#7ee0d2", "#e0aaff"];
      [[-52, 96], [-18, 168], [22, 132], [56, 78]].forEach(([dx, h], i) => {
        ctx.fillStyle = cols[i % 4];
        ctx.beginPath(); ctx.moveTo(x + dx - 22, y); ctx.lineTo(x + dx, y - h);
        ctx.lineTo(x + dx + 22, y); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.beginPath(); ctx.moveTo(x + dx - 6, y - h * 0.55); ctx.lineTo(x + dx, y - h);
        ctx.lineTo(x + dx + 7, y - h * 0.55); ctx.closePath(); ctx.fill();
      });
      break;
    }
    case "falls": {
      ctx.fillStyle = "#8a9a7d";
      ctx.beginPath(); ctx.moveTo(x - 110, y); ctx.lineTo(x - 70, y - 150); ctx.lineTo(x + 70, y - 150);
      ctx.lineTo(x + 110, y); ctx.closePath(); ctx.fill();
      const g = ctx.createLinearGradient(x, y - 150, x, y);
      g.addColorStop(0, "#bfeaff"); g.addColorStop(1, "#57b8e8");
      ctx.fillStyle = g; ctx.fillRect(x - 26, y - 150, 52, 150);
      ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        const fx = x - 18 + i * 12, off = (t * 90 + i * 37) % 140;
        ctx.beginPath(); ctx.moveTo(fx, y - 148 + off); ctx.lineTo(fx, y - 118 + off); ctx.stroke();
      }
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.beginPath(); ctx.ellipse(x, y + 4, 58, 14, 0, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "bridge": {
      ctx.strokeStyle = "#a8794a"; ctx.lineWidth = 17; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x - 130, y); ctx.quadraticCurveTo(x, y - 74, x + 130, y); ctx.stroke();
      ctx.strokeStyle = "#c99a63"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(x - 130, y - 22); ctx.quadraticCurveTo(x, y - 96, x + 130, y - 22); ctx.stroke();
      ctx.fillStyle = "#8a6a4a";
      for (let i = -2; i <= 2; i++) ctx.fillRect(x + i * 52 - 4, y - 58 + Math.abs(i) * 13, 8, 58 - Math.abs(i) * 13);
      break;
    }
    case "station": {
      ctx.fillStyle = "#e8dcc8"; ctx.fillRect(x - 96, y - 64, 192, 64);
      ctx.fillStyle = "#5a6fa8";
      ctx.beginPath(); ctx.moveTo(x - 108, y - 62); ctx.lineTo(x, y - 112); ctx.lineTo(x + 108, y - 62);
      ctx.closePath(); ctx.fill();
      drawTowerBody(ctx, x + 78, y, 40, 128, "#e8dcc8", "#c8553d");
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y - 82, 19, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#2b2d42"; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(x, y - 82); ctx.lineTo(x, y - 96);
      ctx.moveTo(x, y - 82); ctx.lineTo(x + 11, y - 76); ctx.stroke();
      ctx.fillStyle = night ? "#ffd76a" : "#7fb8d8";
      for (let i = 0; i < 4; i++) ctx.fillRect(x - 78 + i * 42, y - 48, 22, 30);
      break;
    }
    case "market": {
      for (let i = 0; i < 4; i++) {
        const sx = x - 105 + i * 70, sy = y - (i % 2) * 26;
        ctx.fillStyle = "#8a6a4a"; ctx.fillRect(sx - 28, sy - 30, 56, 30);
        for (let sIdx = 0; sIdx < 4; sIdx++) {
          ctx.fillStyle = sIdx % 2 ? "#fff8ea" : ROOFS[(seed + i) % 6];
          ctx.beginPath();
          ctx.moveTo(sx - 34 + sIdx * 17, sy - 30); ctx.lineTo(sx - 17 + sIdx * 17, sy - 56);
          ctx.lineTo(sx + sIdx * 17, sy - 30); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = ["#ff8fa3", "#ffd23e", "#7ee0d2", "#e07b39"][i];
        ctx.beginPath(); ctx.arc(sx - 12, sy - 36, 8, 0, Math.PI * 2);
        ctx.arc(sx + 8, sy - 36, 8, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case "shrine": {
      ctx.fillStyle = "#e8e0f0";
      ctx.fillRect(x - 56, y - 14, 112, 14);
      for (const dx of [-44, -15, 15, 44]) ctx.fillRect(x + dx - 6, y - 92, 12, 80);
      ctx.fillStyle = "#8a5aa8";
      ctx.beginPath(); ctx.moveTo(x - 66, y - 90); ctx.lineTo(x, y - 132); ctx.lineTo(x + 66, y - 90);
      ctx.closePath(); ctx.fill();
      const glow = 0.65 + Math.sin(t * 3 + seed) * 0.35;
      ctx.fillStyle = `rgba(255,210,62,${glow})`;
      ctx.beginPath(); ctx.arc(x, y - 52, 15, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "ruins": {
      ctx.fillStyle = "#b8b0a0";
      [[-66, 92], [-24, 128], [20, 74], [60, 108]].forEach(([dx, h]) => {
        ctx.fillRect(x + dx - 13, y - h, 26, h);
        ctx.fillRect(x + dx - 18, y - h - 10, 36, 12);
      });
      ctx.save(); ctx.translate(x + 8, y - 118); ctx.rotate(0.06);
      ctx.fillRect(-86, -12, 172, 20); ctx.restore();
      ctx.fillStyle = "#7a9a5e";
      ctx.beginPath(); ctx.arc(x - 60, y - 96, 17, 0, Math.PI * 2);
      ctx.arc(x + 64, y - 112, 14, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "town": case "port": {
      const spots = [[-120, 6, 1], [-58, -34, 1.15], [8, -8, 1.3], [74, -40, 1.05], [128, 2, 0.95], [-24, 38, 0.9], [56, 34, 0.85]];
      spots.forEach(([dx, dy, s], i) => drawHouse(ctx, x + dx, y + dy, s, seed + i * 3, night));
      if (lm.kind === "port") { // timber dock reaching toward the water
        ctx.fillStyle = "#a8794a";
        ctx.fillRect(x - 190, y + 52, 210, 17);
        ctx.fillStyle = "#8a6a4a";
        for (let i = 0; i < 6; i++) ctx.fillRect(x - 182 + i * 38, y + 52, 8, 30);
        ctx.strokeStyle = "#6b4a2f"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x - 190, y + 52); ctx.lineTo(x + 20, y + 52); ctx.stroke();
      }
      // Bunting strung between the rooftops — festival of the returning dawn.
      ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 120, y - 58); ctx.quadraticCurveTo(x, y - 22, x + 128, y - 54); ctx.stroke();
      for (let i = 0; i < 9; i++) {
        const u = (i + 0.5) / 9, bx = x - 120 + u * 248, by = y - 58 + Math.sin(u * Math.PI) * 30;
        ctx.fillStyle = ROOFS[i % 6];
        ctx.beginPath(); ctx.moveTo(bx - 8, by); ctx.lineTo(bx + 8, by); ctx.lineTo(bx, by + 15);
        ctx.closePath(); ctx.fill();
      }
      break;
    }
    default: drawTowerBody(ctx, x, y, 52, 140, "#e8dcc8", "#c8553d");
  }
  ctx.restore();
  // Name pills are drawn by main.js in a late pass so towers never clip them.
}

// A sun-shard: a house-sized crystal of morning, hovering, turning slowly,
// throwing a beam into the sky and a pool of light on the ground below.
export function drawSunShard(ctx, shard, cam, t, installed) {
  const x = shard.x - cam.x, y = shard.y - cam.y + Math.sin(t * 1.4 + shard.n) * 9;
  const R = 74;
  const beam = ctx.createLinearGradient(x, y - R, x, y - 560);
  beam.addColorStop(0, installed ? "rgba(255,214,90,0.85)" : "rgba(255,190,80,0.45)");
  beam.addColorStop(1, "rgba(255,190,80,0)");
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(x - 20, y - R + 10); ctx.lineTo(x - 58, y - 560);
  ctx.lineTo(x + 58, y - 560); ctx.lineTo(x + 20, y - R + 10); ctx.closePath(); ctx.fill();
  const pool = ctx.createRadialGradient(x, y + 96, 8, x, y + 96, 150);
  pool.addColorStop(0, "rgba(255,214,90,0.55)"); pool.addColorStop(1, "rgba(255,214,90,0)");
  ctx.fillStyle = pool;
  ctx.beginPath(); ctx.ellipse(x, y + 96, 150, 46, 0, 0, Math.PI * 2); ctx.fill();
  // Orbiting sparkles.
  for (let i = 0; i < 10; i++) {
    const a = t * 1.8 + i * 0.63;
    ctx.fillStyle = "rgba(255,230,150,0.95)";
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 96, y + Math.sin(a) * 34, 3.6, 0, Math.PI * 2); ctx.fill();
  }
  // Faceted crystal: bright core, amber faces, white-hot tip.
  const faces = [
    [[0, -R], [R * 0.52, -R * 0.1], [0, R * 0.28]], "#ffd23e",
    [[0, -R], [0, R * 0.28], [-R * 0.52, -R * 0.1]], "#ffb703",
    [[-R * 0.52, -R * 0.1], [0, R * 0.28], [0, R]], "#fb8500",
    [[R * 0.52, -R * 0.1], [0, R], [0, R * 0.28]], "#ffcf3e",
  ];
  for (let i = 0; i < faces.length; i += 2) {
    ctx.fillStyle = faces[i + 1]; ctx.beginPath();
    faces[i].forEach(([dx, dy], j) => j === 0 ? ctx.moveTo(x + dx, y + dy) : ctx.lineTo(x + dx, y + dy));
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.beginPath(); ctx.moveTo(x, y - R); ctx.lineTo(x + 13, y - R * 0.42); ctx.lineTo(x - 13, y - R * 0.42);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(122,75,0,0.65)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - R); ctx.lineTo(x + R * 0.52, y - R * 0.1); ctx.lineTo(x, y + R);
  ctx.lineTo(x - R * 0.52, y - R * 0.1); ctx.closePath(); ctx.stroke();
  drawPill(ctx, x, y + R + 44, `☀ Sun-Shard ${shard.roman}${installed ? " ✓ home" : ""}`,
    "#5c3a00", "rgba(255,214,90,0.95)", 19);
}

// Beam chain between installed shards — the half-mended sun, drawn across the sky.
export function drawShardChain(ctx, cam, shards, t) {
  const home = shards.filter((s) => s.installed);
  if (home.length < 2) return;
  ctx.save();
  ctx.strokeStyle = "rgba(255,205,70,0.75)"; ctx.lineWidth = 5; ctx.setLineDash([26, 18]);
  ctx.lineDashOffset = -t * 90; ctx.lineCap = "round";
  ctx.beginPath();
  home.forEach((s, i) => {
    const x = s.x - cam.x, y = s.y - cam.y - 60;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.stroke(); ctx.restore();
}
