// hud-map.js — everything the player reads at a glance: the shard counter and
// dawn bar, the quest tracker with its gold-route distance, the minimap, the
// full atlas map (M) that matches the world dot for dot, and quest popups.

import { BIOMES, BIOME_W, BIOME_H, WORLD, LANDMARKS, SHARDS, COUNTS } from "./world-data.js";
import { WATERS, drawPill } from "./terrain-render.js";
import { activeQuest, questDistance, dawnOf, achievementsDone } from "./quests.js";
import { CONTROLS_LINE } from "./input.js";

function panel(ctx, x, y, w, h, alpha = 0.86) {
  ctx.fillStyle = `rgba(18,24,44,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = "rgba(255,210,62,0.65)"; ctx.lineWidth = 2.4; ctx.stroke();
}

// Top-left: title, the one mechanic in one line, shard pips and the dawn bar.
export function drawShardHud(ctx, state, biome) {
  panel(ctx, 18, 16, 462, 118);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd23e"; ctx.font = "900 34px system-ui";
  ctx.fillText("☀ DAWNWARDEN", 38, 58);
  ctx.fillStyle = "#fff"; ctx.font = "700 19px system-ui";
  ctx.fillText(`Rewind the Broken Sun — ${biome.icon} ${biome.name}`, 38, 86);
  for (let i = 0; i < 9; i++) {
    const x = 46 + i * 27, y = 112;
    ctx.fillStyle = i < state.shardsHome ? "#ffd23e" : "rgba(255,255,255,0.28)";
    ctx.beginPath();
    ctx.moveTo(x, y - 12); ctx.lineTo(x + 9, y); ctx.lineTo(x, y + 12); ctx.lineTo(x - 9, y);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#fff"; ctx.font = "900 21px system-ui";
  ctx.font = "900 18px system-ui";
  ctx.fillText(`${state.shardsHome}/9 shards · dawn ${Math.round(dawnOf(state) * 100)}%`, 278, 120);
}

// Top-centre quest tracker: what, where, how far along the gold route.
export function drawQuestTracker(ctx, state, player) {
  const quest = activeQuest(state);
  panel(ctx, 492, 16, 430, 118);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd23e"; ctx.font = "900 18px system-ui";
  ctx.fillText(`★ MAIN QUEST ${state.questsDone + 1}/${COUNTS.quests} · follow the gold route`, 514, 46);
  ctx.fillStyle = "#fff"; ctx.font = "800 21px system-ui";
  wrapText(ctx, quest.title, 514, 72, 392, 25, 2);
  ctx.fillStyle = "#ffe9a8"; ctx.font = "700 17px system-ui";
  ctx.fillText(`from ${quest.giver.split(',')[0]} · ${questDistance(state, player)} m · reward ${quest.reward} gold`, 514, 124);
}

// Right side: gold, motes, achievements — the checklist always in sight.
export function drawWalletHud(ctx, state, speedLabel) {
  panel(ctx, 946, 16, 316, 118);
  ctx.textAlign = "left"; ctx.fillStyle = "#fff"; ctx.font = "800 19px system-ui";
  ctx.fillText(`🪙 ${state.gold} gold · ✨ ${state.motes}/${COUNTS.motes} motes`, 966, 48);
  ctx.fillText(`🏆 ${achievementsDone()}/${COUNTS.achievements} achievements`, 966, 76);
  if (speedLabel) {
    ctx.fillStyle = "#ffd23e"; ctx.font = "900 19px system-ui";
    ctx.fillText(speedLabel, 966, 104);
  }
}

// Minimap: the nine biomes in miniature, shard diamonds, gold target, player arrow.
export function drawMinimap(ctx, state, player, target) {
  const x = 1096, y = 150, w = 156, h = 104, sx = w / WORLD.w, sy = h / WORLD.h;
  panel(ctx, x - 10, y - 10, w + 20, h + 44);
  for (const b of BIOMES) {
    ctx.fillStyle = b.ground;
    ctx.fillRect(x + b.col * BIOME_W * sx, y + b.row * BIOME_H * sy, BIOME_W * sx, BIOME_H * sy);
  }
  ctx.fillStyle = "rgba(47,168,201,0.85)";
  for (const water of WATERS) {
    ctx.beginPath();
    ctx.ellipse(x + water.x * sx, y + water.y * sy, water.rx * sx, water.ry * sy, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#ffd23e"; ctx.lineWidth = 2.6; ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(x + player.x * sx, y + player.y * sy);
  ctx.lineTo(x + target.x * sx, y + target.y * sy); ctx.stroke(); ctx.setLineDash([]);
  for (const shard of SHARDS) {
    ctx.fillStyle = shard.installed ? "#ffd23e" : "#fff";
    const px = x + shard.x * sx, py = y + shard.y * sy;
    ctx.beginPath(); ctx.moveTo(px, py - 7); ctx.lineTo(px + 5, py); ctx.lineTo(px, py + 7);
    ctx.lineTo(px - 5, py); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#e63946";
  ctx.beginPath(); ctx.arc(x + target.x * sx, y + target.y * sy, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.strokeStyle = "#2b2d42"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + player.x * sx, y + player.y * sy, 6.5, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.font = "800 15px system-ui"; ctx.textAlign = "left";
  ctx.fillText("ATLAS · M = full map", x, y + h + 26);
}

// Bottom bar: controls, always readable, never covering the world centre.
export function drawControlsBar(ctx, prompt) {
  ctx.fillStyle = "rgba(18,24,44,0.82)";
  ctx.beginPath(); ctx.roundRect(18, 676, 1244, 34, 12); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "700 17px system-ui"; ctx.textAlign = "center";
  ctx.fillText(prompt || CONTROLS_LINE, 640, 699);
}

// Centre popup: shard installed / quest complete — the reward moment.
export function drawPopup(ctx, popup) {
  panel(ctx, 320, 452, 640, 158, 0.94);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd23e"; ctx.font = "900 36px system-ui";
  ctx.fillText(popup.title, 640, 504);
  ctx.fillStyle = "#fff"; ctx.font = "700 21px system-ui";
  wrapText(ctx, popup.body, 640, 538, 590, 27, 2, true);
  ctx.fillStyle = "#ffe9a8"; ctx.font = "800 19px system-ui";
  ctx.fillText(popup.sub, 640, 592);
}

export function drawToast(ctx, toast) {
  if (!toast || performance.now() > toast.until) return;
  drawPill(ctx, 640, 150, toast.text, "#5c3a00", "rgba(255,214,90,0.96)", 21);
}

// The full atlas (M): parchment, nine named biomes, all 90 landmark dots,
// shard diamonds, waters, roads, the gold route and a counts legend —
// the map that matches the world, because both draw the same data.
export function drawAtlasMap(ctx, state, player, target) {
  ctx.fillStyle = "rgba(10,14,30,0.72)"; ctx.fillRect(0, 0, 1280, 720);
  const mx = 70, my = 66, mw = 880, mh = 586, sx = mw / WORLD.w, sy = mh / WORLD.h;
  ctx.fillStyle = "#f7ead0";
  ctx.beginPath(); ctx.roundRect(mx - 18, my - 18, mw + 36, mh + 36, 20); ctx.fill();
  ctx.strokeStyle = "#a8794a"; ctx.lineWidth = 4; ctx.stroke();
  for (const b of BIOMES) {
    ctx.fillStyle = b.ground;
    ctx.fillRect(mx + b.col * BIOME_W * sx, my + b.row * BIOME_H * sy, BIOME_W * sx, BIOME_H * sy);
    ctx.strokeStyle = "rgba(90,60,30,0.35)"; ctx.lineWidth = 2;
    ctx.strokeRect(mx + b.col * BIOME_W * sx, my + b.row * BIOME_H * sy, BIOME_W * sx, BIOME_H * sy);
  }
  ctx.fillStyle = "rgba(47,168,201,0.9)";
  for (const water of WATERS) {
    ctx.beginPath();
    ctx.ellipse(mx + water.x * sx, my + water.y * sy, water.rx * sx, water.ry * sy, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(255,246,220,0.8)"; ctx.lineWidth = 2.4;
  for (let b = 0; b < 9; b++) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const l = LANDMARKS[b * 10 + i];
      const px = mx + l.x * sx, py = my + l.y * sy;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  for (const l of LANDMARKS) {
    ctx.fillStyle = l.hero ? "#c8553d" : "rgba(43,45,66,0.75)";
    ctx.beginPath(); ctx.arc(mx + l.x * sx, my + l.y * sy, l.hero ? 5 : 3.2, 0, Math.PI * 2); ctx.fill();
  }
  for (const b of BIOMES) {
    const cx = mx + (b.col + 0.5) * BIOME_W * sx, cy = my + b.row * BIOME_H * sy + 30;
    drawPill(ctx, cx, cy, `${b.icon} ${b.name}`, "#2b2d42", "rgba(255,248,234,0.92)", 19);
  }
  ctx.strokeStyle = "#e8a812"; ctx.lineWidth = 5; ctx.setLineDash([13, 9]); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(mx + player.x * sx, my + player.y * sy);
  ctx.quadraticCurveTo(mx + (player.x + target.x) / 2 * sx, my + Math.min(player.y, target.y) * sy - 46,
    mx + target.x * sx, my + target.y * sy);
  ctx.stroke(); ctx.setLineDash([]);
  for (const shard of SHARDS) {
    const px = mx + shard.x * sx, py = my + shard.y * sy;
    ctx.fillStyle = shard.installed ? "#ffb703" : "#ffffff";
    ctx.strokeStyle = "#7a4b00"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(px, py - 15); ctx.lineTo(px + 10, py); ctx.lineTo(px, py + 15);
    ctx.lineTo(px - 10, py); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#5c3a00"; ctx.font = "900 15px system-ui"; ctx.textAlign = "center";
    ctx.fillText(shard.roman, px, py + 5);
  }
  ctx.fillStyle = "#e63946";
  ctx.beginPath(); ctx.arc(mx + target.x * sx, my + target.y * sy, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "900 13px system-ui"; ctx.textAlign = "center";
  ctx.fillText("!", mx + target.x * sx, my + target.y * sy + 5);
  ctx.fillStyle = "#2b2d42";
  ctx.beginPath(); ctx.arc(mx + player.x * sx, my + player.y * sy, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffd23e";
  ctx.beginPath(); ctx.arc(mx + player.x * sx, my + player.y * sy, 5, 0, Math.PI * 2); ctx.fill();
  drawPill(ctx, mx + player.x * sx, my + player.y * sy - 26, "YOU · Dawnwarden", "#fff", "rgba(20,26,44,0.9)", 16);

  // Legend column: the whole atlas counted, from the same data tables.
  const lx = 986;
  panel(ctx, lx, 48, 268, 624, 0.92);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd23e"; ctx.font = "900 30px system-ui";
  ctx.fillText("THE ATLAS", lx + 24, 98);
  ctx.fillStyle = "#fff"; ctx.font = "700 19px system-ui";
  const lines = [
    `☀ ${state.shardsHome}/9 sun-shards home`,
    `🌍 ${COUNTS.biomes} biomes to cross`,
    `🏰 ${COUNTS.landmarks} named landmarks`,
    `★ ${COUNTS.quests} quests on the route`,
    `⛵ ${COUNTS.rides} rides: sail·ride·fly`,
    `🧑 ${COUNTS.folk} folk to meet`,
    `✨ ${COUNTS.motes} dawn-motes`,
    `🏆 ${COUNTS.achievements} achievements`,
    "",
    "◆ gold = shard home",
    "◇ white = shard waiting",
    "● red ! = quest target",
    "┄ gold line = your route",
    "",
    `Dawn is ${Math.round(dawnOf(state) * 100)}% mended.`,
    "Install all 9 shards and",
    "morning returns.",
  ];
  lines.forEach((line, i) => ctx.fillText(line, lx + 24, 140 + i * 30));
  drawPill(ctx, 640, 40, "☀ DAWNWARDEN — Rewind the Broken Sun · atlas of the nine biomes",
    "#5c3a00", "rgba(255,214,90,0.96)", 20);
}

// Quest log (Q): the next quests on the chain, with givers and rewards.
export function drawQuestLog(ctx, state) {
  panel(ctx, 340, 110, 600, 500, 0.95);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd23e"; ctx.font = "900 32px system-ui";
  ctx.fillText(`★ QUEST LOG · ${state.questsDone}/${COUNTS.quests} done`, 376, 162);
  ctx.font = "700 20px system-ui";
  for (let i = 0; i < 8; i++) {
    const q = activeQuest({ ...state, questIndex: state.questIndex + i });
    ctx.fillStyle = i === 0 ? "#ffd23e" : "#fff";
    wrapText(ctx, `${i === 0 ? "▶" : "·"} ${q.title}`, 376, 206 + i * 56, 530, 24, 1);
    ctx.fillStyle = "#c9d4ea"; ctx.font = "600 16px system-ui";
    ctx.fillText(`   ${q.giver} · reward ${q.reward} gold`, 376, 230 + i * 56);
    ctx.font = "700 20px system-ui";
  }
}

function wrapText(ctx, text, x, y, maxW, lineH, maxLines, centre = false) {
  const words = text.split(" ");
  let line = "", lines = 0;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) {
      ctx.fillText(line.trim(), centre ? x : x, y + lines * lineH);
      line = ""; lines++;
      if (lines >= maxLines) return;
    }
    line += word + " ";
  }
  if (line && lines < maxLines) ctx.fillText(line.trim(), x, y + lines * lineH);
}
