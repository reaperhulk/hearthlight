import {
  BLESSINGS,
  ENEMIES,
  KITS,
  TOWNS,
  drawOrder,
  nightOf,
} from "./content.js";

// The long road: five towns in a row, three nights in each, always the last
// three nights of that town's story. The Hearth, the blessings and the
// Warden's rank are carried from one to the next; the buildings are not.
export const LEGS = 5;
export const LEG_NIGHTS = 3;
// Each leg begins where another village's third or fourth night would, so it
// brings the Glow those nights would have earned.
const PURSE = [28, 30, 32, 34, 36];
const MIGHT = [1.15, 1.6, 2.1, 2.7, 3.4];
export const REST = 12;
// Each walk to the far end opens a later season to walk it in. Every season
// keeps the hardships of the ones before it.
export const SEASONS = [
  {
    name: "Late summer",
    detail: "The road as most people walk it.",
    might: 1,
    bonus: 1,
  },
  {
    name: "Leaf fall",
    detail:
      "Enemies are an eighth stronger, and there is no rest between towns.",
    might: 1.12,
    bonus: 1.4,
  },
  {
    name: "First snow",
    detail:
      "Enemies are a fifth stronger. No rest, and 4 less Glow in every town.",
    might: 1.2,
    bonus: 1.8,
    glow: -4,
  },
  {
    name: "Midwinter",
    detail:
      "Enemies are over a quarter stronger. No rest, 4 less Glow, and the Hearth sets out at 70.",
    might: 1.28,
    bonus: 2.4,
    glow: -4,
    heart: 70,
  },
];
export const seasonOf = (road) => SEASONS[road?.season || 0];
/** The hardest season this keeper may set out in. */
export const latestSeason = (state) =>
  Math.min(state.roadSeasons, SEASONS.length - 1);
export const restOf = (road) => (road?.season ? 0 : REST);
export const BOONS = {
  inn: { name: "An inn, still open", detail: "The Hearth recovers 30." },
  toll: {
    name: "A toll house, unlocked",
    detail: "Begin with 20 more Glow.",
  },
  shrine: {
    name: "A wayside shrine",
    detail: "Choose a blessing before the first night.",
  },
  masons: {
    name: "Masons on the road ahead",
    detail: "A Timber wall already stands on every road.",
  },
};
const whole = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
const named = (table, id) => typeof id === "string" && Object.hasOwn(table, id);

export const nightsOf = (r) => (r.road ? LEG_NIGHTS : TOWNS[r.town].nights);
/** Which night of the town's own story tonight is told as. */
export const storyNight = (r) =>
  r.road ? TOWNS[r.town].nights - LEG_NIGHTS + r.night : r.night;
/** The last night of a leg is always the town's own; others may be strangers. */
export const wanders = (r) => Boolean(r.road) && r.night < LEG_NIGHTS;
// How hard three nights here are, next to three nights anywhere else.
const WEIGHT = {
  meadow: 1.2,
  marsh: 1.27,
  ridge: 1.12,
  frost: 1.13,
  hollow: 0.74,
  shore: 1.2,
};
/** Replaces the town's own might: the leg sets the pace. */
export const roadMight = (r) =>
  r.road
    ? (MIGHT[r.road.leg] * WEIGHT[r.town] * seasonOf(r.road).might) /
      TOWNS[r.town].might
    : 1;
export const legGlow = (road) =>
  PURSE[road.leg] +
  (road.boon === "toll" ? 20 : 0) +
  (seasonOf(road).glow || 0);
export const isLastLeg = (r) => Boolean(r.road) && r.road.leg === LEGS - 1;

export function roadOpen(state) {
  return Boolean(state.wins.ridge);
}
export function legSeed(road, town) {
  const place = Object.keys(TOWNS).indexOf(town) + 1;
  return (road.seed + Math.imul(road.leg * 16 + place, 0x9e3779b1)) >>> 0;
}
/** The two ways out of the last town. Both are settled by the seed. */
export function forks(state) {
  const { road } = state;
  if (!road) return [];
  const saved = Object.keys(TOWNS).filter(
    (id) => id !== "first" && state.wins[id],
  );
  const walked = road.walked.map((stop) => stop.town);
  const fresh = drawOrder(
    saved.filter((id) => !walked.includes(id)),
    road.seed + road.leg * 7919,
  );
  // With few towns saved the road doubles back, but never on the spot.
  const again = drawOrder(
    saved.filter((id) => walked.includes(id) && id !== walked.at(-1)),
    road.seed + road.leg * 6151,
  );
  const towns = [...fresh, ...again].slice(0, 2);
  const boons = drawOrder(
    Object.keys(BOONS).filter((id) => id !== "inn" || road.heart < 90),
    road.seed + road.leg * 104729 + 3,
  );
  return towns.map((town, i) => ({ town, boon: boons[i] }));
}

/** Who walks in on the last night there. */
export function crownsOf(town) {
  const { groups } = nightOf(town, TOWNS[town].nights, 9, 0);
  return [...new Set(groups.map((g) => g[2]))].filter((id) => ENEMIES[id].boss);
}

const carried = (x) =>
  x &&
  whole(x.leg, 0, LEGS - 1) &&
  whole(x.season ?? 0, 0, SEASONS.length - 1) &&
  Number.isFinite(x.heart) &&
  x.heart > 0 &&
  x.heart <= 100 &&
  Array.isArray(x.blessings) &&
  new Set(x.blessings).size === x.blessings.length &&
  x.blessings.every((id) => named(BLESSINGS, id)) &&
  whole(x.kills, 0, 1e6);
export function validLeg(leg) {
  return Boolean(carried(leg)) && named(BOONS, leg.boon);
}
export function validRoad(road) {
  return Boolean(
    carried(road) &&
    whole(road.seed, 0, 4294967295) &&
    named(KITS, road.kit) &&
    whole(road.embers, 0, 1e6) &&
    Array.isArray(road.walked) &&
    road.walked.length === road.leg &&
    road.walked.every(
      (stop) => named(TOWNS, stop?.town) && Number.isFinite(stop.heart),
    ),
  );
}
