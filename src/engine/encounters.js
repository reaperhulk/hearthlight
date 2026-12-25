// Authored pressures, independent of purchase order. Each row is a forecastable
// spawn group: [time, road, enemy, count, spacing]. Seeds vary spacing modestly.
const encounter = (name, lesson, groups, finale = false) => ({
  name,
  lesson,
  groups,
  finale,
});
export const ENCOUNTERS = {
  first: [
    encounter(
      "The first watch",
      "A wall buys time. Give the Warden his first road to guard.",
      [[2, 0, "shade", 3, 2.5]],
    ),
    encounter(
      "Two roads, one keeper",
      "Let a tower cover River road while your Warden holds North.",
      [
        [2, 0, "shade", 2, 4],
        [6, 1, "shade", 4, 2.6],
      ],
    ),
    encounter(
      "A dawn worth keeping",
      "A giant leads the final approach. Interrupt its strike with a flare.",
      [
        [2, 0, "shade", 2, 3],
        [5, 1, "shade", 3, 2.5],
        [9, 2, "brute", 1, 1],
        [12, 2, "shade", 3, 2.5],
      ],
      true,
    ),
  ],
  meadow: [
    encounter(
      "Lanterns at the bridge",
      "North is first. Watch River next, then the orchard.",
      [
        [2, 0, "shade", 3, 2.6],
        [9, 1, "shade", 3, 2.6],
        [18, 2, "shade", 2, 3],
      ],
    ),
    encounter(
      "The mill or the gate",
      "Skitters raid farms. Trust the north wall while you defend your next harvest.",
      [
        [2, 0, "shade", 4, 1.5],
        [7, 1, "runner", 3, 2],
        [20, 2, "shade", 3, 2.5],
      ],
    ),
    encounter(
      "The hollow knock",
      "A giant pins North while raiders approach the orchard. A flare buys time.",
      [
        [2, 0, "brute", 1, 1],
        [6, 0, "shade", 3, 2],
        [5, 2, "runner", 4, 2],
        [24, 1, "shade", 4, 2],
      ],
    ),
    encounter(
      "A veil over the river",
      "The veil shields a group. Sunlance pierces it; a flare interrupts it.",
      [
        [2, 1, "mist", 1, 1],
        [3, 1, "shade", 5, 1.7],
        [15, 0, "runner", 4, 2],
        [28, 2, "brute", 1, 1],
        [31, 2, "shade", 3, 2],
      ],
    ),
    encounter(
      "The long way home",
      "Two heavy approaches surround a fast raid. Prepare a fallback near the Hearth.",
      [
        [2, 0, "brute", 2, 5],
        [6, 0, "shade", 3, 2],
        [10, 1, "runner", 5, 2],
        [24, 2, "mist", 1, 1],
        [25, 2, "shade", 5, 1.5],
      ],
    ),
    encounter(
      "The antlered king",
      "Two assaults. The king quickens below half health; save a flare for its heavy strike.",
      [
        [2, 0, "king", 1, 1],
        [4, 0, "shade", 4, 2],
        [12, 1, "runner", 4, 2],
        [32, 2, "mist", 1, 1],
        [33, 2, "shade", 6, 1.6],
        [40, 1, "brute", 2, 4],
      ],
      true,
    ),
  ],
  marsh: [
    encounter(
      "A raised crossing",
      "The winding North path buys time. River has the shorter approach.",
      [
        [2, 0, "shade", 4, 2.5],
        [7, 1, "runner", 2, 3],
        [15, 2, "shade", 3, 2.5],
      ],
    ),
    encounter(
      "Reeds beside the mill",
      "Moths fly over walls, toward any lantern. Keep a tower or the Warden beneath them.",
      [
        [2, 1, "runner", 3, 2],
        [6, 2, "shade", 4, 2.5],
        [16, 1, "moth", 3, 2.5],
        [24, 0, "shade", 3, 3],
      ],
    ),
    encounter(
      "Weight on the causeway",
      "Hold the giant on the raised road and protect the southern harvest.",
      [
        [2, 0, "brute", 2, 6],
        [9, 2, "runner", 4, 2],
        [21, 1, "shade", 5, 2],
      ],
    ),
    encounter(
      "Lights beneath the water",
      "Veil bearers enter on separate banks. Choose which group needs a flare.",
      [
        [2, 1, "mist", 1, 1],
        [3, 1, "shade", 4, 2],
        [15, 2, "mist", 1, 1],
        [16, 2, "runner", 4, 2],
        [27, 0, "moth", 3, 2],
        [30, 0, "brute", 1, 1],
        [31, 0, "shade", 2, 2],
      ],
    ),
    encounter(
      "The returning tide",
      "The long detour bunches a protected group. Scattershot needs help against its veil.",
      [
        [2, 0, "mist", 2, 6],
        [3, 0, "shade", 5, 2],
        [12, 1, "runner", 5, 1.8],
        [26, 2, "brute", 2, 4],
        [31, 2, "shade", 3, 2],
      ],
    ),
    encounter(
      "The drowned crown",
      "Two assaults. The queen slips under your walls when she is hurt. Save a flare or a bell to bring her up.",
      [
        [2, 0, "queen", 1, 1],
        [4, 0, "mist", 1, 1],
        [6, 0, "shade", 4, 2],
        [14, 1, "runner", 4, 2],
        [32, 2, "mist", 1, 1],
        [33, 2, "runner", 4, 2],
        [38, 1, "moth", 4, 1.8],
        [44, 1, "brute", 2, 5],
      ],
      true,
    ),
  ],
  ridge: [
    encounter(
      "Four distant gates",
      "The gates are far apart. Build two lines and give the Warden a third.",
      [
        [2, 0, "shade", 3, 2.5],
        [7, 1, "shade", 3, 2.5],
        [15, 2, "shade", 2, 3],
        [23, 3, "shade", 2, 3],
      ],
    ),
    encounter(
      "Footsteps in the ash",
      "Fast raiders use East and West while the North gate holds shades.",
      [
        [2, 0, "shade", 4, 2],
        [7, 1, "runner", 3, 2.5],
        [17, 3, "runner", 3, 2.5],
        [26, 2, "shade", 3, 2.5],
      ],
    ),
    encounter(
      "The stonebreakers",
      "A Husk breaks into three. Meet the pieces with a wall, a bell or the Warden.",
      [
        [2, 0, "brute", 2, 6],
        [8, 2, "brood", 2, 5],
        [14, 1, "shade", 4, 2],
        [26, 3, "runner", 4, 2],
      ],
    ),
    encounter(
      "Smoke on the ridge",
      "A protected western group draws attention away from the eastern mill.",
      [
        [2, 3, "mist", 1, 1],
        [3, 3, "shade", 5, 2],
        [10, 1, "runner", 4, 2],
        [23, 0, "brute", 2, 5],
        [32, 2, "shade", 4, 2],
      ],
    ),
    encounter(
      "A ring of footsteps",
      "A herald’s drum hurries everything near it. Silence it before the charge arrives.",
      [
        [2, 0, "brute", 2, 6],
        [7, 1, "herald", 1, 1],
        [8, 1, "shade", 4, 2],
        [18, 2, "brood", 2, 5],
        [27, 3, "runner", 4, 2],
      ],
    ),
    encounter(
      "The cinder crown",
      "Two assaults. Crack the colossus with flares, bells and the Warden before you trust arrows to finish it.",
      [
        [2, 0, "slag", 1, 1],
        [4, 0, "brute", 1, 1],
        [10, 1, "runner", 4, 2],
        [18, 2, "shade", 4, 2],
        [32, 3, "mist", 1, 1],
        [33, 3, "shade", 5, 1.8],
        [40, 2, "herald", 1, 1],
        [41, 2, "brute", 2, 5],
        [47, 1, "runner", 3, 2],
      ],
      true,
    ),
  ],
  frost: [
    encounter(
      "First snow",
      "The cold slows the Warden away from firelight. A lantern is also a warm road.",
      [
        [2, 0, "shade", 4, 2.4],
        [9, 1, "shade", 3, 2.4],
        [18, 2, "runner", 3, 2.4],
      ],
    ),
    encounter(
      "Wings against the window",
      "Moths ignore the wall on Lake road. The first lantern there will draw them.",
      [
        [2, 1, "moth", 4, 2.2],
        [8, 0, "shade", 4, 2],
        [20, 2, "brood", 2, 5],
      ],
    ),
    encounter(
      "A drum under the ice",
      "The herald brings the Mill road charge early. Pine road can wait.",
      [
        [2, 0, "herald", 1, 1],
        [3, 0, "shade", 5, 1.7],
        [14, 2, "runner", 4, 2],
        [24, 1, "brute", 2, 6],
      ],
    ),
    encounter(
      "The hungry thaw",
      "Husks on two roads. Break them where something can catch the pieces.",
      [
        [2, 2, "brood", 3, 4],
        [10, 0, "brood", 2, 5],
        [18, 1, "moth", 4, 2],
        [28, 1, "shade", 4, 2],
      ],
    ),
    encounter(
      "White veil",
      "A veil and a drum march together on Lake road. Spend a flare on both at once.",
      [
        [2, 1, "mist", 1, 1],
        [3, 1, "herald", 1, 1],
        [4, 1, "shade", 5, 1.7],
        [16, 0, "runner", 5, 1.8],
        [29, 2, "brute", 2, 5],
      ],
    ),
    encounter(
      "Before the longest night",
      "Every road is walked. Let a strong gate hold alone.",
      [
        [2, 0, "brute", 2, 5],
        [8, 2, "moth", 5, 1.8],
        [16, 1, "brood", 3, 4],
        [28, 0, "mist", 1, 1],
        [29, 0, "shade", 5, 1.7],
      ],
    ),
    encounter(
      "The pale mother",
      "Two assaults. She calls moths until she is banished; a flare or a bell delays her.",
      [
        [2, 1, "mother", 1, 1],
        [5, 1, "shade", 3, 2],
        [14, 0, "runner", 4, 2],
        [22, 2, "brood", 2, 5],
        [34, 0, "herald", 1, 1],
        [35, 0, "shade", 6, 1.5],
        [44, 2, "brute", 2, 5],
      ],
      true,
    ),
  ],
  hollow: [
    encounter(
      "The door is open",
      "Four roads, all awake. Decide which one your Warden will not see tonight.",
      [
        [2, 0, "shade", 4, 2.2],
        [8, 1, "shade", 3, 2.2],
        [15, 2, "runner", 3, 2.2],
        [23, 3, "shade", 3, 2.2],
      ],
    ),
    encounter(
      "Things with wings",
      "Moths cross Bone road and the Old bridge. Walls alone will not stop them.",
      [
        [2, 1, "moth", 4, 2],
        [8, 0, "brood", 2, 5],
        [18, 3, "moth", 4, 2],
        [27, 2, "shade", 4, 2],
      ],
    ),
    encounter(
      "The grave march",
      "A drum on the Crown stair, giants at the Ash gate.",
      [
        [2, 0, "herald", 1, 1],
        [3, 0, "shade", 6, 1.6],
        [12, 2, "brute", 2, 5],
        [24, 3, "runner", 4, 2],
        [30, 1, "brood", 2, 5],
      ],
    ),
    encounter(
      "The first crown",
      "The Antlered king returns early. His second assault is smaller than it sounds.",
      [
        [2, 2, "king", 1, 1],
        [6, 2, "shade", 3, 2],
        [14, 0, "moth", 4, 2],
        [32, 1, "runner", 5, 2],
        [38, 3, "shade", 4, 2],
      ],
      true,
    ),
    encounter(
      "What the dark remembers",
      "Veils on opposite roads. One flare cannot answer both.",
      [
        [2, 1, "mist", 1, 1],
        [3, 1, "brood", 3, 3.5],
        [15, 3, "mist", 1, 1],
        [16, 3, "shade", 6, 1.6],
        [30, 0, "brute", 3, 4],
      ],
    ),
    encounter(
      "The second crown",
      "The Pale mother walks the Old bridge. Keep a lantern away from her road.",
      [
        [2, 3, "mother", 1, 1],
        [7, 3, "shade", 3, 2],
        [14, 1, "brute", 2, 5],
        [32, 0, "herald", 1, 1],
        [33, 0, "runner", 6, 1.5],
        [42, 2, "brood", 2, 5],
      ],
      true,
    ),
    encounter(
      "No stars",
      "A long night on every road. Save something for the last ten seconds.",
      [
        [2, 0, "brood", 3, 4],
        [6, 2, "herald", 1, 1],
        [7, 2, "shade", 6, 1.5],
        [18, 1, "moth", 6, 1.6],
        [28, 3, "brute", 3, 4],
        [40, 0, "runner", 5, 1.6],
      ],
    ),
    encounter(
      "Every light at once",
      "Both crowns. The king takes the Crown stair; the mother follows by the Ash gate.",
      [
        [2, 0, "king", 1, 1],
        [6, 0, "shade", 4, 2],
        [12, 1, "runner", 4, 2],
        [20, 3, "brood", 2, 5],
        [34, 2, "mother", 1, 1],
        [38, 2, "shade", 4, 2],
        [44, 1, "herald", 1, 1],
        [45, 1, "shade", 5, 1.6],
        [54, 3, "brute", 2, 4],
      ],
      true,
    ),
  ],
  shore: [
    encounter(
      "Wet footprints",
      "They walk up the Slipway out of the sea. The beam turns every seven seconds; let it work for you.",
      [
        [2, 1, "shade", 5, 2.2],
        [12, 0, "shade", 3, 2.2],
        [20, 3, "runner", 3, 2.2],
      ],
    ),
    encounter(
      "What the gulls saw",
      "Wings over the dunes, and Husks on the Cliff path.",
      [
        [2, 2, "moth", 4, 2],
        [9, 0, "brood", 2, 5],
        [20, 1, "shade", 5, 1.8],
      ],
    ),
    encounter(
      "A drum under the pier",
      "Two drums, two roads. One bell or one flare each.",
      [
        [2, 1, "herald", 1, 1],
        [3, 1, "shade", 5, 1.7],
        [16, 3, "herald", 1, 1],
        [17, 3, "runner", 5, 1.7],
        [31, 2, "brute", 2, 5],
      ],
    ),
    encounter(
      "She followed you here",
      "Two assaults. The Drowned queen takes the Slipway; the second wave comes over the dunes.",
      [
        [2, 1, "queen", 1, 1],
        [6, 1, "shade", 3, 2],
        [15, 0, "moth", 4, 2],
        [33, 2, "brood", 3, 4],
        [36, 3, "shade", 5, 1.7],
      ],
      true,
    ),
    encounter(
      "Fog off the water",
      "Veils on both sides of the village. Lamplight and piercing towers see through them.",
      [
        [2, 3, "mist", 1, 1],
        [3, 3, "shade", 6, 1.6],
        [16, 1, "mist", 1, 1],
        [17, 1, "brood", 3, 3.5],
        [31, 0, "brute", 3, 4],
      ],
    ),
    encounter(
      "The road he walked",
      "Every road is walked at once. Somebody out there is holding a lamp.",
      [
        [2, 0, "runner", 5, 1.7],
        [8, 2, "herald", 1, 1],
        [9, 2, "shade", 6, 1.5],
        [20, 3, "moth", 5, 1.6],
        [30, 1, "brute", 3, 4],
        [42, 0, "brood", 3, 3.5],
      ],
    ),
    encounter(
      "The first keeper",
      "Two assaults. He comes by the Keeper’s way and mends whoever walks beside him. Flares and bells lower his lamp.",
      [
        [2, 3, "elder", 1, 1],
        [6, 3, "shade", 4, 2],
        [15, 1, "brood", 2, 5],
        [22, 0, "runner", 4, 2],
        [36, 2, "herald", 1, 1],
        [37, 2, "shade", 6, 1.5],
        [47, 1, "brute", 2, 5],
        [52, 0, "moth", 5, 1.6],
      ],
      true,
    ),
  ],
};
// The crowns two towns wore before they had their own, for vigils already begun.
const BORROWED = {
  marsh: [
    "The king takes the causeway while raiders strike both banks.",
    "queen",
  ],
  ridge: [
    "The king threatens North; the final reinforcements enter at the other gates.",
    "slag",
  ],
};
const borrowed = Object.fromEntries(
  Object.entries(BORROWED).map(([town, [text, crown]]) => [
    town,
    ENCOUNTERS[town].map((night) =>
      night.finale
        ? {
            ...night,
            lesson: `Two assaults. ${text}`,
            groups: night.groups.map((g) =>
              g[2] === crown ? [g[0], g[1], "king", g[3], g[4]] : g,
            ),
          }
        : night,
    ),
  ]),
);
// Nights retold from the eleventh dating on, once something put out the lamps.
const RETOLD = {
  hollow: {
    5: encounter(
      "What the dark remembers",
      "Veils on opposite roads, and on the Crown stair something that puts out lanterns.",
      [
        [2, 1, "mist", 1, 1],
        [3, 1, "brood", 3, 3.5],
        [15, 3, "mist", 1, 1],
        [16, 3, "shade", 6, 1.6],
        [30, 0, "snuffer", 1, 1],
        [32, 0, "brute", 2, 5],
      ],
    ),
    7: encounter(
      "No stars",
      "Snuffers on two roads. Do not lean your whole defense on lantern light.",
      [
        [2, 0, "brood", 3, 4],
        [6, 2, "herald", 1, 1],
        [7, 2, "shade", 6, 1.5],
        [17, 1, "snuffer", 1, 1],
        [18, 1, "moth", 5, 1.6],
        [27, 3, "snuffer", 1, 1],
        [28, 3, "brute", 3, 4],
        [40, 0, "runner", 5, 1.6],
      ],
    ),
  },
};
export function encounterFor(town, night, edition = 4) {
  const told =
    edition >= 11 &&
    RETOLD[town]?.[((night - 1) % ENCOUNTERS[town].length) + 1];
  if (told) return told;
  const list =
    (edition < 4 && borrowed[town]) || ENCOUNTERS[town] || ENCOUNTERS.first;
  return list[(night - 1) % list.length];
}
