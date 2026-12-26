// quests.js — the systems that reward choosing a route: the 63-quest chain
// along the gold route, shard installation rewinding the sun, mote collecting,
// and the 189-achievement checklist ticking off as the atlas wakes.

import { QUESTS, SHARDS, ACHIEVEMENTS, landmarkByName } from "./world-data.js";

// Fresh run state: dawn starts at 0% with the sun broken in nine pieces.
export function newRunState() {
  return {
    shardsHome: 0, motes: 0, gold: 120, questIndex: 0, questsDone: 0,
    folkMet: new Set(), landmarksSeen: new Set(), ridesUsed: new Set(),
    biomesSeen: new Set(), toast: null, popup: null,
  };
}

// Dawn progress is literally shards home over nine — the HUD bar and the
// shadow swing and the sky tint all read this one number.
export const dawnOf = (state) => state.shardsHome / SHARDS.length;

export function activeQuest(state) { return QUESTS[state.questIndex % QUESTS.length]; }
export function questTarget(state) { return landmarkByName(activeQuest(state).target); }
export function questDistance(state, player) {
  const to = questTarget(state);
  return Math.round(Math.hypot(to.x - player.x, to.y - player.y) / 4); // atlas metres
}

// F near a shard cradle: the shard flies home, dawn jumps, shadows swing,
// and the next main quest points at the next shard along the route.
export function installShard(state, shard) {
  if (shard.installed) return null;
  shard.installed = true;
  state.shardsHome += 1;
  state.gold += 150;
  const pct = Math.round(dawnOf(state) * 100);
  state.popup = {
    title: `☀ SUN-SHARD ${shard.roman} INSTALLED`,
    body: `The broken sun rewinds — dawn is now ${pct}%. Shadows swing across ${shard.home}.`,
    sub: `${state.shardsHome} of 9 shards home · +150 gold`,
  };
  tickAchievement(state, "Shardbearer", state.shardsHome);
  tickAchievement(state, "Sun Mender", state.shardsHome);
  return state.popup;
}

// Walking into the quest target completes it and chains the next one.
export function completeQuestIfArrived(state, player) {
  const to = questTarget(state);
  if (Math.hypot(to.x - player.x, to.y - player.y) > 130) return null;
  const quest = activeQuest(state);
  state.questsDone += 1;
  state.gold += quest.reward;
  state.questIndex += 1;
  state.popup = {
    title: "★ QUEST COMPLETE",
    body: quest.title,
    sub: `+${quest.reward} gold · next: ${activeQuest(state).title}`,
  };
  tickAchievement(state, "Quest Runner", Math.min(9, state.questsDone));
  tickAchievement(state, "Route Warden", Math.min(9, state.questsDone));
  return state.popup;
}

export function collectMote(state, mote) {
  if (mote.taken) return;
  mote.taken = true;
  state.motes += 1;
  state.gold += 2;
  tickAchievement(state, "Mote Collector", Math.min(9, Math.floor(state.motes / 12)));
}

export function meetFolk(state, folk) {
  const first = !state.folkMet.has(folk.id);
  state.folkMet.add(folk.id);
  tickAchievement(state, "Folk Friend", Math.min(9, state.folkMet.size));
  return first;
}

export function useRide(state, ride) {
  state.ridesUsed.add(ride.id);
  const calling = { boat: "Sailor", ferry: "Ferry Friend", kart: "Kart Racer",
    balloon: "Balloonist", train: "Route Warden", glider: "Glider" }[ride.kind];
  tickAchievement(state, calling, Math.min(9, state.ridesUsed.size));
}

// Achievements unlock by calling + tier; the toast names the exact one earned.
export function tickAchievement(state, calling, tier) {
  const hit = ACHIEVEMENTS.find((a) => a.id === `${calling}-${tier - 1}` && !a.done);
  if (hit) {
    hit.done = true;
    state.toast = { text: `🏆 Achievement: ${hit.name}`, until: performance.now() + 3400 };
  }
}
export const achievementsDone = () => ACHIEVEMENTS.filter((a) => a.done).length;
