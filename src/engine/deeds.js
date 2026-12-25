import { WAYFARERS } from "./wayfarers.js";
import { OATHS, TOWNS } from "./content.js";
import { garlands } from "./neighbors.js";

// Things worth trying once. Each is judged from a finished vigil alone.
const built = (r, type) =>
  r.commands.filter((c) => c.type === "build" && (!type || c.building === type))
    .length;
const proper = (r) => r.phase === "won" && r.town !== "first";
export const DEEDS = {
  saved: {
    name: "First smoke",
    detail: "Save any town.",
    embers: 3,
    test: (r) => r.phase === "won",
  },
  unbroken: {
    name: "Not one ember",
    detail: "Save a town after the first without any Hearth damage.",
    embers: 4,
    test: (r) => proper(r) && r.stats.damage === 0,
  },
  roofs: {
    name: "Every roof",
    detail: "Save a town after the first without losing a building.",
    embers: 4,
    test: (r) => proper(r) && r.stats.lost === 0,
  },
  steady: {
    name: "Steady nerves",
    detail: "Interrupt five heavy strikes in one vigil.",
    embers: 3,
    test: (r) => r.stats.interrupts >= 5,
  },
  crown: {
    name: "Antlers on the wall",
    detail: "Banish the Antlered king.",
    embers: 3,
    test: (r) => r.felled?.king > 0,
  },
  mother: {
    name: "Hush now",
    detail: "Banish the Pale mother.",
    embers: 5,
    test: (r) => r.felled?.mother > 0,
  },
  queen: {
    name: "Dry land",
    detail: "Banish the Drowned queen.",
    embers: 4,
    test: (r) => r.felled?.queen > 0,
  },
  slag: {
    name: "Cold iron",
    detail: "Banish the Slag colossus.",
    embers: 4,
    test: (r) => r.felled?.slag > 0,
  },
  elder: {
    name: "Whose watch it is",
    detail: "Relieve the First keeper.",
    embers: 8,
    test: (r) => r.felled?.elder > 0,
  },
  callers: {
    name: "The door is open",
    detail: "Answer three callers in one vigil.",
    embers: 3,
    test: (r) => r.commands.filter((c) => c.type === "visitor").length >= 3,
  },
  bargains: {
    name: "Paid in full",
    detail:
      "Strike two bargains in one endless watch, and hold fifteen nights.",
    embers: 6,
    test: (r) => r.bargains?.length >= 2 && r.completed >= 15,
  },
  bells: {
    name: "Carillon",
    detail: "Save a town with three bell towers standing.",
    embers: 4,
    test: (r) =>
      r.phase === "won" &&
      r.slots.filter((s) => s.building?.type === "bell").length >= 3,
  },
  neighbors: {
    name: "Good neighbours",
    detail: "Save a town with five garlands strung between its buildings.",
    embers: 5,
    test: (r) => r.phase === "won" && garlands(r).length >= 5,
  },
  bees: {
    name: "Tell it to the bees",
    detail: "Have the bees of one skep see off fifteen enemies in a vigil.",
    embers: 5,
    test: (r) =>
      r.slots.some(
        (s) => s.building?.type === "skep" && s.building.kills >= 15,
      ),
  },
  door: {
    name: "The door is open",
    detail: "See three travellers safely to the fire in one vigil.",
    embers: 6,
    test: (r) => r.guests?.length >= 3,
  },
  twelve: {
    name: "Twelve at the fire",
    detail: "Sign the last empty line in the guest book.",
    embers: 20,
    test: (r, state) =>
      WAYFARERS.every(
        ({ name }) => state?.guestbook?.[name] || r.guests?.includes(name),
      ),
  },
  impatient: {
    name: "Come on, then",
    detail: "Save a town after calling the next group early six times.",
    embers: 5,
    test: (r) =>
      proper(r) && r.commands.filter((c) => c.type === "beckon").length >= 6,
  },
  village: {
    name: "No empty plots",
    detail: "Save a town after the first with a building on every plot.",
    embers: 6,
    test: (r) => proper(r) && r.slots.every((s) => s.building),
  },
  dark: {
    name: "By lamplight",
    detail: "Keep the no-flares oath in a town after the first.",
    embers: 6,
    test: (r) => proper(r) && r.challenge === "no-bursts",
  },
  oaths: {
    name: "A keeper’s word",
    detail: "Keep all four oaths in one town after the first.",
    embers: 10,
    test: (r, state) =>
      proper(r) &&
      Object.keys(OATHS).every(
        (id) => id === r.challenge || state?.mastery?.[r.town]?.includes(id),
      ),
  },
  towerless: {
    name: "Nothing tall",
    detail: "Save a town after the first without building a watchtower.",
    embers: 8,
    test: (r) => proper(r) && built(r, "tower") === 0,
  },
  wallless: {
    name: "Open gates",
    detail: "Save a town after the first without building a wall.",
    embers: 8,
    test: (r) => proper(r) && built(r, "wall") === 0,
  },
  few: {
    name: "A small village",
    detail: "Save a town after the first with seven buildings or fewer raised.",
    embers: 8,
    test: (r) => proper(r) && built(r) <= 7,
  },
  resting: {
    name: "The Warden slept in",
    detail: "Save a town after the first without giving the Warden an order.",
    embers: 8,
    test: (r) => proper(r) && r.stats.orders === 0,
  },
  long: {
    name: "The long watch",
    detail: "Hold twelve nights of an Endless watch.",
    embers: 8,
    test: (r) => r.endless && r.completed >= 12,
  },
  ashes: {
    name: "Warm ashes",
    detail: "Save a town after the first on “Cold ashes” or darker.",
    embers: 10,
    test: (r) => proper(r) && r.tier >= 2,
  },
  halfway: {
    name: "Worn boots",
    detail: "Hold three towns in a row on the long road.",
    embers: 8,
    road: true,
    test: (r) => r.phase === "won" && r.road.leg === 2,
  },
  road: {
    name: "The long road",
    detail: "Hold all five towns of the long road.",
    embers: 25,
    road: true,
    test: (r) => r.phase === "won" && r.road.leg === 4,
  },
  midwinter: {
    name: "Midwinter's keeper",
    detail: "Walk the whole long road in midwinter.",
    embers: 40,
    road: true,
    test: (r) => r.phase === "won" && r.road.leg === 4 && r.road.season === 3,
  },
  dawn: {
    name: "A second dawn",
    detail: "Save the Last Beacon on “No second dawn”.",
    embers: 20,
    test: (r) => r.phase === "won" && r.town === "hollow" && r.tier === 3,
  },
};
export function newDeeds(state, r) {
  if (
    !r ||
    r.scenario ||
    r.again ||
    r.challenge === "gentle" ||
    !TOWNS[r.town] ||
    ["day", "night"].includes(r.phase)
  )
    return [];
  return Object.keys(DEEDS).filter(
    (id) =>
      // Three nights are not a town's whole story, so only its own deeds count.
      Boolean(r.road) === Boolean(DEEDS[id].road) &&
      !state.deeds?.includes(id) &&
      DEEDS[id].test(r, state),
  );
}
