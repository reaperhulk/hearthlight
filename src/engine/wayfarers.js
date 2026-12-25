// Somebody is still out on most nights, walking for the light. Who, when and by
// which road is settled by the seed, so the plan can say so before dusk.
export const WAYFARERS = [
  {
    name: "Ilse",
    who: "a tinker with a bad knee",
    stayed:
      "Mended every kettle in the village, then asked for a chair by the fire.",
  },
  {
    name: "Bram",
    who: "a drover without a herd",
    stayed:
      "Counts the sheep each night. There is always one more than there was.",
  },
  {
    name: "Old Wen",
    who: "a midwife, late as usual",
    stayed: "Two births that winter, and both of them on time.",
  },
  {
    name: "Tamsin",
    who: "a fiddler with one string left",
    stayed: "Found three more strings in the mill. Nobody has slept since.",
  },
  {
    name: "Corvin",
    who: "a clockmaker carrying nothing that ticks",
    stayed:
      "Set the beacon clock going. It is right twice a day, which is a start.",
  },
  {
    name: "Marta",
    who: "a salt trader and her empty sacks",
    stayed: "Traded the sacks for flour and the flour for friends.",
  },
  {
    name: "Pell",
    who: "a boy with somebody else’s goose",
    stayed:
      "The goose was never claimed. It keeps the gate, and it is good at it.",
  },
  {
    name: "Oda",
    who: "a mapmaker who will not admit to being lost",
    stayed: "Drew the village at the middle of the map, and stopped drawing.",
  },
  {
    name: "Joss",
    who: "a ferryman who never learned to swim",
    stayed: "Learned to swim in the mill race. Badly, and in company.",
  },
  {
    name: "Hanne",
    who: "a weaver with a coat for everyone",
    stayed: "Nobody has been cold here since, and everybody matches.",
  },
  {
    name: "Rufus",
    who: "a bell founder, half deaf",
    stayed: "Cast the new bell by feel. Swears that it sounds fine.",
  },
  {
    name: "Sister Ann",
    who: "a lamplighter from a town with no lamps",
    stayed: "Has lamps to light now. Does them all twice.",
  },
];
export const WAYFARER = {
  since: 19,
  glow: 8,
  pace: 0.03,
  hurry: 0.045, // beside the Warden
  wary: 0.09, // stops short of an enemy ahead
  reach: 0.055, // an enemy this close is frightening
  escort: 0.13,
  unseen: 0.04,
  nerve: 1.5, // seconds of that before leaving the road
};
function lot(seed, night, salt) {
  let h = (seed ^ Math.imul(night + salt * 131, 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Who is on the road tonight, when they set out and by which road, or null. */
export function wayfarerOf(r, last = false) {
  if (
    !(r.skies >= WAYFARER.since) ||
    r.scenario ||
    r.town === "first" ||
    r.night < 2 ||
    last ||
    lot(r.seed, r.night, 1) > 0.7
  )
    return null;
  // They come in the middle of things, on a road that has company.
  const wave = [...r.wave].sort((a, b) => a.at - b.at);
  const beside =
    wave[Math.floor(wave.length * (0.15 + lot(r.seed, r.night, 2) * 0.4))];
  if (!beside) return null;
  const n = WAYFARERS.length;
  return {
    ...WAYFARERS[(Math.floor(lot(r.seed, 0, 3) * n) + r.night * 5) % n],
    lane: beside.lane,
    at: Math.round(beside.at + 3),
  };
}
