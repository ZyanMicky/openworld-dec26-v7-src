// main.js — DAWNWARDEN: Rewind the Broken Sun. Sail, ride and fly nine
// sun-shards home across a living atlas of 9 biomes, 90 landmarks, 63 quests
// and 30 rides; every shard installed swings the shadows and raises the dawn.

import { WORLD, LANDMARKS, SHARDS, RIDES, FOLK, MOTES, ACHIEVEMENTS, biomeAt, COUNTS } from "./world-data.js";
import { drawGround, drawWaters, drawRoads, drawGoldRoute, drawProp, drawFlowers, drawPill, PROPS, shadowVector, inWater } from "./terrain-render.js";
import { drawLandmark, drawSunShard, drawShardChain } from "./landmarks.js";
import { drawRide, RIDE_ICON, RIDE_TERRAIN } from "./vehicles.js";
import { drawDawnwarden, drawFolk, drawMote } from "./actors.js";
import { newRunState, dawnOf, activeQuest, questTarget, installShard, completeQuestIfArrived, collectMote, meetFolk, useRide } from "./quests.js";
import { drawShardHud, drawQuestTracker, drawWalletHud, drawMinimap, drawControlsBar, drawPopup, drawToast, drawAtlasMap, drawQuestLog } from "./hud-map.js";
import { installInput, moveVector, wasPressed, endInputFrame } from "./input.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const VIEW = { w: 1280, h: 720 };
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

const state = newRunState();
const player = { x: 1020, y: 3060, facing: 1, walking: false, ride: null, speedNow: 0 };
let cam = { x: 420, y: 2580 };
let mapOpen = false, logOpen = false, night = false, waypoint = null;
let promptOverride = null, talkLine = null;

// Screenshot staging (?shot=1..4): real game state, framed for the dossier —
// cover at Port Lumen, the atlas, a night installation, balloon traversal.
function stageShot(n) {
  const home = (count) => {
    SHARDS.forEach((s, i) => { s.installed = i < count; });
    ACHIEVEMENTS.forEach((a, i) => { a.done = i < count * 7; });
  };
  if (n === "1") {
    home(4); state.shardsHome = 4; state.questsDone = 18; state.questIndex = 42;
    state.motes = 214; state.gold = 486;
    player.x = 1020; player.y = 3060; cam = { x: 420, y: 2580 };
    promptOverride = "⛵ E board S.S. Dawnskipper · 🎈 Zephyr balloon · F install Sun-Shard VII · M atlas map";
  } else if (n === "2") {
    home(4); state.shardsHome = 4; state.questsDone = 18; state.questIndex = 42;
    state.motes = 214; state.gold = 486; mapOpen = true;
    promptOverride = "ATLAS MAP · 9 biomes · 90 landmarks · ◆ shards home · gold route to Lumen Lighthouse · M close";
  } else if (n === "3") {
    home(5); state.shardsHome = 5; state.questsDone = 24; state.questIndex = 28;
    state.motes = 301; state.gold = 742; night = true;
    player.x = 2250; player.y = 1900; cam = { x: 1900, y: 1480 };
    state.popup = { title: "☀ SUN-SHARD V INSTALLED",
      body: "The broken sun rewinds over Dawnmere — dawn is now 56%, and the beam chain reaches the capital.",
      sub: "5 of 9 shards home · +150 gold · next shard: Kite Festival Grounds" };
    promptOverride = "🌙 Night in Dawnmere · shard-light chains across the sky · F install · M atlas map";
  } else if (n === "4") {
    home(6); state.shardsHome = 6; state.questsDone = 31; state.questIndex = 52;
    state.motes = 388; state.gold = 965;
    player.ride = RIDES[1]; player.x = 2350; player.y = 2680;
    RIDES[1].x = 2350; RIDES[1].y = 2680;
    cam = { x: 1720, y: 2300 };
    promptOverride = "🎈 Flying the Zephyr over Coral Shallows · E land at a dock · M atlas map · follow the gold route";
  }
}
if (shot) stageShot(shot);

installInput(canvas, (sx, sy) => {
  if (shot) return;
  waypoint = { x: cam.x + sx, y: cam.y + sy, name: "waypoint" };
  state.toast = { text: "◆ Gold waypoint set — follow the route", until: performance.now() + 2400 };
});

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const nearest = (list, maxD) => list.reduce((best, item) =>
  dist(player, item) < maxD && (!best || dist(player, item) < dist(player, best)) ? item : best, null);

function update(dt) {
  if (shot) return;
  if (wasPressed("m")) { mapOpen = !mapOpen; logOpen = false; }
  if (wasPressed("q")) { logOpen = !logOpen; mapOpen = false; }
  if (wasPressed("escape")) { mapOpen = logOpen = false; state.popup = null; }
  if (state.popup && (wasPressed("e") || wasPressed("f") || wasPressed(" "))) state.popup = null;
  if (mapOpen || logOpen) return;

  const mv = moveVector();
  const baseSpeed = player.ride ? player.ride.speed : (mv.sprint ? 340 : 215);
  player.walking = mv.active;
  player.speedNow = mv.active ? baseSpeed : 0;
  if (mv.active) {
    if (mv.x) player.facing = mv.x > 0 ? 1 : -1;
    const nx = Math.min(WORLD.w - 40, Math.max(40, player.x + mv.x * baseSpeed * dt));
    const ny = Math.min(WORLD.h - 40, Math.max(40, player.y + mv.y * baseSpeed * dt));
    const terrain = player.ride ? RIDE_TERRAIN[player.ride.kind] : "land";
    const blocked = (terrain === "land" && inWater(nx, ny)) ||
                    (terrain === "water" && !inWater(nx, ny));
    if (!blocked) { player.x = nx; player.y = ny; }
    else if (!inWater(nx, player.y) && terrain === "land") player.x = nx;
    else if (!inWater(player.x, ny) && terrain === "land") player.y = ny;
    if (player.ride) { player.ride.x = player.x; player.ride.y = player.y; }
  }

  // E: board / leave a ride, or talk to the nearest folk.
  if (wasPressed("e") && !state.popup) {
    if (player.ride) {
      const dock = LANDMARKS.find((l) => l.name === player.ride.dock);
      player.x = dock.x; player.y = dock.y + 70; player.ride = null;
    } else {
      const ride = nearest(RIDES, 190), folk = nearest(FOLK, 120);
      if (ride) {
        player.ride = ride; player.x = ride.x; player.y = ride.y; useRide(state, ride);
        state.toast = { text: `${RIDE_ICON[ride.kind]} Boarded ${ride.name} — E to leave at ${ride.dock}`,
          until: performance.now() + 3400 };
      } else if (folk) {
        meetFolk(state, folk);
        talkLine = `${folk.name}, ${folk.role}: “${folk.line}”`;
      }
    }
  }
  // F: install a waiting sun-shard and rewind the sun.
  if (wasPressed("f")) {
    const shard = nearest(SHARDS.filter((s) => !s.installed), 260);
    if (shard) installShard(state, shard);
  }
  for (const mote of MOTES) if (!mote.taken && dist(player, mote) < 46) collectMote(state, mote);
  if (waypoint && dist(player, waypoint) < 60) waypoint = null;
  completeQuestIfArrived(state, player);

  const biome = biomeAt(player.x, player.y);
  if (!state.biomesSeen.has(biome.id)) {
    state.biomesSeen.add(biome.id);
    if (state.biomesSeen.size > 1)
      state.toast = { text: `${biome.icon} Entered ${biome.name} — biome ${state.biomesSeen.size}/${COUNTS.biomes}`,
        until: performance.now() + 3200 };
  }
  cam.x = Math.min(WORLD.w - VIEW.w, Math.max(0, player.x - VIEW.w / 2));
  cam.y = Math.min(WORLD.h - VIEW.h, Math.max(0, player.y - VIEW.h / 2));
}

function contextPrompt() {
  if (promptOverride) return promptOverride;
  if (talkLine) return talkLine;
  const shard = nearest(SHARDS.filter((s) => !s.installed), 260);
  if (shard) return `☀ Press F — install Sun-Shard ${shard.roman} and rewind the sun (dawn ${Math.round(dawnOf(state) * 100)}% → ${Math.round((state.shardsHome + 1) / 9 * 100)}%)`;
  if (player.ride) return `${RIDE_ICON[player.ride.kind]} Riding ${player.ride.name} · E leave at ${player.ride.dock} · M atlas map`;
  const ride = nearest(RIDES, 190);
  if (ride) return `${RIDE_ICON[ride.kind]} Press E — board ${ride.name} (${ride.kind}, dock: ${ride.dock})`;
  const folk = nearest(FOLK, 120);
  if (folk) return `💬 Press E — talk to ${folk.name}, ${folk.role} of ${folk.home}`;
  return null;
}

function draw(t) {
  const dawn = dawnOf(state);
  const sh = shadowVector(dawn);
  drawGround(ctx, cam, VIEW, dawn, t);
  drawRoads(ctx, cam, LANDMARKS);
  drawWaters(ctx, cam, VIEW, t);
  drawFlowers(ctx, cam, VIEW, t);
  if (night) { ctx.fillStyle = "rgba(16,22,58,0.46)"; ctx.fillRect(0, 0, VIEW.w, VIEW.h); }
  else if (dawn < 0.34) {
    ctx.fillStyle = `rgba(64,52,110,${(0.34 - dawn) * 0.55})`;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }

  const target = waypoint || questTarget(state);
  const routeLabel = waypoint ? "◆ your waypoint"
    : `★ ${questTarget(state).name} · ${Math.round(dist(player, target) / 4)} m`;
  drawGoldRoute(ctx, cam, player, target, t, routeLabel);

  // Everything standing on the world, sorted by depth so towns overlap right.
  const actors = [];
  for (const p of PROPS) if (p.x > cam.x - 80 && p.x < cam.x + VIEW.w + 80 && p.y > cam.y - 40 && p.y < cam.y + VIEW.h + 120)
    actors.push({ y: p.y, draw: () => drawProp(ctx, p, cam, sh) });
  for (const lm of LANDMARKS) if (lm.x > cam.x - 320 && lm.x < cam.x + VIEW.w + 320 && lm.y > cam.y - 160 && lm.y < cam.y + VIEW.h + 320)
    actors.push({ y: lm.y, draw: () => drawLandmark(ctx, lm, cam, sh, t, night) });
  const nearRide = nearest(RIDES.filter((r) => r !== player.ride), 420);
  const nearFolk = nearest(FOLK, 300);
  for (const ride of RIDES) if (ride !== player.ride)
    actors.push({ y: ride.y, draw: () => drawRide(ctx, ride, cam, t, { label: ride === nearRide }) });
  for (const folk of FOLK) actors.push({ y: folk.y, draw: () => drawFolk(ctx, folk, cam, t, folk === nearFolk) });
  for (const mote of MOTES) if (!mote.taken) actors.push({ y: mote.y - 400, draw: () => drawMote(ctx, mote, cam, t) });
  if (player.ride) actors.push({ y: player.y, draw: () =>
    drawRide(ctx, player.ride, cam, t, { x: player.x, y: player.y, moving: player.walking }) });
  const riderLift = player.ride?.kind === "balloon" ? 8 : player.ride?.kind === "glider" ? 26 : 0;
  const riderScale = player.ride?.kind === "balloon" ? 0.82 : 1.18;
  actors.push({ y: player.y + 1, draw: () =>
    drawDawnwarden(ctx, player.x - cam.x, player.y - cam.y - riderLift, t, player.facing, player.walking && !player.ride, riderScale) });
  actors.sort((a, b) => a.y - b.y).forEach((a) => a.draw());

  for (const lm of LANDMARKS)
    if ((lm.hero || lm.kind === "town" || lm.kind === "port") &&
        lm.x > cam.x - 160 && lm.x < cam.x + VIEW.w + 160 && lm.y > cam.y && lm.y < cam.y + VIEW.h - 30)
      drawPill(ctx, lm.x - cam.x, lm.y - cam.y + 36, lm.name, "#fff", "rgba(20,26,44,0.85)", 18);
  drawShardChain(ctx, cam, SHARDS, t);
  for (const shard of SHARDS)
    if (shard.x > cam.x - 260 && shard.x < cam.x + VIEW.w + 260 && shard.y > cam.y - 700 && shard.y < cam.y + VIEW.h + 260)
      drawSunShard(ctx, shard, cam, t, shard.installed);

  // Sky: dawn glow grows with shards home; night deepens it to starlight.
  const glow = ctx.createRadialGradient(1120, -80, 60, 1120, -80, 900);
  glow.addColorStop(0, `rgba(255,205,90,${0.16 + dawn * 0.4})`);
  glow.addColorStop(1, "rgba(255,205,90,0)");
  ctx.fillStyle = glow; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  if (night) {
    ctx.fillStyle = "rgba(16,22,58,0.20)"; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    for (let i = 0; i < 130; i++) {
      const sx = (i * 173) % VIEW.w, sy = (i * 97) % 330;
      ctx.globalAlpha = 0.35 + ((i * 37) % 60) / 100;
      ctx.beginPath(); ctx.arc(sx, sy, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#f4ecd8"; ctx.beginPath(); ctx.arc(1168, 92, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(16,22,58,0.42)"; ctx.beginPath(); ctx.arc(1152, 82, 30, 0, Math.PI * 2); ctx.fill();
  }
  const vig = ctx.createRadialGradient(640, 360, 420, 640, 360, 860);
  vig.addColorStop(0, "rgba(10,14,30,0)"); vig.addColorStop(1, "rgba(10,14,30,0.30)");
  ctx.fillStyle = vig; ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  // HUD: shard counter, quest tracker, wallet, minimap, controls.
  const biome = biomeAt(player.x, player.y);
  if (!mapOpen && !logOpen) {
  drawShardHud(ctx, state, biome);
  drawQuestTracker(ctx, state, player);
  const speedLabel = player.ride
    ? `${RIDE_ICON[player.ride.kind]} ${player.ride.kind} · ${Math.round(player.ride.speed / 10)} km/h${RIDE_TERRAIN[player.ride.kind] === "sky" ? " · alt 120m" : ""}`
    : null;
  drawWalletHud(ctx, state, speedLabel);
  drawMinimap(ctx, state, player, questTarget(state));
  }
  drawToast(ctx, state.toast);
  if (state.popup && !mapOpen) drawPopup(ctx, state.popup);
  if (mapOpen) drawAtlasMap(ctx, state, player, questTarget(state));
  if (logOpen) drawQuestLog(ctx, state);
  drawControlsBar(ctx, contextPrompt());
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw(shot ? 2.4 : now / 1000);
  endInputFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for the local self-test and curious players in the console.
window.DAWNWARDEN = { state, player, COUNTS, activeQuest: () => activeQuest(state) };
