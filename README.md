# ☀ DAWNWARDEN — Rewind the Broken Sun: Sail, Ride & Fly 9 Shards Home Across a Living Atlas

[![make.fun](https://img.shields.io/badge/make.fun-best%20open%20world-gold)](https://make.fun/c/best-open-world-game-20261224-0000)

The sun broke into **9 shards**, one cradled over a hero landmark in each of **9 biomes**.
You are the Dawnwarden. Cross the living atlas on foot — or by **30 rides** (sailboats, ferries,
karts, balloons, skyrail trains, gliders) — follow the **gold route** through **63 quests**,
meet **126 folk**, gather **567 dawn-motes**, and press **F** at each shard cradle to install it:
the sun rewinds, dawn % rises, shadows swing across the world, and a beam of light chains
every shard already home. Install all nine and morning returns.

## The atlas, counted from its own data tables

- 🌍 **9 biomes** — Frostpeak Tundra, Ember Highlands, Prism Fields, Mistwood, Verdant Vale,
  Golden Steppe, Azure Coast, Coral Shallows, Twilight Marsh
- 🏰 **90 named landmarks** — Lumen Lighthouse, Sunward Castle, Prism Cathedral, Dawnmere
  (Capital of Morning), Turtleback Isle, Duskhaven and 84 more, each with its own silhouette
- ☀ **9 sun-shards** — house-sized crystals of morning, beaming into the sky
- ★ **63 quests** chained along the gold route, with givers, rewards and distances
- ⛵ **30 rides** — sail, ride and fly; boats belong on water, balloons ignore it
- 🧑 **126 folk** with names, jobs, homes and lines about the returning dawn
- ✨ **567 dawn-motes** scattered over every biome · 🏆 **189 achievements** (21 callings × 9 dawn-tiers)
- 🗺 **Full atlas map (M)** drawn from the same data as the world — every landmark dot,
  shard diamond, road and the gold route match the ground you walk

## How to play

| Key | Action |
|---|---|
| WASD / arrows | walk (Shift = sprint) |
| E | board a ride / talk to folk |
| F | install a sun-shard and rewind the sun |
| M | full atlas map |
| Q | quest log |
| Click | set a gold waypoint |

Open `game/index.html` in a desktop browser — plain canvas, no library, no network.
Screenshots are real renders staged with `?shot=1..4`.

## Source layout (one clear job per file)

- `game/src/world-data.js` — the whole atlas as data; every count derives from these tables
- `game/src/terrain-render.js` — biome ground, bays, flora, roads, the gold route, sun shadows
- `game/src/landmarks.js` — landmark silhouettes, towns, ports and the floating sun-shards
- `game/src/vehicles.js` — the 30 rides and how each is drawn and boarded
- `game/src/actors.js` — the Dawnwarden, the 126 folk, the dawn-motes
- `game/src/quests.js` — quest chain, shard installation, achievements
- `game/src/hud-map.js` — shard HUD, quest tracker, minimap, full atlas, popups
- `game/src/input.js` — keyboard/mouse
- `game/src/main.js` — game loop, camera, depth sorting, screenshot staging
- `main.ts` — hand-in program with an expedition-manifest self-check

---

Built for the make.fun best-open-world-game bounty. Join via my referral:
https://make.fun/r/3p4skphc
