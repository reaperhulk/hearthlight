// Buildings that get on with whoever is next to them on the same road. The
// first of each pair is the one that gains.
export const NEIGHBORS = {
  clover: {
    pair: ["farm", "skep"],
    name: "Clover",
    detail: "The farm pays 5 more Glow each dawn.",
  },
  called: {
    pair: ["tower", "bell"],
    name: "Called shots",
    detail: "The tower shoots 12% faster.",
  },
  backs: {
    pair: ["lodge", "wall"],
    name: "Backs to the wall",
    detail: "Watchfolk take a third less damage.",
  },
  stroke: {
    pair: ["lodge", "bell"],
    name: "Up at the first stroke",
    detail: "Beaten watchfolk are back 4 seconds sooner.",
  },
  window: {
    pair: ["lodge", "lantern"],
    name: "A lamp in the window",
    detail: "Watchfolk strike for 1 more.",
  },
};
export const CLOVER = 5;
const SINCE = 15;
/** Every pairing a building has in this plot, or would have if it stood there. */
export function neighborsOf(r, slot, type = slot?.building?.type) {
  if (!type || !(r.skies >= SINCE)) return [];
  return r.slots
    .filter(
      (s) =>
        s.building &&
        s.lane === slot.lane &&
        Math.abs(s.index - slot.index) === 1,
    )
    .flatMap((s) =>
      Object.keys(NEIGHBORS)
        .filter((id) => {
          const { pair } = NEIGHBORS[id];
          return (
            pair.includes(type) &&
            pair.includes(s.building.type) &&
            type !== s.building.type
          );
        })
        .map((id) => ({ id, slot: s })),
    );
}
/** One for each pair of plots with a garland between them. */
export function garlands(r) {
  return r.slots.flatMap((slot) =>
    [...new Set(neighborsOf(r, slot).map((n) => n.slot))]
      .filter((other) => other.index > slot.index)
      .map((other) => [slot, other]),
  );
}
/** Whether this building gains by a pairing. Two such neighbours count once. */
export function gains(r, slot, id) {
  return (
    slot.building?.type === NEIGHBORS[id].pair[0] &&
    neighborsOf(r, slot).some((n) => n.id === id)
  );
}
/** What gets on with a type of building, for choosing where it goes. */
export function friendsOf(r, type) {
  if (!(r.skies >= SINCE)) return [];
  return Object.entries(NEIGHBORS)
    .filter(([, { pair }]) => pair.includes(type))
    .map(([id, def]) => ({
      ...def,
      id,
      friend: def.pair.find((x) => x !== type),
    }));
}
