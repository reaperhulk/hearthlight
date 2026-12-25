import {
  routePoint as legacyRoute,
  createMap as legacyMap,
} from "./legacy-v2/content.js";
import { encounterFor } from "./encounters.js";
export { encounterFor } from "./encounters.js";
// Shared rules and scenario data. UI descriptions are derived from these values.
export const BUILDINGS = {
  farm: {
    name: "Farm",
    cost: 14,
    hp: 22,
    income: 12,
    color: "#a8c779",
    icon: "✿",
    description: "Grow your next dawn’s building budget.",
    branches: {
      harvest: {
        name: "Golden harvest",
        cost: 20,
        detail: "+14 Glow every dawn.",
      },
      supplies: {
        name: "Village supplies",
        cost: 18,
        detail: "Repair every building on this road by 16 each dawn.",
      },
    },
  },
  wall: {
    name: "Timber wall",
    cost: 12,
    hp: 65,
    color: "#c6a07a",
    icon: "▥",
    description: "Stops enemies until they break through.",
    branches: {
      stone: {
        name: "Stone rampart",
        cost: 22,
        detail: "+70 maximum health. Rebuilt at full strength.",
      },
      thorns: {
        name: "Thorn barricade",
        cost: 18,
        detail: "Returns 4 damage and briefly stuns each attacker.",
      },
    },
  },
  tower: {
    name: "Watchtower",
    cost: 20,
    hp: 32,
    range: 0.235,
    damage: 5,
    interval: 1.6,
    color: "#e6ba70",
    icon: "♜",
    description: "Shoots enemies in range, including its attackers.",
    branches: {
      pierce: {
        name: "Sunlance",
        cost: 24,
        detail: "Shots deal 10 damage and ignore mist protection.",
      },
      volley: {
        name: "Scattershot",
        cost: 24,
        detail: "Hits up to 3 nearby enemies for 5 damage each.",
      },
    },
  },
  lantern: {
    name: "Lantern",
    cost: 16,
    hp: 25,
    range: 0.245,
    color: "#92d8c6",
    icon: "◇",
    description:
      "Slows nearby enemies by 30%. The Warden hits harder in its light.",
    branches: {
      reach: {
        name: "Far lantern",
        cost: 20,
        detail: "A wider field, slowing enemies by 50%.",
      },
      courage: {
        name: "Keeper’s flame",
        cost: 20,
        detail: "The Warden deals 6 extra damage in its light.",
      },
    },
  },
  bell: {
    name: "Bell tower",
    cost: 24,
    hp: 30,
    range: 0.2,
    interval: 7,
    color: "#d9b36a",
    icon: "♪",
    description:
      "Tolls every 7 seconds while enemies are near, stopping them for 1.2 seconds and breaking heavy windups. Each enemy then ignores bells for 5 seconds.",
    branches: {
      toll: {
        name: "Great bronze",
        cost: 22,
        detail: "Each toll also strikes every enemy in range for 5 damage.",
      },
      refuge: {
        name: "Refuge bell",
        cost: 20,
        detail: "Each toll also mends buildings in range for 6 health.",
      },
    },
  },
};

BUILDINGS.lodge = {
  name: "Watch lodge",
  cost: 24,
  hp: 28,
  range: 0.17,
  color: "#c98a5e",
  icon: "⚑",
  description:
    "Two watchfolk step onto the road and hold one enemy each, striking for 3. A beaten one goes home and is back in 10 seconds. They cannot reach moths.",
  branches: {
    spears: {
      name: "Boar spears",
      cost: 22,
      detail: "Watchfolk strike for 7.",
    },
    carpenters: {
      name: "Carpenters",
      cost: 20,
      detail:
        "With nobody to fight, each mends the most damaged building on this road by 2 a second.",
    },
  },
};

BUILDINGS.skep = {
  name: "Bee skep",
  cost: 18,
  hp: 20,
  range: 0.22,
  color: "#e0b04e",
  icon: "✺",
  since: 13,
  description:
    "Its bees pick the toughest enemy near the skep and stay with it wherever it goes, stinging for 2 a second.",
  branches: {
    queen: {
      name: "Old queen",
      cost: 24,
      detail: "Bees sting for 4 a second.",
    },
    honey: {
      name: "Heavy combs",
      cost: 18,
      detail:
        "Whoever they follow gets honey on their feet, and walks 35% slower.",
    },
  },
};

export const ENEMIES = {
  king: {
    name: "Antlered king",
    hp: 270,
    speed: 0.023,
    damage: 22,
    interval: 3.6,
    color: "#b5a3bf",
    description:
      "A crowned giant. Below half health it strikes faster. Flare the bright windup to interrupt it.",
  },
  shade: {
    name: "Shade",
    hp: 16,
    speed: 0.047,
    damage: 6,
    interval: 1.8,
    color: "#a79cc6",
    description: "Follows the road and attacks what stands in its way.",
  },
  brute: {
    name: "Hollow giant",
    hp: 64,
    speed: 0.029,
    damage: 18,
    interval: 3.2,
    color: "#c88798",
    description: "Slow and tough. A long windup precedes its heavy strike.",
  },
  runner: {
    name: "Skitter",
    hp: 11,
    speed: 0.079,
    damage: 4,
    interval: 1.25,
    color: "#dcc18c",
    description:
      "Fast raiders. Leave the road to attack one farm, then return toward the Hearth.",
  },
  mist: {
    name: "Veil bearer",
    hp: 30,
    speed: 0.038,
    damage: 5,
    interval: 2.1,
    color: "#8dbcbf",
    description:
      "Nearby enemies take 35% less tower damage. A Hearth flare interrupts its veil.",
  },
  moth: {
    name: "Dusk moth",
    hp: 13,
    speed: 0.056,
    damage: 5,
    interval: 1.5,
    color: "#b9a7d9",
    description:
      "Flies over walls. Drawn to the first lantern on its road; without one it goes straight for the Hearth.",
  },
  brood: {
    name: "Husk",
    hp: 30,
    speed: 0.036,
    damage: 8,
    interval: 2,
    color: "#b9a37a",
    description:
      "Splits into three quick husklings when it breaks. Scattershot, thorns and bells answer the pieces.",
  },
  husk: {
    name: "Huskling",
    hp: 6,
    speed: 0.062,
    damage: 3,
    interval: 1.3,
    color: "#d0bb8d",
    spawnOnly: true,
    description: "A quick fragment of a broken Husk.",
  },
  herald: {
    name: "Drum herald",
    hp: 34,
    speed: 0.034,
    damage: 5,
    interval: 2.2,
    color: "#c9785f",
    description:
      "Its drum drives nearby enemies 45% faster. Banish it first, or silence it with a flare or a bell.",
  },
  snuffer: {
    name: "Candle snuffer",
    hp: 32,
    speed: 0.037,
    damage: 6,
    interval: 2,
    color: "#7f86a8",
    since: 11,
    description:
      "Every lantern near it goes dark while it walks. Banish it, or stop it with a flare or a bell, and they light again.",
  },
  mother: {
    name: "Pale mother",
    hp: 340,
    speed: 0.02,
    damage: 16,
    interval: 3.4,
    color: "#d5dbe6",
    boss: true,
    description:
      "Every 9 seconds she calls two moths from her sleeves. A flare or a bell delays the call.",
  },
};
// Crowns that belong to one town each.
ENEMIES.queen = {
  name: "Drowned queen",
  hp: 205,
  speed: 0.024,
  damage: 18,
  interval: 3.4,
  color: "#6fb7a8",
  boss: true,
  description:
    "At three quarters, half and a quarter of her health she slips under for 5 seconds, where nothing can strike her and walls do not stop her. A flare or a bell brings her up.",
};
ENEMIES.slag = {
  name: "Slag colossus",
  hp: 215,
  speed: 0.022,
  damage: 24,
  interval: 3.8,
  color: "#d9825a",
  boss: true,
  shell: 12,
  description:
    "Its crust turns aside most of every blow until it is broken. Warden strikes crack it, bells and thorns crack it more, and a flare most of all. Broken, it walks faster.",
};
// Whoever kept the first fire, before he went out to look at the dark.
ENEMIES.elder = {
  name: "First keeper",
  hp: 330,
  speed: 0.021,
  damage: 18,
  interval: 3.3,
  color: "#8fa3a8",
  boss: true,
  description:
    "Every 9 seconds he lifts his lamp, and everyone on his road is mended by 14 health. A flare or a bell delays it.",
};
ENEMIES.king.boss = true;
export const counted = (n, type) =>
  `${n} ${ENEMIES[type].name}${n === 1 ? "" : "s"}`;
export const AURA = 0.14;
// How near a lantern the snuffer has to be.
export const SNUFF = 0.2;

// `might` scales enemy health to suit what a town lets you build.
export const TOWNS = {
  first: {
    name: "The First Fire",
    subtitle: "Learn to keep a little light alive.",
    might: 1,
    intro:
      "The old keeper left you a farm, a staff and a fire that has never gone out.",
    epilogue:
      "The first morning anyone slept through. They have started calling the hill road the way home.",
    nights: 3,
    income: 28,
    start: 62,
    reward: 8,
    theme: "meadow",
    requires: null,
  },
  meadow: {
    name: "Briar Hollow",
    subtitle: "Three roads. Six nights. One village to save.",
    might: 1.4,
    climb: 0.55,
    intro:
      "Three roads meet at the mill. Everyone who could leave has left. The rest are baking bread.",
    epilogue:
      "The mill turns again. Someone has painted antlers on its door, and nobody will say who.",
    nights: 6,
    income: 27,
    start: 62,
    reward: 18,
    theme: "meadow",
    requires: "first",
    twist:
      "The mill dog: every 18 seconds Bramble runs at whoever is nearest the Hearth and holds them for 3 seconds. She leaves giants and kings alone.",
  },
  marsh: {
    name: "The Sunken Crossing",
    subtitle: "Winding roads, swift feet, and lights in the mist.",
    might: 1.55,
    climb: 0.75,
    intro:
      "The causeway floods at dusk. Lights move out on the water, and not all of them are lanterns.",
    epilogue:
      "The water is only water. Children are fishing from the planks where the veil stood.",
    nights: 6,
    income: 29,
    start: 66,
    reward: 22,
    theme: "marsh",
    requires: "meadow",
    twist:
      "High tide: twice a night the water covers the outer roads for ten seconds. Enemies there wade at half pace, and whatever stands on plot 1 loses 8 health.",
  },
  ridge: {
    name: "Cinder Ridge",
    subtitle: "Hold four approaches against the hollow giants.",
    might: 1.25,
    climb: 0.65,
    intro:
      "Four gates, one well, and a hill that glows at night. The masons say the dark digs here.",
    epilogue:
      "The forges are lit. From the ridge you can count every beacon you have mended, and one far off that is still dark.",
    nights: 6,
    income: 32,
    start: 78,
    reward: 26,
    theme: "ridge",
    requires: "marsh",
    twist:
      "Cinder vents: two roads crack open just short of plot 2, and burst every 12 seconds. A wall there holds the dark over the fire.",
  },
  frost: {
    name: "Winterhold",
    subtitle: "Deep snow, long nights, and something pale on the lake road.",
    might: 1.42,
    climb: 0.7,
    intro:
      "Winter came to the lake early and did not leave. At night something walks on the ice, humming.",
    epilogue:
      "The ice breaks with a sound like applause. In the drifts they find a crown of candle ends, burned out.",
    nights: 7,
    income: 32,
    start: 78,
    reward: 32,
    theme: "frost",
    requires: "ridge",
    twist:
      "Bitter cold: the Warden walks 25% slower away from the Hearth and lantern light.",
  },
  hollow: {
    name: "The Last Beacon",
    subtitle: "Where the dark began. Every crown it wears is coming.",
    might: 1.15,
    climb: 0.85,
    intro:
      "This was the first beacon. The dark remembers it, and so do you, though you have never been here.",
    epilogue:
      "The first beacon burns, and down the long valley the others answer, one by one. The dark is still out there. It has somewhere else to be tonight.",
    nights: 8,
    income: 34,
    start: 84,
    reward: 45,
    theme: "hollow",
    requires: "frost",
    twist:
      "Thick dark: watchtowers see 15% less far unless a lantern’s light touches them.",
  },
  // Found after the story is over. The six beacons do not depend on it.
  shore: {
    name: "Farlight",
    subtitle: "A seventh light, past the last map. Nobody lit it.",
    might: 1.6,
    climb: 0.8,
    intro:
      "The old keeper’s staff was in the ash at the Last Beacon. His footprints were not. They go this way.",
    epilogue:
      "He puts the lamp down on the sea wall and asks whose watch it is. Yours, you tell him. He sits by the fire, and for the first time in years he sleeps until morning.",
    nights: 7,
    income: 34,
    start: 84,
    reward: 50,
    theme: "shore",
    requires: "hollow",
    coda: true,
    twist:
      "The lighthouse: its beam rests on each road in turn for 7 seconds. Enemies in the light walk at half pace, and every blow lands a quarter harder.",
  },
};
// The six towns the story is about.
export const STORY = Object.keys(TOWNS).filter((id) => !TOWNS[id].coda);
// Harder retellings of a saved town.
export const TIERS = [
  {
    name: "Village tale",
    detail:
      "The story as it was first told. Enemies start light and grow heavier to the last night, a little more so in later towns.",
    climb: 1,
    might: 1,
    crown: 1,
    late: 1,
    bonus: 1,
  },
  {
    name: "Long shadows",
    detail:
      "Enemies have 20% more health, crowned ones 15%. Strays the old story never mentioned join the middle nights, and the last two are 10% heavier still.",
    climb: 0.6,
    might: 1.2,
    crown: 1.15,
    late: 1.1,
    bonus: 1.5,
  },
  {
    name: "Cold ashes",
    detail:
      "Enemies have 45% more health, crowned ones 30%. Strays join the middle nights, and the last two are 20% heavier still. 12 less starting Glow and 5 less at each dawn.",
    climb: 0.22,
    might: 1.45,
    crown: 1.3,
    late: 1.2,
    bonus: 2,
  },
  {
    name: "No second dawn",
    detail:
      "Enemies have 75% more health, crowned ones 50%, and strike 25% harder; the last two nights are 20% heavier still. Strays, less Glow, and the Hearth begins at 60.",
    climb: 0,
    might: 1.75,
    crown: 1.5,
    late: 1.2,
    bonus: 3,
  },
];
// One small thing on the mantel, chosen between vigils.
// Promises made before a vigil in a town already saved. Keeping one pays a
// quarter more. `bans` names a building; `mark` is what the town remembers.
export const OATHS = {
  "no-bursts": {
    name: "No flares",
    detail: "The Hearth keeps its sparks to itself.",
    mark: "Without flares",
  },
  "no-towers": {
    name: "No towers",
    detail: "Nothing taller than a roof. Watchtowers cannot be built.",
    mark: "Without towers",
    bans: "tower",
  },
  "no-walls": {
    name: "No walls",
    detail: "Every road stays open. Walls cannot be built.",
    mark: "Without walls",
    bans: "wall",
  },
  "no-repairs": {
    name: "No repairs",
    detail: "No Glow may be spent on repairs, by day or by night.",
    mark: "Without repairs",
  },
};
export const OATH_BONUS = 1.25;
// Salts that colour the Hearth. For the look of it, and nothing else.
export const FIRES = {
  amber: { name: "Plain wood", cost: 0 },
  copper: { name: "Copper salts", cost: 20 },
  rose: { name: "Rose ash", cost: 30 },
  frost: { name: "Lake ice", cost: 40 },
  violet: { name: "Dusk violet", cost: 60 },
};
// Cloaks for the Warden, on the same terms.
export const CLOAKS = {
  wool: { name: "Village wool", cost: 0 },
  poppy: { name: "Poppy red", cost: 20 },
  fir: { name: "Fir and snow", cost: 30 },
  patch: { name: "Everyone’s scraps", cost: 45 },
  night: { name: "A piece of the night", cost: 60 },
  fox: { name: "The fox’s other coat", cost: 90 },
};
export const KEEPSAKES = {
  quilt: {
    name: "Grandmother’s quilt",
    cost: 10,
    detail: "The Hearth takes 2 less damage from every strike.",
  },
  pouch: {
    name: "Seed pouch",
    cost: 14,
    detail: "Begin each vigil with 10 extra Glow.",
  },
  whistle: {
    name: "Brass whistle",
    cost: 16,
    detail: "The Warden walks 20% faster.",
  },
  nails: {
    name: "Box of iron nails",
    cost: 20,
    detail: "Walls have 12 extra health.",
  },
  spyglass: {
    name: "Brass spyglass",
    cost: 24,
    detail: "Towers see 8% farther.",
  },
  wick: {
    name: "A second wick",
    cost: 32,
    detail: "One extra Hearth flare each night.",
  },
  antler: {
    name: "Carved antler",
    cost: 36,
    detail: "Crowned enemies take 20% more damage from every source.",
  },
  // Not for sale: it is brought home from the end of the long road.
  staff: {
    name: "Worn walking staff",
    cost: 0,
    road: true,
    detail: "The Warden strikes for 2 more damage.",
  },
};
export const SHELF_COST = 60;
// Callers at dawn. Each offers one choice, or can be sent on their way.
// A bargain is kept for as long as the watch lasts.
export const BARGAINS = ["quick", "thin", "purse", "crown", "company", "dim"];
export const VISITORS = {
  mason: {
    name: "A mason with a full cart",
    text: "“Your walls look tired. I have stone, and the road is long.”",
    options: {
      hire: {
        name: "Mend everything · 10 Glow",
        cost: 10,
        detail: "Every building returns to full health.",
      },
      trade: { name: "Sell her your spare timber", detail: "Gain 7 Glow." },
    },
  },
  travellers: {
    name: "Travellers at the gate",
    text: "“We were followed. If you take us in, they will come here.”",
    options: {
      shelter: {
        name: "Take them in",
        detail: "Gain 24 Glow. Three more shades walk tonight.",
      },
      supper: {
        name: "Share the fire and send them on",
        detail: "The Hearth recovers 12.",
      },
    },
  },
  chandler: {
    name: "The candle maker",
    text: "“I poured these from the last good wax in the valley.”",
    options: {
      wick: {
        name: "Take a flare candle",
        detail: "One extra Hearth flare tonight.",
      },
      sell: { name: "Take the wax to trade", detail: "Gain 9 Glow." },
    },
  },
  fletcher: {
    name: "A fletcher’s apprentice",
    text: "“Dry feathers, straight shafts. They fly better than they look.”",
    options: {
      arrows: {
        name: "Buy the arrows · 12 Glow",
        cost: 12,
        detail: "Towers shoot 30% faster tonight.",
      },
      lesson: { name: "Let her practise on the ridge", detail: "Gain 6 Glow." },
    },
  },
  crow: {
    name: "A crow with a coin",
    text: "It sets the coin on the sill, and looks at yours.",
    options: {
      wager: {
        name: "Match its coin · 10 Glow",
        cost: 10,
        detail: "If the Hearth is untouched tonight, gain 28 Glow at dawn.",
      },
      feed: {
        name: "Give it bread",
        detail: "It leaves the coin. Gain 5 Glow.",
      },
    },
  },
  drummer: {
    name: "An old campaign drummer",
    text: "“I know their marches. I can teach your Warden to break the step.”",
    options: {
      drill: {
        name: "Drill until dusk · 8 Glow",
        cost: 8,
        detail: "The Warden deals 4 extra damage tonight.",
      },
      story: {
        name: "Ask for a story instead",
        detail: "The Hearth recovers 8.",
      },
    },
  },
};
// Newer callers, met only in vigils begun since they took to the road.
Object.assign(VISITORS, {
  beekeeper: {
    since: 3,
    name: "A beekeeper, humming",
    text: "“They like it here. They would like it better with clover.”",
    options: {
      hives: {
        name: "Set her hives in your fields",
        detail: "Every farm standing at dawn pays 7 extra Glow.",
      },
      honey: {
        name: "Buy honey for the Hearth-side · 8 Glow",
        cost: 8,
        detail: "The Hearth recovers 25.",
      },
    },
  },
  lamplighter: {
    since: 3,
    name: "A lamplighter off the coast road",
    text: "“Good glass. Poor oil. I can fix one of those before dark.”",
    options: {
      oil: {
        name: "Fill the lanterns · 7 Glow",
        cost: 7,
        detail: "Lantern light reaches 25% farther tonight.",
      },
      ladder: { name: "Lend him a ladder and a bed", detail: "Gain 7 Glow." },
    },
  },
  twins: {
    since: 3,
    name: "Two old wardens, retired",
    text: "“We only came for the soup.” They have brought their staffs.",
    options: {
      stand: {
        name: "Ask them to stand one more night · 14 Glow",
        cost: 14,
        detail:
          "They hold the middle of tonight’s busiest road, striking for 5.",
      },
      soup: {
        name: "Give them soup",
        detail: "They leave a purse. Gain 8 Glow.",
      },
    },
  },
  child: {
    since: 3,
    name: "A child with a paper lantern",
    text: "“I walked here by myself. I was only a bit scared.”",
    options: {
      home: {
        name: "Have the Warden walk her home",
        detail:
          "Word spreads. Counts as five banished toward the Warden’s rank.",
      },
      candle: {
        name: "Let her light a candle here",
        detail: "The Hearth recovers 10.",
      },
    },
  },
  tinker: {
    since: 3,
    name: "A tinker who buys odd things",
    text: "“Bottled starlight, is it? I’ll take one off your hands.”",
    options: {
      flare: {
        name: "Sell one of tonight’s flares",
        detail: "Gain 16 Glow. One less Hearth flare tonight.",
      },
      polish: {
        name: "Have the bells and arrowheads polished · 9 Glow",
        cost: 9,
        detail: "Towers and bells deal 2 extra damage tonight.",
      },
    },
  },
});
// Orders of merit within one vigil, earned by the Warden's own hand.
Object.assign(VISITORS, {
  smith: {
    since: 12,
    name: "A smith with one good hammer",
    text: "“Show me the one that works hardest. I like to meet them.”",
    options: {
      temper: {
        name: "Give her the forge · 14 Glow",
        cost: 14,
        detail:
          "Your most storied specialized building gains a level of finer work.",
      },
      iron: { name: "Sell her the old iron", detail: "Gain 8 Glow." },
    },
  },
  mapmaker: {
    since: 12,
    name: "A mapmaker with cold hands",
    text: "“There is a longer way round. They only have to believe it.”",
    options: {
      detour: {
        name: "Move the signposts · 6 Glow",
        cost: 6,
        detail:
          "Everyone due on tonight’s busiest road arrives 8 seconds later.",
      },
      sign: {
        name: "Draw your village on her map",
        detail: "The Hearth recovers 10.",
      },
    },
  },
  // Only on an endless watch, and never drawn with the others.
  stranger: {
    since: 17,
    name: "A stranger at the gate",
    text: "“Everything has a price. I only write it down.” It holds until the watch ends.",
    options: {
      quick: {
        name: "Quick feet",
        detail:
          "The Warden strikes for 5 more. Everything out there walks 12% faster.",
      },
      thin: {
        name: "Stone into arrows",
        detail: "Tower shots deal 30% more damage. Walls have 25 less health.",
      },
      purse: {
        name: "The cold purse",
        detail:
          "Two extra Hearth flares every night. Every dawn pays 12 less Glow.",
      },
      crown: {
        name: "A price on crowns",
        detail:
          "Each crowned enemy banished pays 60 Glow. They have 30% more health.",
      },
      company: {
        name: "Bad company",
        detail:
          "Every dawn pays 22 more Glow. Four more shades walk every night.",
      },
      dim: {
        name: "Lamp oil for the Hearth",
        detail:
          "The Hearth recovers 16 every dawn. Lantern light reaches 15% less far.",
      },
      refuse: { name: "Send him on", detail: "Nothing is owed." },
    },
  },
  goat: {
    since: 12,
    name: "A goat, alone",
    text: "It has eaten the gate rope. It would like you to know it is not sorry.",
    options: {
      butt: {
        name: "Tie it by the walls",
        detail: "Tonight every wall gives 3 damage back for each bite.",
      },
      milk: { name: "Milk it", detail: "The Hearth recovers 12." },
    },
  },
  pedlar: {
    since: 12,
    name: "A pedlar with a sealed box",
    text: "“No, I don’t know either. That is why it is nine.”",
    options: {
      box: {
        name: "Buy the box · 9 Glow",
        cost: 9,
        detail:
          "One of these: a flare candle, 24 Glow, a salve that mends the Hearth by 25, or nails to mend every building.",
      },
      carry: { name: "Carry his pack up the hill", detail: "Gain 6 Glow." },
    },
  },
});
// What was in it, once it is open.
export const BOX = {
  candle: "A flare candle, for tonight.",
  purse: "A purse, and 24 Glow in it.",
  salve: "A salve. The Hearth recovers 25.",
  nails: "Good nails. Every building is mended.",
};

export const RANKS = [
  { name: "Warden", kills: 0 },
  { name: "Kindled Warden", kills: 8 },
  { name: "Steadfast Warden", kills: 22 },
  { name: "Radiant Warden", kills: 42 },
];
export function wardenRank(kills) {
  return RANKS.findLastIndex((rank) => kills >= rank.kills);
}

export const KITS = {
  keeper: {
    name: "Hearthkeeper",
    cost: 0,
    detail:
      "A balanced beginning. Three Hearth flares each night. Flexible emergency support.",
  },
  mason: {
    name: "Stone & timber",
    cost: 8,
    detail:
      "Walls have 25 extra health; repairs cost 2 less. Start with 8 less Glow and two flares.",
  },
  ranger: {
    name: "The wandering light",
    cost: 12,
    detail:
      "The Warden moves 40% faster and hits for 2 more damage. Towers cost 4 extra Glow; two flares.",
  },
  gardener: {
    name: "Seeds of tomorrow",
    cost: 12,
    detail:
      "Farms produce 5 extra Glow at dawn. Start with 6 less Glow and two flares.",
  },
  ringer: {
    after: "meadow",
    name: "Rope and lamp oil",
    cost: 16,
    detail:
      "Lanterns and Bell towers cost 6 less. Walls have 10 less health; two flares.",
  },
  captain: {
    after: "marsh",
    name: "Bread for the watch",
    cost: 18,
    detail:
      "Watch lodges cost 8 less, and watchfolk have 10 extra health. Two flares.",
  },
};

export const BLESSINGS = {
  kindle: {
    name: "Wildfire",
    detail: "Hearth flares also burn enemies for 12 damage over 3 seconds.",
  },
  chain: {
    name: "Kindred light",
    detail:
      "The Warden’s strike jumps to one nearby enemy while standing in lantern light.",
  },
  shelter: {
    name: "Sheltering hands",
    detail: "Every surviving building recovers 10 health at dawn.",
  },
  reserves: {
    name: "A spark in reserve",
    detail: "One extra Hearth flare each night.",
  },
  salvage: {
    name: "What remains",
    detail: "Broken buildings return half their original Glow cost.",
  },
  watch: {
    building: "tower",
    name: "The patient watch",
    detail: "Tower shot cooldowns are 20% shorter.",
  },
  steady: {
    name: "Steady hands",
    detail: "The Warden strikes 30% more often.",
  },
  mortar: {
    building: "wall",
    name: "Mortar and song",
    detail: "Walls recover 1.2 health every second of the night.",
  },
  sear: {
    name: "Searing light",
    detail: "Enemies standing in lantern light burn for 1.5 damage a second.",
    lantern: true,
  },
  reach: {
    name: "The long staff",
    detail: "The Warden reaches 35% farther.",
  },
  gleaning: {
    name: "Gleaning rights",
    detail: "Every dawn pays 9 extra Glow.",
    economy: true,
  },
  thrift: {
    name: "Nothing wasted",
    detail: "Repairs cost 5 less, and moving a building is free.",
    economy: true,
  },
  mend: {
    name: "Kindly flame",
    detail: "A Hearth flare also mends every building on its road by 18.",
    flare: true,
  },
  last: {
    name: "The last light",
    detail:
      "Once each vigil, when the Hearth falls below 40, every enemy is thrown back and stunned for 4 seconds.",
  },
  // From the tenth dating on. Most ask for something already standing.
  bright: {
    since: 10,
    needs: ["tower", "lantern"],
    building: "tower",
    name: "Lamplit arrows",
    detail: "Towers standing in lantern light deal 35% more damage.",
  },
  echo: {
    since: 10,
    needs: ["bell"],
    name: "A longer echo",
    detail:
      "Bells toll 2 seconds sooner, and hold enemies for 2 seconds instead of 1.2.",
  },
  muster: {
    since: 10,
    needs: ["lodge"],
    name: "Every hand",
    detail:
      "Watchfolk strike for 3 more, and a beaten one is back in 4 seconds.",
  },
  orchard: {
    since: 10,
    needs: ["farm"],
    economy: true,
    name: "An unbroken row",
    detail: "Every farm at full health at dawn pays 6 more Glow.",
  },
  pyre: {
    since: 10,
    name: "Built to burn",
    detail:
      "A building that falls takes its breakers with it: 25 damage to every enemy close by.",
  },
  fed: {
    since: 10,
    flare: true,
    name: "Light for light",
    detail: "Every eighth enemy the Warden banishes gives back a flare.",
  },
  nectar: {
    since: 14,
    needs: ["skep"],
    economy: true,
    name: "Night honey",
    detail: "Every enemy the bees see off pays 2 Glow.",
  },
};
// What the Warden can learn once his rank is high enough. Kept with the
// blessings, but never drawn among them.
const TEACHINGS = {
  arc: {
    name: "The wide arc",
    detail:
      "His strike also cuts everything close around its target, for 40% of the blow.",
  },
  stand: {
    name: "Stand fast",
    detail:
      "Enemies within his reach walk 25% slower. After 2 seconds in one spot he strikes 50% harder.",
  },
  lamp: {
    name: "A lamp of his own",
    detail:
      "He always strikes as if standing in lantern light, and the cold cannot slow him.",
  },
  stride: {
    since: 10,
    name: "The long stride",
    detail:
      "He walks 60% faster, and his first blow after a run lands twice as hard. Wisps he fetches mend the Hearth by 2.",
  },
};
for (const [id, def] of Object.entries(TEACHINGS))
  BLESSINGS[id] = { ...def, teaching: true };
BLESSINGS.chain.lantern = true;
BLESSINGS.kindle.flare = BLESSINGS.reserves.flare = true;
BLESSINGS.shelter.economy = BLESSINGS.salvage.economy = true;

const FOUR_ROADS = new Set(["ridge", "hollow", "shore"]);
const laneCache = new Map();
export function mapLanes(town = "first") {
  if (laneCache.has(town)) return laneCache.get(town);
  const angles = FOUR_ROADS.has(town)
    ? [-Math.PI / 2, 0, Math.PI / 2, Math.PI]
    : [-Math.PI / 2, Math.PI / 6, (Math.PI * 5) / 6];
  const names = {
    ridge: ["North gate", "East ridge", "South pass", "West road"],
    hollow: ["Crown stair", "Bone road", "Ash gate", "Old bridge"],
    frost: ["Mill road", "Lake road", "Pine road"],
    shore: ["Cliff path", "Slipway", "Dune road", "Keeper’s way"],
  }[town] || ["North road", "River road", "Orchard road"];
  const lanes = Object.freeze(
    angles.map((angle, id) => Object.freeze({ id, name: names[id], angle })),
  );
  laneCache.set(town, lanes);
  return lanes;
}

// Curated roads create chokes, overlapping inner coverage and exposed sites.
export const ROUTES = {
  meadow: [
    [
      [0.5, 0.025],
      [0.5, 0.24],
      [0.42, 0.34],
      [0.5, 0.43],
    ],
    [
      [0.97, 0.7],
      [0.79, 0.62],
      [0.65, 0.63],
      [0.57, 0.54],
    ],
    [
      [0.035, 0.74],
      [0.23, 0.67],
      [0.3, 0.5],
      [0.43, 0.52],
    ],
  ],
  marsh: [
    [
      [0.43, 0.025],
      [0.43, 0.18],
      [0.25, 0.25],
      [0.29, 0.38],
      [0.5, 0.43],
    ],
    [
      [0.97, 0.63],
      [0.81, 0.51],
      [0.7, 0.51],
      [0.57, 0.49],
    ],
    [
      [0.07, 0.88],
      [0.21, 0.71],
      [0.42, 0.74],
      [0.51, 0.61],
      [0.48, 0.57],
    ],
  ],
  ridge: [
    [
      [0.5, 0.025],
      [0.47, 0.2],
      [0.5, 0.43],
    ],
    [
      [0.975, 0.45],
      [0.81, 0.38],
      [0.66, 0.48],
      [0.57, 0.49],
    ],
    [
      [0.58, 0.975],
      [0.63, 0.76],
      [0.53, 0.65],
      [0.51, 0.57],
    ],
    [
      [0.025, 0.57],
      [0.2, 0.64],
      [0.32, 0.52],
      [0.43, 0.51],
    ],
  ],
  frost: [
    [
      [0.62, 0.025],
      [0.6, 0.17],
      [0.41, 0.23],
      [0.42, 0.36],
      [0.49, 0.43],
    ],
    [
      [0.975, 0.55],
      [0.84, 0.66],
      [0.72, 0.6],
      [0.66, 0.47],
      [0.57, 0.49],
    ],
    [
      [0.03, 0.62],
      [0.17, 0.56],
      [0.27, 0.69],
      [0.42, 0.68],
      [0.48, 0.57],
    ],
  ],
  hollow: [
    [
      [0.4, 0.025],
      [0.42, 0.16],
      [0.56, 0.23],
      [0.53, 0.35],
      [0.5, 0.43],
    ],
    [
      [0.975, 0.33],
      [0.83, 0.36],
      [0.76, 0.5],
      [0.65, 0.53],
      [0.57, 0.5],
    ],
    [
      [0.66, 0.975],
      [0.62, 0.82],
      [0.44, 0.75],
      [0.46, 0.64],
      [0.5, 0.57],
    ],
    [
      [0.025, 0.46],
      [0.16, 0.42],
      [0.25, 0.54],
      [0.36, 0.54],
      [0.43, 0.51],
    ],
  ],
  shore: [
    [
      [0.35, 0.025],
      [0.4, 0.11],
      [0.59, 0.19],
      [0.56, 0.36],
      [0.51, 0.43],
    ],
    [
      [0.975, 0.385],
      [0.82, 0.38],
      [0.74, 0.52],
      [0.67, 0.45],
      [0.57, 0.48],
    ],
    [
      [0.61, 0.975],
      [0.57, 0.83],
      [0.39, 0.79],
      [0.41, 0.64],
      [0.48, 0.57],
    ],
    [
      [0.025, 0.48],
      [0.15, 0.4],
      [0.27, 0.5],
      [0.35, 0.47],
      [0.43, 0.5],
    ],
  ],
};
const roads = new Map();
const customRoads = new WeakMap();
function routeData(town, lane, layout = null) {
  if (layout) {
    if (!customRoads.has(layout)) customRoads.set(layout, new Map());
    const cache = customRoads.get(layout);
    if (cache.has(lane)) return cache.get(lane);
    const points = layout.routes[lane];
    const segments = points
      .slice(1)
      .map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
    const result = {
      points,
      segments,
      length: segments.reduce((a, b) => a + b, 0),
    };
    cache.set(lane, result);
    return result;
  }
  const key = `${town}:${lane}`;
  if (roads.has(key)) return roads.get(key);
  const points = ROUTES[town]?.[lane];
  if (!points) return null;
  const segments = points
    .slice(1)
    .map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  const data = {
    points,
    segments,
    length: segments.reduce((a, b) => a + b, 0),
  };
  roads.set(key, data);
  return data;
}
export function routeLength(town, lane, layout = null) {
  return routeData(town, lane, layout)?.length || 0.405;
}
export function routePoint(lane, progress, town, rules = 5, layout = null) {
  if (rules < 4 || (!ROUTES[town] && !layout))
    return legacyRoute(lane, progress, town);
  const { points, segments, length } = routeData(town, lane.id, layout);
  let remaining = Math.max(0, Math.min(1, progress)) * length;
  for (let i = 0; i < segments.length; i++) {
    if (remaining <= segments[i] || i === segments.length - 1) {
      const f = Math.min(1, remaining / segments[i]);
      return {
        x: points[i][0] + (points[i + 1][0] - points[i][0]) * f,
        y: points[i][1] + (points[i + 1][1] - points[i][1]) * f,
      };
    }
    remaining -= segments[i];
  }
}
const sites = ["Gate", "Watch rise", "Mill garden", "Hearth overlook"];
export function createMap(town = "first", rules = 5, layout = null) {
  if (layout)
    return {
      lanes: mapLanes(town),
      slots: layout.slots.map((s) => ({ ...s, building: null })),
    };
  if (rules < 4 || town === "first") return legacyMap(town);
  const lanes = mapLanes(town);
  const offsets = FOUR_ROADS.has(town)
    ? [0, 0.065, -0.07, 0.065]
    : [0, 0.065, -0.075, 0.065];
  const slots = lanes.flatMap((lane) =>
    [0.3, 0.47, 0.64, 0.81].map((progress, index) => {
      if (
        index === 2 &&
        (lane.id === 1 ||
          (town !== "meadow" && lane.id === (FOUR_ROADS.has(town) ? 3 : 2)))
      )
        progress = 0.23;
      const p = routePoint(lane, progress, town),
        ahead = routePoint(lane, Math.min(0.99, progress + 0.015), town);
      const angle = Math.atan2(ahead.y - p.y, ahead.x - p.x) + Math.PI / 2;
      return {
        id: `${lane.id}-${index}`,
        lane: lane.id,
        index,
        progress,
        x: p.x + Math.cos(angle) * offsets[index],
        y: p.y + Math.sin(angle) * offsets[index],
        site: sites[index],
        building: null,
      };
    }),
  );
  return { lanes, slots };
}
// Once a building has its specialty, spare Glow can go into finer work.
export const CRAFT = {
  levels: 5,
  cost: (level) => 28 + 14 * level,
  farm: { glow: 6, detail: "+6 Glow every dawn." },
  wall: { hp: 35, detail: "+35 maximum health." },
  tower: {
    damage: 0.25,
    detail: "Shots deal 25% more damage.",
  },
  lantern: {
    strike: 1.5,
    detail: "The Warden hits for 1.5 more in its light.",
  },
  bell: { haste: 0.7, detail: "Tolls 0.7 seconds sooner." },
  lodge: { hp: 6, detail: "Watchfolk have 6 more health." },
  skep: { sting: 0.8, detail: "Bees sting for 0.8 more." },
};
// What the village calls a building that has proved itself.
export const RENOWN = {
  kills: 8,
  borne: 100,
  names: {
    tower: [
      "Old Marrow",
      "The Long Eye",
      "Widow’s Watch",
      "Tall Tam",
      "The Heron",
      "Grey Annet",
      "Slow and Sure",
      "The Needle",
    ],
    wall: [
      "The Stubborn Mile",
      "Gran’s Back",
      "Stone Betty",
      "The Long No",
      "Old Grudge",
      "Hob’s Shoulder",
      "The Patient One",
      "Not Today",
    ],
    bell: ["Loud Meg", "Hollow Tom", "The Scold", "Sweet Agnes"],
    lodge: ["The Late Shift", "Warm Boots", "The Open Door", "Two Cloaks"],
    skep: ["Aunt Honey", "The Humming House", "Old Drowsy", "Mind Your Head"],
  },
};
// Whom a watchtower shoots when several enemies are in range.
export const AIMS = {
  first: { name: "Leading", detail: "Whoever is closest to the Hearth." },
  strong: { name: "Strongest", detail: "Whoever has the most health left." },
  weak: { name: "Weakest", detail: "Whoever is nearest to breaking." },
};
// The first town teaches four buildings; vigils from older rules had only those.
// Towns that come before a building is known.
const LATER = {
  bell: ["first"],
  lodge: ["first", "meadow"],
  skep: ["first", "meadow", "marsh"],
};
// The building a town is the first to know, if there is one.
export function newcomer(town) {
  return Object.keys(LATER).find(
    (id) => LATER[id].at(-1) === TOWNS[town].requires,
  );
}
export function buildable(r) {
  return Object.keys(BUILDINGS).filter(
    (id) =>
      id !== OATHS[r.challenge]?.bans &&
      !(BUILDINGS[id].since > Number(r.skies || 0)) &&
      (r.rules >= 5 ? !(LATER[id] || []).includes(r.town) : !(id in LATER)),
  );
}
export function buildCost(type, kit, rules = 5) {
  return (
    BUILDINGS[type].cost +
    (rules >= 4 && type === "tower" && kit === "ranger" ? 4 : 0) -
    (kit === "ringer" && (type === "lantern" || type === "bell") ? 6 : 0) -
    (kit === "captain" && type === "lodge" ? 8 : 0)
  );
}
export function startingGlow(town, kit, tier = 0, keepsakes = []) {
  return (
    TOWNS[town].start -
    (tier >= 2 ? 12 : 0) +
    (keepsakes.includes("pouch") ? 10 : 0) -
    ({ mason: 8, gardener: 6 }[kit] || 0) -
    (town === "first" ? 14 : 0)
  );
}
export function flareCharges(kit, keepsakes = []) {
  return (kit === "keeper" ? 3 : 2) + (keepsakes.includes("wick") ? 1 : 0);
}

// Wave RNG is a pure function of seed, scenario and night, independent of commands.
export function randomSequence(seed) {
  let n = seed >>> 0;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

// A few of each night's enemies carry off a wisp of somebody's lamp. Which ones
// is settled with the wave, so nothing the player does can change it.
function giveWisps(wave, town, night, seed) {
  if (town === "first") return wave;
  const lot = (id) => {
    let h = (seed ^ Math.imul(night, 0x9e3779b1)) >>> 0;
    for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
    return (h ^ (h >>> 13)) >>> 0;
  };
  // Whoever comes last would only drop theirs as the dawn arrives.
  const last = Math.max(...wave.map((e) => e.at));
  const bearers = new Set(
    wave
      .filter((e) => !ENEMIES[e.type].boss && e.at < last - 8)
      .map((e) => e.id)
      .sort((a, b) => lot(a) - lot(b) || (a < b ? -1 : 1))
      .slice(0, Math.max(1, Math.min(4, Math.round(wave.length / 6)))),
  );
  return wave.map((e) => (bearers.has(e.id) ? { ...e, wisp: true } : e));
}
export function makeWave(
  town,
  night,
  seed,
  stirred = 0,
  edition = 5,
  wander = false,
) {
  const wave = drawWave(town, night, seed, stirred, edition, wander);
  return edition >= 5 ? giveWisps(wave, town, night, seed) : wave;
}
// Past its own story, an endless watch is visited by the nights of other towns,
// arriving by other roads. The seed settles who, and the plan shows it first.
// `wander` asks for the same on a leg of the long road, from their later nights.
export function nightOf(town, night, edition, seed, wander = false) {
  const own = encounterFor(town, night, edition);
  if (
    !wander &&
    (edition < 9 || town === "first" || night <= TOWNS[town].nights)
  )
    return own;
  const place = Object.keys(TOWNS).indexOf(town) * 433;
  const roll = randomSequence(
    (seed ^ Math.imul(night + place, 0x9e3779b1)) >>> 0,
  );
  roll();
  roll();
  const homes = ["meadow", "marsh", "ridge", "frost", "hollow"];
  const home = homes[Math.floor(roll() * homes.length)];
  const arc = Array.from({ length: TOWNS[home].nights }, (_, i) =>
    encounterFor(home, i + 1, edition),
  ).filter((e, i) => e.finale === own.finale && (!wander || i > 1));
  const guest = arc[Math.floor(roll() * arc.length)];
  const lanes = mapLanes(town);
  const turn = Math.floor(roll() * lanes.length);
  const groups = guest.groups.map(([at, lane, ...rest]) => [
    at,
    (lane + turn) % lanes.length,
    ...rest,
  ]);
  const roads = [...new Set(groups.map((g) => lanes[g[1]].name))];
  const from = TOWNS[home].name.replace(/^The /, "the ");
  const way = `They come by ${roads.join(", then ")}.`;
  return {
    ...guest,
    groups,
    name: home === town ? guest.name : `Strangers from ${from}`,
    lesson: home === town ? way : `${way} They were last seen in ${from}.`,
  };
}
function drawWave(town, night, seed, stirred, edition, wander) {
  const definition = nightOf(town, night, edition, seed, wander);
  if (stirred)
    return [
      ...drawWave(town, night, seed, 0, edition, wander),
      ...strays(town, night, seed, stirred, edition),
    ]
      .sort((a, b) => a.at - b.at)
      .slice(0, 120);
  const rng = randomSequence(
    seed + night * 7919 + Object.keys(TOWNS).indexOf(town) * 433,
  );
  const cycle = Math.floor((night - 1) / TOWNS[town].nights);
  let serial = 0;
  return definition.groups
    .flatMap(([at, lane, type, count, spacing]) =>
      Array.from(
        {
          length:
            count +
            (ENEMIES[type].boss ? Math.min(1, cycle >> 1) : Math.min(5, cycle)),
        },
        (_, j) => ({
          id: `${night}-${serial++}`,
          type,
          lane,
          at: Math.max(
            2,
            Math.round((at + j * spacing + (rng() - 0.5) * 0.35) * 20) / 20,
          ),
          assault: definition.finale && at >= 30 ? 2 : 1,
        }),
      ),
    )
    .sort((a, b) => a.at - b.at)
    .slice(0, 120);
}

// Harder retellings add strays the old story never mentioned, on the nights
// between the first and the finale. The seed picks who comes and by which road.
const STRAY = {
  shade: 1,
  runner: 1.1,
  moth: 1.3,
  brood: 2.8,
  mist: 2.8,
  herald: 3,
  snuffer: 2.8,
  brute: 3.6,
};
function strays(town, night, seed, tier, edition) {
  const definition = encounterFor(town, night);
  if (night < 2 || definition.finale || town === "first") return [];
  const lanes = mapLanes(town).length;
  // Neighbouring seeds stay close in the plain sequence, so scatter them first.
  const draw = (n) => {
    let h =
      (seed ^ Math.imul(night * 4 + tier, 0x9e3779b1) ^ (n * 0x5bd1)) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const known = new Set(
    Array.from({ length: Math.min(night, TOWNS[town].nights) }, (_, i) =>
      encounterFor(town, i + 1).groups.map((g) => g[2]),
    ).flat(),
  );
  // The snuffer belongs to no town, so from the third night it may be anywhere.
  if (edition >= ENEMIES.snuffer.since && night > 2) known.add("snuffer");
  const types = Object.keys(STRAY).filter((type) => known.has(type));
  const end = Math.max(...definition.groups.map((g) => g[0]));
  // Health already grows with the tier, so numbers grow with the night instead.
  const budget = [0, 2.6, 0.9, 0.2][tier] + (night - 1) * 0.65;
  const able = types.filter((type) => STRAY[type] <= budget * 1.25);
  if (!able.length) return [];
  const type = able[Math.floor(draw(1) * able.length)];
  const lane = Math.floor(draw(2) * lanes);
  const count = Math.max(1, Math.min(8, Math.round(budget / STRAY[type])));
  const start = 6 + draw(3) * end;
  const gap = STRAY[type] > 2 ? 4 : 1.8;
  return Array.from({ length: count }, (_, i) => ({
    id: `${night}-stray-${i}`,
    type,
    lane,
    at: Math.round((start + i * gap) * 20) / 20,
    assault: 1,
    stray: true,
  }));
}

// Custom layouts are bounded data used only by the local encounter workbench.
export function validLayout(layout, town) {
  if (layout == null) return true;
  const lanes = mapLanes(town);
  if (
    !Array.isArray(layout.routes) ||
    layout.routes.length !== lanes.length ||
    !Array.isArray(layout.slots) ||
    layout.slots.length !== lanes.length * 4
  )
    return false;
  if (
    layout.routes.some(
      (points) =>
        !Array.isArray(points) ||
        points.length < 2 ||
        points.length > 8 ||
        points.some(
          (p) =>
            !Array.isArray(p) ||
            p.length !== 2 ||
            p.some((n) => !Number.isFinite(n) || n < 0.01 || n > 0.99),
        ) ||
        points.some(
          (p, i) =>
            i > 0 &&
            Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) <
              0.001,
        ) ||
        Math.hypot(points.at(-1)[0] - 0.5, points.at(-1)[1] - 0.5) > 0.16,
    )
  )
    return false;
  if (
    layout.routes.some(
      (_, i) =>
        routeLength(town, i, layout) < 0.1 || routeLength(town, i, layout) > 3,
    )
  )
    return false;
  return layout.slots.every(
    (s, i) =>
      s &&
      s.id === `${Math.floor(i / 4)}-${i % 4}` &&
      s.lane === Math.floor(i / 4) &&
      s.index === i % 4 &&
      [s.x, s.y, s.progress].every(
        (n) => Number.isFinite(n) && n >= 0.03 && n <= 0.97,
      ),
  );
}
export function validGroups(groups, town) {
  return (
    Array.isArray(groups) &&
    groups.length > 0 &&
    groups.length <= 20 &&
    groups.every(
      (g) =>
        Array.isArray(g) &&
        g.length === 5 &&
        Number.isFinite(g[0]) &&
        g[0] >= 2 &&
        g[0] <= 300 &&
        Number.isInteger(g[1]) &&
        g[1] >= 0 &&
        g[1] < mapLanes(town).length &&
        Object.hasOwn(ENEMIES, g[2]) &&
        !ENEMIES[g[2]].spawnOnly &&
        Number.isInteger(g[3]) &&
        g[3] > 0 &&
        g[3] <= 32 &&
        Number.isFinite(g[4]) &&
        g[4] >= 0.2 &&
        g[4] <= 20,
    ) &&
    groups.reduce((n, g) => n + g[3], 0) <= 120
  );
}
export function waveFromGroups(groups, seed, night) {
  const rng = randomSequence(seed + night * 7919);
  let id = 0;
  return groups
    .flatMap(([at, lane, type, count, spacing]) =>
      Array.from({ length: count }, (_, i) => ({
        id: `${night}-${id++}`,
        type,
        lane,
        at: Math.max(
          2,
          Math.round((at + i * spacing + (rng() - 0.5) * 0.35) * 20) / 20,
        ),
        assault: at >= 30 ? 2 : 1,
      })),
    )
    .sort((a, b) => a.at - b.at);
}

// Some nights bring weather. Every sky gives something and takes something,
// or is a small kindness; the plan shows it before the player spends anything.
export const SKIES = {
  rain: {
    name: "Soft rain",
    icon: "☂",
    detail:
      "Mud slows every enemy on foot by 14%. Watchtowers see 10% less far.",
    pace: 0.86,
    sight: 0.9,
  },
  moon: {
    name: "Full moon",
    icon: "☾",
    detail:
      "Watchtowers see 14% farther. The dark hurries: enemies walk 8% faster.",
    pace: 1.08,
    sight: 1.14,
  },
  fog: {
    name: "Low fog",
    icon: "≈",
    detail:
      "Watchtowers see 14% less far. The Warden goes unseen, and strikes for 4 more.",
    sight: 0.86,
    strike: 4,
  },
  wind: {
    name: "North wind",
    icon: "≋",
    detail:
      "Arrows fly early: towers shoot 15% faster. Lantern light reaches 12% less far.",
    haste: 0.85,
    glow: 0.88,
  },
  calm: {
    name: "Dead calm",
    icon: "♪",
    detail:
      "Sound carries: bells reach 30% farther and toll sooner, and a Hearth flare stuns for 1 second longer.",
    daze: 1,
    peal: 1.3,
    tolls: 5.5,
  },
  stars: {
    name: "Falling stars",
    icon: "✦",
    detail: "A kind sky. One extra Hearth flare tonight.",
    flare: 1,
  },
};
// Pure function of town, night and seed, like the waves. No sky on the first
// night or on a finale, whose assaults are tuned for clear weather.
export function skyFor(town, night, seed, challenge = "standard") {
  if (town === "first" || night < 2 || encounterFor(town, night).finale)
    return null;
  const order = drawOrder(Object.keys(SKIES), seed + 7331);
  const roll = randomSequence(seed + night * 15731);
  roll();
  roll();
  if (roll() > 0.62) return null;
  const id = order[night % order.length];
  return SKIES[id].flare && challenge === "no-bursts" ? null : id;
}
// Deterministic draws, separate from the wave's own sequence.
export function drawOrder(list, seed) {
  const rng = randomSequence(seed),
    items = [...list];
  rng();
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
// Winter's rain is snow.
export function nameSky(town, sky) {
  return town === "frost" && sky === SKIES.rain
    ? {
        ...sky,
        name: "Heavy snow",
        icon: "❄",
        detail: sky.detail
          .replace("Mud", "Deep drifts")
          .replace("slows", "slow"),
      }
    : sky;
}
