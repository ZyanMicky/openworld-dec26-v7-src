// selftest.mjs — local verification: counts from data, registry integrity,
// every JS file parses. Run: node selftest.mjs
import { BIOMES, LANDMARKS, SHARDS, QUESTS, RIDES, FOLK, MOTES, ACHIEVEMENTS, COUNTS, landmarkByName } from "./game/src/world-data.js";
import { execFileSync } from "node:child_process";

let fail = 0;
const check = (label, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${label} ${detail}`);
  if (!ok) fail++;
};
check("biomes >= 9", COUNTS.biomes >= 9, `= ${COUNTS.biomes}`);
check("landmarks >= 84", COUNTS.landmarks >= 84, `= ${COUNTS.landmarks}`);
check("quests >= 56", COUNTS.quests >= 56, `= ${COUNTS.quests}`);
check("rides >= 28", COUNTS.rides >= 28, `= ${COUNTS.rides}`);
check("motes >= 480", COUNTS.motes >= 480, `= ${COUNTS.motes}`);
check("folk >= 112", COUNTS.folk >= 112, `= ${COUNTS.folk}`);
check("achievements >= 180", COUNTS.achievements >= 180, `= ${COUNTS.achievements}`);
check("shards = 9", COUNTS.shards === 9);
check("landmark names unique", new Set(LANDMARKS.map((l) => l.name)).size === LANDMARKS.length);
check("quest targets all registered", QUESTS.every((q) => landmarkByName(q.target)));
check("ride docks all registered", RIDES.every((r) => landmarkByName(r.dock)));
check("folk homes all registered", FOLK.every((f) => landmarkByName(f.home)));
check("shard homes all registered", SHARDS.every((s) => landmarkByName(s.home)));
check("every biome has 10 landmarks", BIOMES.every((b) => LANDMARKS.filter((l) => l.biome === b.id).length === 10));
check("every biome has a shard", BIOMES.every((b) => SHARDS.some((s) => s.biome === b.id)));
check("ride kinds cover sail/ride/fly", ["boat", "ferry", "kart", "balloon", "train", "glider"].every((k) => RIDES.some((r) => r.kind === k)),
  RIDES.reduce((m, r) => ((m[r.kind] = (m[r.kind] || 0) + 1), m), {}));
check("all coords inside world", [...LANDMARKS, ...RIDES, ...FOLK, ...MOTES].every((o) => o.x >= 0 && o.x <= 5400 && o.y >= 0 && o.y <= 3600));
for (const f of ["world-data", "terrain-render", "landmarks", "vehicles", "actors", "quests", "hud-map", "input", "main"]) {
  try { execFileSync("node", ["--check", `game/src/${f}.js`]); check(`parse ${f}.js`, true); }
  catch { check(`parse ${f}.js`, false); }
}
console.log("COUNTS", JSON.stringify(COUNTS));
process.exit(fail ? 1 : 0);
