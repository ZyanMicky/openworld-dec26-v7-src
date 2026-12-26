// world-data.js — the whole living atlas as data: 9 biomes, 90 named landmarks,
// 9 sun-shards, 63 quests, 30 rides, 126 folk, 567 dawn-motes, 189 achievements.
// Every count the HUD and title claim is computed from these tables, never typed in.

export const WORLD = { w: 5400, h: 3600, name: "The Broken Atlas" };

// Deterministic scatter so the world, the minimap and the atlas always agree.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// 3x3 atlas. ground = terrain base, deep = shaded patches, accent = flora/props,
// water = lakes/bays drawn inside the biome, sky = dawn tint for the vignette.
export const BIOMES = [
  { id: "frostpeak", name: "Frostpeak Tundra", icon: "❄", col: 0, row: 0, ground: "#d7e5ef", deep: "#b9cfdf", accent: "#3d6b5c", flora: "pine", water: "#9fd3e8" },
  { id: "ember", name: "Ember Highlands", icon: "🌋", col: 1, row: 0, ground: "#9a6a4e", deep: "#7c5138", accent: "#e07b39", flora: "basalt", water: "#f2a03d" },
  { id: "prism", name: "Prism Fields", icon: "🔮", col: 2, row: 0, ground: "#c3b2e8", deep: "#a58fd6", accent: "#7ee0d2", flora: "crystal", water: "#bfe9ff" },
  { id: "mistwood", name: "Mistwood", icon: "🌲", col: 0, row: 1, ground: "#4d7a52", deep: "#38603f", accent: "#9fd08a", flora: "oak", water: "#7fc4c9" },
  { id: "verdant", name: "Verdant Vale", icon: "🌻", col: 1, row: 1, ground: "#86c25e", deep: "#67a447", accent: "#f4d35e", flora: "oak", water: "#6fc3df" },
  { id: "steppe", name: "Golden Steppe", icon: "🌾", col: 2, row: 1, ground: "#e6c96e", deep: "#d1ad4e", accent: "#b5651d", flora: "wheat", water: "#8fd0d8" },
  { id: "azure", name: "Azure Coast", icon: "⚓", col: 0, row: 2, ground: "#eed9a3", deep: "#dec184", accent: "#2e8b8b", flora: "palm", water: "#2fa8c9" },
  { id: "coral", name: "Coral Shallows", icon: "🪸", col: 1, row: 2, ground: "#57c4b8", deep: "#3da79b", accent: "#ff8fa3", flora: "coral", water: "#1f8fb8" },
  { id: "twilight", name: "Twilight Marsh", icon: "🦉", col: 2, row: 2, ground: "#5d6b8a", deep: "#46536e", accent: "#c9a7eb", flora: "reed", water: "#4a6fa5" },
];
export const BIOME_W = WORLD.w / 3, BIOME_H = WORLD.h / 3;
export function biomeAt(x, y) {
  const col = Math.min(2, Math.max(0, Math.floor(x / BIOME_W)));
  const row = Math.min(2, Math.max(0, Math.floor(y / BIOME_H)));
  return BIOMES[row * 3 + col];
}

// Lakes and bays (world coords). Azure Coast holds the Port Lumen bay;
// Coral Shallows is mostly sea with island ground under its landmarks.
export const WATERS = [
  { x: 560, y: 3320, rx: 600, ry: 340 },
  { x: 2700, y: 3080, rx: 1180, ry: 440 },
  { x: 4550, y: 1150, rx: 440, ry: 260 },
  { x: 800, y: 2050, rx: 420, ry: 230 },
  { x: 3300, y: 2050, rx: 380, ry: 200 },
  { x: 900, y: 1050, rx: 400, ry: 210 },
  { x: 4650, y: 3250, rx: 500, ry: 260 },
];
export function inWater(x, y) {
  return WATERS.some((w) => ((x - w.x) / w.rx) ** 2 + ((y - w.y) / w.ry) ** 2 < 1);
}

// Ten named landmarks per biome: [name, kind]. Kind drives the drawn silhouette.
const LANDMARK_TABLE = {
  frostpeak: [["Aurora Spire", "tower"], ["Hailstone Keep", "castle"], ["The Frozen Bell", "shrine"], ["Wolfpine Watch", "tower"], ["Glaciergate Arch", "arch"], ["Sleetmere Port", "port"], ["Old Mother Pine", "statue"], ["Icefall Steps", "falls"], ["Rimewind Mill", "windmill"], ["Starfall Observatory", "observatory"]],
  ember: [["Cinder Crown", "mountain"], ["Ashfall Forge-Town", "town"], ["The Smiling Caldera", "mountain"], ["Basalt Choir", "ruins"], ["Emberline Station", "station"], ["Sulfur Baths", "shrine"], ["Dragonglass Bridge", "bridge"], ["Obsidian Market", "market"], ["Pyre Lighthouse", "lighthouse"], ["The Cooling Heart", "crystal"]],
  prism: [["Prism Cathedral", "castle"], ["Rainbow Quarry", "ruins"], ["The Singing Geode", "crystal"], ["Violet Observatory", "observatory"], ["Mirrorlake Pier", "port"], ["Kaleido Arch", "arch"], ["Amethyst Hamlet", "town"], ["Echo Crystal Choir", "crystal"], ["The Bent Light Tower", "tower"], ["Opal Falls", "falls"]],
  mistwood: [["Elderbough Hollow", "town"], ["The Listening Stones", "ruins"], ["Fogbell Tower", "tower"], ["Mossback Bridge", "bridge"], ["Firefly Shrine", "shrine"], ["Owlroot Observatory", "observatory"], ["The Drowned Chapel", "ruins"], ["Sporemarket", "market"], ["Stag of the Mist", "statue"], ["Raincatcher Falls", "falls"]],
  verdant: [["Dawnmere, Capital of Morning", "town"], ["Sunward Castle", "castle"], ["The Great Sundial", "statue"], ["Harvestwind Mill", "windmill"], ["Dawnmere Station", "station"], ["Honeybrook Bridge", "bridge"], ["The First Orchard", "market"], ["Bellflower Shrine", "shrine"], ["Cartographer's Tower", "tower"], ["Morningstar Arch", "arch"]],
  steppe: [["Kite Festival Grounds", "market"], ["The Long Shadow Horse", "statue"], ["Wheatsea Windmill", "windmill"], ["Nomad's Rest Caravanserai", "town"], ["Skyrail Steppe Station", "station"], ["The Whistling Canyon", "arch"], ["Sunset Burial Mounds", "ruins"], ["Eagle's Perch Tower", "tower"], ["The Golden Ford", "bridge"], ["Stormcaller Shrine", "shrine"]],
  azure: [["Port Lumen", "port"], ["Lumen Lighthouse", "lighthouse"], ["The Sailmaker's Row", "market"], ["Tideclock Tower", "tower"], ["Gullwing Arch", "arch"], ["Saltmarsh Hamlet", "town"], ["The Wreck of the Meridian", "ruins"], ["Pearldiver Pier", "port"], ["Cape of First Light", "statue"], ["Brinewind Mill", "windmill"]],
  coral: [["Turtleback Isle", "town"], ["The Sunken Ballroom", "ruins"], ["Coral Crown Reef", "crystal"], ["Lagoon Lantern Port", "port"], ["Manta Ray Bridge", "bridge"], ["The Pearl Observatory", "observatory"], ["Seahorse Shrine", "shrine"], ["Shipwreck Market", "market"], ["The Breathing Atoll", "falls"], ["Starfish Lighthouse", "lighthouse"]],
  twilight: [["Duskhaven", "town"], ["The Moonmoth Observatory", "observatory"], ["Willowisp Causeway", "bridge"], ["The Sleeping Giant", "mountain"], ["Owl Parliament Ruins", "ruins"], ["Lanternreed Port", "port"], ["The Violet Bell Tower", "tower"], ["Dreamwater Shrine", "shrine"], ["Firefly Market", "market"], ["The Last Sunset Arch", "arch"]],
};

// Hand-placed hero landmarks (the cover shot reads these); the rest scatter by seed.
const HERO_SPOTS = {
  "Port Lumen": [1180, 3120], "Lumen Lighthouse": [1360, 2820],
  "Dawnmere, Capital of Morning": [2700, 1830], "Sunward Castle": [2980, 1640],
  "Aurora Spire": [900, 520], "Cinder Crown": [2700, 480],
  "Prism Cathedral": [4550, 560], "Elderbough Hollow": [880, 1780],
  "Kite Festival Grounds": [4520, 1830], "Turtleback Isle": [2850, 2920],
  "Duskhaven": [4520, 3020],
};

export const LANDMARKS = [];
for (const biome of BIOMES) {
  const rnd = seededRandom(1000 + biome.col * 77 + biome.row * 131);
  LANDMARK_TABLE[biome.id].forEach(([name, kind], i) => {
    const hero = HERO_SPOTS[name];
    let x = hero ? hero[0] : 0, y = hero ? hero[1] : 0;
    for (let tries = 0; !hero && tries < 24; tries++) {
      x = biome.col * BIOME_W + 240 + rnd() * (BIOME_W - 480);
      y = biome.row * BIOME_H + 220 + rnd() * (BIOME_H - 440);
      if (biome.id === "coral" || !inWater(x, y)) break;
    }
    LANDMARKS.push({ id: `${biome.id}-${i}`, name, kind, biome: biome.id, x: Math.round(x), y: Math.round(y), hero: !!hero });
  });
}
export const landmarkByName = (name) => LANDMARKS.find((l) => l.name === name);

// The nine sun-shards: one cradled above a hero landmark in every biome.
// Installing one (F) rewinds the broken sun: dawn % rises, shadows swing,
// and a beam of light chains it to the shards already home.
const SHARD_HOMES = ["Aurora Spire", "Cinder Crown", "Prism Cathedral", "Elderbough Hollow",
  "Dawnmere, Capital of Morning", "Kite Festival Grounds", "Lumen Lighthouse",
  "Turtleback Isle", "Duskhaven"];
export const SHARDS = SHARD_HOMES.map((home, i) => {
  const at = landmarkByName(home);
  return { n: i + 1, roman: ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"][i],
    home, biome: at.biome, x: at.x - 175, y: at.y - 60, installed: false };
});

// 30 rides: sail, ride and fly. Board with E; each has its own speed and terrain rule.
const RIDE_TABLE = [
  ["S.S. Dawnskipper", "boat", "Port Lumen"], ["Zephyr of Port Lumen", "balloon", "Port Lumen"],
  ["Lumen Ferry 'Second Bell'", "ferry", "Pearldiver Pier"], ["Gullwing Glider", "glider", "Gullwing Arch"],
  ["Saltmarsh Kart 'Brine'", "kart", "Saltmarsh Hamlet"], ["Dawnmere Skyrail Express", "train", "Dawnmere Station"],
  ["Harvest Kart 'Honey'", "kart", "The First Orchard"], ["Vale Balloon 'Sunward'", "balloon", "Sunward Castle"],
  ["Honeybrook Barge", "boat", "Honeybrook Bridge"], ["Emberline Night Train", "train", "Emberline Station"],
  ["Caldera Kart 'Cinder'", "kart", "Ashfall Forge-Town"], ["Ashwing Glider", "glider", "Cinder Crown"],
  ["Steppe Skyrail 'Kite'", "train", "Skyrail Steppe Station"], ["Nomad Kart 'Long Shadow'", "kart", "Nomad's Rest Caravanserai"],
  ["Kite Balloon 'Festival'", "balloon", "Kite Festival Grounds"], ["Lagoon Ferry 'Lantern'", "ferry", "Lagoon Lantern Port"],
  ["Turtleback Sloop", "boat", "Turtleback Isle"], ["Manta Glider", "glider", "Manta Ray Bridge"],
  ["Duskhaven Night Ferry", "ferry", "Lanternreed Port"], ["Moonmoth Balloon", "balloon", "The Moonmoth Observatory"],
  ["Marsh Kart 'Willowisp'", "kart", "Duskhaven"], ["Frostpeak Sled-Kart", "kart", "Wolfpine Watch"],
  ["Aurora Balloon 'Rime'", "balloon", "Aurora Spire"], ["Sleetmere Ice Ferry", "ferry", "Sleetmere Port"],
  ["Prism Balloon 'Kaleido'", "balloon", "Amethyst Hamlet"], ["Mirrorlake Skiff", "boat", "Mirrorlake Pier"],
  ["Geode Kart 'Echo'", "kart", "Rainbow Quarry"], ["Mistwood Riverboat 'Fogbell'", "boat", "Fogbell Tower"],
  ["Elderbough Glider", "glider", "Elderbough Hollow"], ["Sporemarket Kart 'Cap'", "kart", "Sporemarket"],
];
export const RIDE_SPEED = { boat: 340, ferry: 300, kart: 430, balloon: 380, train: 560, glider: 500 };
export const RIDES = RIDE_TABLE.map(([name, kind, dock], i) => {
  const at = landmarkByName(dock);
  const rnd = seededRandom(5000 + i * 37);
  let x = at.x, y = at.y + 120;
  for (let tries = 0; tries < 28; tries++) {
    x = at.x + (rnd() - 0.5) * 420; y = at.y + 70 + rnd() * 220;
    const wet = inWater(x, y);
    if ((kind === "boat" || kind === "ferry") === wet || kind === "balloon" || kind === "glider") break;
  }
  return { id: `ride-${i}`, name, kind, dock, x: Math.round(x), y: Math.round(y), speed: RIDE_SPEED[kind] };
});
// The two cover rides sit exactly where the first screenshot frames them.
Object.assign(RIDES[0], { x: 700, y: 3180 });   // S.S. Dawnskipper at the Port Lumen dock
Object.assign(RIDES[1], { x: 660, y: 2900 });   // Zephyr balloon drifting over the bay

// 126 folk with names, jobs and homes — talk with E for a line and a quest hook.
const FOLK_FIRST = ["Mira", "Tobin", "Sella", "Amos", "Ines", "Rurik", "Paloma", "Fen", "Odette", "Caspar", "Lina", "Yusuf", "Greta", "Hollis"];
const FOLK_ROLE = ["lighthouse keeper", "sailmaker", "cartographer", "kitewright", "ferry captain", "shard-tuner", "mote collector", "windmill miller", "night fisher", "atlas scribe", "balloon rigger", "orchard keeper", "bell founder", "route warden"];
export const FOLK = [];
BIOMES.forEach((biome, b) => {
  const rnd = seededRandom(9000 + b * 53);
  for (let i = 0; i < 14; i++) {
    const home = LANDMARKS[b * 10 + (i % 10)];
    let fx = home.x, fy = home.y + 90;
    for (let tries = 0; tries < 20; tries++) {
      fx = home.x + (rnd() - 0.5) * 420; fy = home.y + 40 + rnd() * 220;
      if (!inWater(fx, fy)) break;
    }
    FOLK.push({ id: `folk-${b}-${i}`, name: FOLK_FIRST[(i + b) % 14], role: FOLK_ROLE[(i * 3 + b) % 14],
      home: home.name, biome: biome.id, hue: Math.floor(rnd() * 360),
      x: Math.round(fx), y: Math.round(fy),
      line: ["The sun used to rise over " + home.name + ". Bring it back, Dawnwarden.",
        "Follow the gold route — it never lies, even at night.",
        "Shard-light makes the motes sing. Collect them at dawn.",
        "Every biome hides one shard. Nine shards, one morning."][i % 4] });
  }
});

// 63 quests: seven per biome, chained shard-to-shard along the gold route.
const QUEST_VERBS = ["Carry the dawn-letter to", "Escort the kitewright to", "Relight the beacon at",
  "Chart the safe route to", "Deliver shard-glass to", "Ring the morning bell at", "Guide the ferry home to"];
export const QUESTS = [];
BIOMES.forEach((biome, b) => {
  for (let i = 0; i < 7; i++) {
    const target = LANDMARKS[b * 10 + ((i * 3 + 1) % 10)];
    const giver = FOLK[b * 14 + i * 2];
    QUESTS.push({ id: `quest-${b}-${i}`, title: `${QUEST_VERBS[i]} ${target.name}`,
      giver: `${giver.name}, ${giver.role}`, target: target.name, biome: biome.id,
      reward: 40 + i * 15 + b * 5, main: i === 0 });
  }
});

// 567 dawn-motes: the collectible the broken sun scattered over every biome.
export const MOTES = [];
BIOMES.forEach((biome, b) => {
  const rnd = seededRandom(20000 + b * 91);
  for (let i = 0; i < 63; i++) MOTES.push({ id: `mote-${b}-${i}`, biome: biome.id,
    x: Math.round(biome.col * BIOME_W + 80 + rnd() * (BIOME_W - 160)),
    y: Math.round(biome.row * BIOME_H + 80 + rnd() * (BIOME_H - 160)), taken: false });
});

// 189 achievements: 21 callings x 9 dawn-tiers, checked off as you play.
const CALLINGS = ["Shardbearer", "Route Warden", "Mote Collector", "Ferry Friend", "Balloonist",
  "Kart Racer", "Glider", "Sailor", "Cartographer", "Bell Ringer", "Kitewright", "Night Fisher",
  "Orchard Keeper", "Lighthouse Keeper", "Atlas Scribe", "Biome Walker", "Quest Runner",
  "Folk Friend", "Landmark Finder", "Dawn Chaser", "Sun Mender"];
const TIERS = ["First Light", "Ember", "Glow", "Radiance", "Daybreak", "Morning", "Noonbright", "Sunward", "Eternal Dawn"];
export const ACHIEVEMENTS = CALLINGS.flatMap((calling) =>
  TIERS.map((tier, t) => ({ id: `${calling}-${t}`, name: `${calling}: ${tier}`, tier: t + 1, done: false })));

// The counts the title, HUD and atlas print — all derived, all checkable.
export const COUNTS = {
  biomes: BIOMES.length, landmarks: LANDMARKS.length, shards: SHARDS.length,
  quests: QUESTS.length, rides: RIDES.length, folk: FOLK.length,
  motes: MOTES.length, achievements: ACHIEVEMENTS.length,
};
