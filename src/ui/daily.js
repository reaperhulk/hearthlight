import { randomSequence, TIERS, TOWNS } from "../engine/content.js";
import { tierLimit } from "../engine/campaign.js";

export function dailySeed(now = new Date()) {
  return now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
}
// Chosen from the date and what this player has already saved, so it is always
// playable. The seed alone decides the roads, waves and callers.
export function dailyVigil(state, now = new Date()) {
  const seed = dailySeed(now);
  const rng = randomSequence(seed * 31 + 7);
  rng();
  const saved = Object.keys(TOWNS).filter((id) => state.wins[id]);
  const pool = saved.length > 1 ? saved.filter((id) => id !== "first") : saved;
  const town = pool[Math.floor(rng() * pool.length)];
  const tier = Math.floor(
    rng() * Math.min(TIERS.length, tierLimit(state, town) + 1),
  );
  return { seed, town, tier };
}
