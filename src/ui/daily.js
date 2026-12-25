import {
  KEEPSAKES,
  KITS,
  randomSequence,
  TIERS,
  TOWNS,
} from "../engine/content.js";
import { tierLimit } from "../engine/campaign.js";

export function dailySeed(now = new Date()) {
  return now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
}
// Chosen from the date and what this player has already saved, so it is always
// playable. The seed alone decides the roads, waves and callers, and the kit and
// keepsake lent for the day, whether or not they have been bought.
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
  const kits = Object.keys(KITS),
    keepsakes = Object.keys(KEEPSAKES).filter((id) => KEEPSAKES[id].cost);
  const kit = kits[Math.floor(rng() * kits.length)];
  const keepsake = keepsakes[Math.floor(rng() * keepsakes.length)];
  return { seed, town, tier, loan: { kit, keepsakes: [keepsake] } };
}
/** The last seven days, oldest first, read back from the chronicle. */
export function weekOfVigils(state, now = new Date()) {
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - 6 + i,
    );
    const tries = state.history.filter((h) => h.seed === dailySeed(day));
    return {
      day,
      nights: Math.max(0, ...tries.map((h) => h.nights)),
      tried: tries.length > 0,
      saved: tries.some((h) => h.outcome === "won"),
    };
  });
}
