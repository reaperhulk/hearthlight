import {
  advance as fourthAdvance,
  command as fourthCommand,
  migrateGame as fourthMigrate,
  replayRound as fourthReplay,
} from "./legacy-v4/campaign.js";
import { encounterFor as fourthEncounter } from "./legacy-v4/encounters.js";
import {
  advance as previousAdvance,
  command as previousCommand,
  migrateGame as previousMigrate,
  replayRound as previousReplay,
} from "./legacy-v3/campaign.js";
import {
  advance as legacyAdvance,
  command as legacyCommand,
  migrateGame as legacyMigrate,
  replayRound as legacyReplay,
} from "./legacy-v2/campaign.js";
import {
  BUILDINGS,
  AIMS,
  CRAFT,
  AURA,
  SKIES,
  SNUFF,
  drawOrder,
  skyFor,
  BARGAINS,
  BLESSINGS,
  BOX,
  ENEMIES,
  CLOAKS,
  FIRES,
  KEEPSAKES,
  OATHS,
  OATH_BONUS,
  RANKS,
  RENOWN,
  SHELF_COST,
  TIERS,
  VISITORS,
  KITS,
  TOWNS,
  createMap,
  mapLanes,
  makeWave,
  randomSequence,
  routePoint,
  routeLength,
  buildable,
  buildCost,
  startingGlow,
  flareCharges,
  nightOf,
  validLayout,
  validGroups,
  waveFromGroups,
  wardenRank,
} from "./content.js";
import { WAYFARER, WAYFARERS, wayfarerOf } from "./wayfarers.js";
import { DEEDS, newDeeds } from "./deeds.js";
import { CLOVER, gains } from "./neighbors.js";
import {
  LEGS,
  SEASONS,
  forks,
  isLastLeg,
  latestSeason,
  legGlow,
  legSeed,
  nightsOf,
  restOf,
  roadMight,
  roadOpen,
  seasonOf,
  storyNight,
  validLeg,
  validRoad,
  wanders,
} from "./road.js";

export const VERSION = 2;
export const RULES = 5;
// Unfinished vigils keep the rules they began under.
const LEGACY = {
  2: {
    advance: legacyAdvance,
    command: legacyCommand,
    migrate: legacyMigrate,
    replay: legacyReplay,
  },
  3: {
    advance: previousAdvance,
    command: previousCommand,
    migrate: previousMigrate,
    replay: previousReplay,
  },
  4: {
    advance: fourthAdvance,
    command: fourthCommand,
    migrate: fourthMigrate,
    replay: fourthReplay,
  },
};
const legacyFor = (round) =>
  round && round.rules !== RULES ? LEGACY[round.rules || 2] : null;
// Dates a vigil, so that one already begun keeps the rules it began with. Raise
// it with every change that would alter how an older record replays.
export const EDITION = 20;
export const STEP = 0.05;
export const REPAIR_COST = 8;
export const ACTIVE = ["day", "night"];
// Night actions that are explained once, when each first matters. Every one is
// named for the command that answers it.
export const TIPS = {
  fetch: (r) => r.wisps?.length > 0 && !r.warden.errand,
  mend: (r) => mendWanted(r) !== null,
  rally: (r) =>
    r.tonight.guest?.state === "walking" &&
    r.warden.lane !== r.tonight.guest.lane &&
    !r.warden.errand,
  beckon: (r) =>
    r.night >= 2 &&
    r.enemies.length <= 2 &&
    r.enemies.every((e) => e.progress < 0.7) &&
    beckonSkip(r) >= 4,
};
/** The road whose worst building is under half health, if it can be mended. */
export function mendWanted(r) {
  if (r.glow < mendCost(r)) return null;
  const hurt = mapLanes(r.town).filter(
    ({ id }) =>
      r.enemies.some((e) => e.lane === id) &&
      mendable(r, id).some(
        ({ building }) => building.hp < maxHp(building, r) / 2,
      ),
  );
  return hurt[0]?.id ?? null;
}
const known = (table, key) =>
  typeof key === "string" && Object.hasOwn(table, key);
const copy = (value) => JSON.parse(JSON.stringify(value));
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const finite = (n, fallback = 0) => (Number.isFinite(n) ? n : fallback);
function validWatch(building) {
  return (
    building.type === "lodge" &&
    Array.isArray(building.watch) &&
    building.watch.length <= 2 &&
    building.watch.every(
      (one) =>
        one &&
        ["x", "y", "hp", "rest", "cooldown"].every((key) =>
          Number.isFinite(one[key]),
        ) &&
        (one.foe === null || typeof one.foe === "string"),
    )
  );
}
function validSwarm(building) {
  const { swarm } = building;
  return (
    building.type === "skep" &&
    ["x", "y", "cooldown"].every((key) => Number.isFinite(swarm?.[key])) &&
    (swarm.foe === null || typeof swarm.foe === "string")
  );
}
function forkRound(r) {
  return {
    ...r,
    slots: r.slots.map((s) => ({
      ...s,
      building: s.building
        ? {
            ...s.building,
            ...(s.building.watch && {
              watch: s.building.watch.map((one) => ({ ...one })),
            }),
            ...(s.building.swarm && { swarm: { ...s.building.swarm } }),
          }
        : null,
    })),
    enemies: r.enemies.map((e) => ({ ...e })),
    projectiles: r.projectiles.map((p) => ({ ...p })),
    ruins: [...r.ruins],
    wave: r.wave.map((e) => ({ ...e })),
    warden: { ...r.warden },
    stats: { ...r.stats },
    events: [...r.events],
    tale: [...r.tale],
    commands: [...r.commands],
    blessings: [...r.blessings],
    waveHistory: [...r.waveHistory],
    incidents: [...(r.incidents || [])],
    lessons: [...(r.lessons || [])],
    tonight: { ...r.tonight },
    wisps: (r.wisps || []).map((w) => ({ ...w })),
    felled: { ...r.felled },
  };
}

export function freshGame() {
  return {
    saveVersion: VERSION,
    embers: 0,
    unlocked: ["keeper"],
    kit: "keeper",
    wins: {},
    tiers: {},
    keepsakes: [],
    fires: ["amber"],
    cloak: "wool",
    cloaks: ["wool"],
    fire: "amber",
    shelf: [],
    shelfSize: 1,
    deeds: [],
    book: {},
    guestbook: {},
    records: {},
    mastery: {},
    history: [],
    legacy: null,
    round: null,
    // Night actions already explained, and the one being explained now.
    tips: [],
    tip: null,
    playtestLog: [],
    lastPlaytestRound: null,
    road: null,
    roadBest: 0,
    roadSeasons: 0,
    settings: {
      music: 0.35,
      effects: 0.65,
      ambience: 0.35,
      muted: false,
      buzz: true,
      motion: true,
      intensity: 1,
      contrast: false,
      speed: 1,
      guide: true,
      recording: false,
    },
  };
}

export function migrateGame(saved) {
  if (saved?.saveVersion === VERSION && legacyFor(saved.round))
    return {
      ...migrateGame({ ...saved, round: null }),
      round: legacyFor(saved.round).migrate(saved).round,
    };
  const fresh = freshGame();
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return fresh;
  const embers = clamp(finite(saved.embers), 0, 1e9);
  if (saved.saveVersion !== VERSION) {
    return {
      ...fresh,
      embers,
      legacy: {
        bestNights: finite(saved.bestNights),
        totalRounds: finite(saved.totalRounds),
        meta: saved.meta && typeof saved.meta === "object" ? saved.meta : {},
        history: Array.isArray(saved.history) ? saved.history.slice(-30) : [],
        archivedVigil: Boolean(saved.round),
      },
      unlocked: [
        "keeper",
        ...(saved.meta?.stoneFoundations ? ["mason"] : []),
        ...(saved.meta?.swiftWarden ? ["ranger"] : []),
        ...(saved.meta?.emberChoir ? ["gardener"] : []),
      ],
    };
  }
  const state = { ...fresh, embers };
  state.unlocked = [
    ...new Set([
      "keeper",
      ...(Array.isArray(saved.unlocked)
        ? saved.unlocked.filter((id) => known(KITS, id))
        : []),
    ]),
  ];
  state.kit = state.unlocked.includes(saved.kit) ? saved.kit : "keeper";
  for (const key of ["wins", "records"])
    for (const id of Object.keys(TOWNS)) {
      if (finite(saved[key]?.[id]) > 0)
        state[key][id] = clamp(Math.floor(saved[key][id]), 0, 1e6);
    }
  for (const town of Object.keys(TOWNS))
    if (state.wins[town])
      state.tiers[town] = clamp(
        Math.floor(finite(saved.tiers?.[town], 1)),
        1,
        TIERS.length,
      );
  const owned = (list) =>
    Array.isArray(list)
      ? [...new Set(list.filter((id) => known(KEEPSAKES, id)))]
      : [];
  state.keepsakes = owned(saved.keepsakes);
  state.fires = [
    ...new Set([
      "amber",
      ...(Array.isArray(saved.fires)
        ? saved.fires.filter((id) => known(FIRES, id))
        : []),
    ]),
  ];
  state.fire = state.fires.includes(saved.fire) ? saved.fire : "amber";
  state.cloaks = [
    ...new Set([
      "wool",
      ...(Array.isArray(saved.cloaks)
        ? saved.cloaks.filter((id) => known(CLOAKS, id))
        : []),
    ]),
  ];
  state.cloak = state.cloaks.includes(saved.cloak) ? saved.cloak : "wool";
  state.shelfSize = saved.shelfSize === 2 ? 2 : 1;
  state.shelf = owned(saved.shelf)
    .filter((id) => state.keepsakes.includes(id))
    .slice(0, state.shelfSize);
  state.deeds = Array.isArray(saved.deeds)
    ? [...new Set(saved.deeds.filter((id) => known(DEEDS, id)))]
    : [];
  for (const { name } of WAYFARERS)
    if (finite(saved.guestbook?.[name]) > 0)
      state.guestbook[name] = clamp(Math.floor(saved.guestbook[name]), 0, 1e6);
  for (const type of Object.keys(ENEMIES))
    if (finite(saved.book?.[type]) > 0)
      state.book[type] = clamp(Math.floor(saved.book[type]), 0, 1e9);
  for (const town of Object.keys(TOWNS))
    state.mastery[town] = Array.isArray(saved.mastery?.[town])
      ? saved.mastery[town].filter(
          (x) =>
            ["saved", "steadfast", "restorer"].includes(x) || known(OATHS, x),
        )
      : [];
  state.history = Array.isArray(saved.history)
    ? saved.history
        .filter(
          (item) =>
            item &&
            known(TOWNS, item.town) &&
            Number.isFinite(item.nights) &&
            Number.isFinite(item.embers),
        )
        .slice(-30)
    : [];
  state.road = validRoad(saved.road) ? copy(saved.road) : null;
  state.roadBest = clamp(Math.floor(finite(saved.roadBest)), 0, LEGS);
  // Anyone home from the far end before the seasons turned has earned the next.
  state.roadSeasons = clamp(
    Math.floor(finite(saved.roadSeasons)),
    state.roadBest === LEGS ? 1 : 0,
    SEASONS.length,
  );
  state.legacy =
    saved.legacy && typeof saved.legacy === "object"
      ? {
          ...saved.legacy,
          bestNights: finite(saved.legacy.bestNights),
          totalRounds: finite(saved.legacy.totalRounds),
        }
      : null;
  for (const key of ["music", "effects", "ambience", "intensity"])
    state.settings[key] = clamp(
      finite(saved.settings?.[key], fresh.settings[key]),
      0,
      1,
    );
  for (const key of [
    "muted",
    "buzz",
    "motion",
    "contrast",
    "guide",
    "recording",
  ])
    if (typeof saved.settings?.[key] === "boolean")
      state.settings[key] = saved.settings[key];
  // Anyone who saved three towns before there were tips has found these.
  state.tips = Array.isArray(saved.tips)
    ? [...new Set(saved.tips.filter((id) => known(TIPS, id)))]
    : Object.values(state.wins).filter(Boolean).length >= 3
      ? Object.keys(TIPS)
      : [];
  state.settings.speed = [0.5, 1, 2, 3].includes(saved.settings?.speed)
    ? saved.settings.speed
    : 1;
  state.playtestLog = Array.isArray(saved.playtestLog)
    ? saved.playtestLog
        .filter(
          (e) =>
            e &&
            typeof e.type === "string" &&
            Number.isFinite(e.time) &&
            typeof e.accepted === "boolean",
        )
        .slice(-1000)
    : [];
  state.lastPlaytestRound = validRound(saved.lastPlaytestRound)
    ? copy(saved.lastPlaytestRound)
    : null;
  if (validRound(saved.round)) {
    state.round = copy(saved.round);
    state.round.undo = null;
    state.round.lessons = Array.isArray(saved.round.lessons)
      ? saved.round.lessons.filter((x) => ["wall", "burst"].includes(x))
      : [];
    state.round.incidents = Array.isArray(saved.round.incidents)
      ? saved.round.incidents
          .filter(
            (x) =>
              x &&
              ["fall", "heart"].includes(x.type) &&
              Number.isInteger(x.lane) &&
              mapLanes(state.round.town)[x.lane] &&
              Number.isFinite(x.night) &&
              typeof x.text === "string",
          )
          .slice(-24)
      : [];
    state.round.dawnReport =
      saved.round.dawnReport &&
      ["night", "income", "farms", "kills", "lost", "damage", "standing"].every(
        (key) => Number.isFinite(saved.round.dawnReport[key]),
      )
        ? { ...saved.round.dawnReport }
        : null;
    state.round.challenge =
      saved.round.challenge === GENTLE || known(OATHS, saved.round.challenge)
        ? saved.round.challenge
        : "standard";
    if (state.round.phase === "day" && state.round.offers.length)
      state.round.offers = BLESSINGS[state.round.offers[0]].teaching
        ? teachings(state.round)
        : blessingOffers(state.round);
    if (state.round.phase === "night" && !state.round.paused)
      return command(state, { type: "pause" });
    state.round.paused = true;
  }
  return state;
}

function validRound(r) {
  if (legacyFor(r))
    return Boolean(
      legacyFor(r).migrate({ saveVersion: VERSION, round: r }).round,
    );
  if (
    r?.rules !== RULES ||
    !Number.isInteger(r.tier) ||
    !TIERS[r.tier] ||
    !Number.isFinite(r.calls) ||
    !Array.isArray(r.keepsakes) ||
    r.keepsakes.length > 2 ||
    !r.keepsakes.every((id) => known(KEEPSAKES, id)) ||
    (r.felled !== undefined &&
      !Object.entries(r.felled).every(
        ([type, n]) => known(ENEMIES, type) && Number.isFinite(n),
      )) ||
    (r.visitor !== null && !known(VISITORS, r.visitor)) ||
    (r.bargains !== undefined &&
      !(
        Array.isArray(r.bargains) &&
        r.bargains.length === new Set(r.bargains).size &&
        r.bargains.every((id) => BARGAINS.includes(id))
      )) ||
    !r.tonight ||
    typeof r.tonight !== "object" ||
    Array.isArray(r.tonight) ||
    (r.tonight.twins &&
      (!mapLanes(r.town)[r.tonight.twins.lane] ||
        !Number.isFinite(r.tonight.twins.cooldown))) ||
    (r.tonight.dark !== undefined && !Array.isArray(r.tonight.dark)) ||
    (r.tonight.dog &&
      !["x", "y", "hold", "rest"].every((key) =>
        Number.isFinite(r.tonight.dog[key]),
      )) ||
    (r.tonight.guest &&
      (!mapLanes(r.town)[r.tonight.guest.lane] ||
        !WAYFARERS.some((w) => w.name === r.tonight.guest.name) ||
        !["at", "progress", "fear"].every((key) =>
          Number.isFinite(r.tonight.guest[key]),
        ))) ||
    (r.guests !== undefined &&
      !(
        Array.isArray(r.guests) &&
        r.guests.length <= 500 &&
        r.guests.every((name) => WAYFARERS.some((w) => w.name === name))
      )) ||
    !Array.isArray(r.projectiles) ||
    r.projectiles.length > 96 ||
    !Array.isArray(r.ruins) ||
    r.ruins.length > 16
  )
    return false;
  if (
    r.road !== undefined &&
    (!validLeg(r.road) || r.endless || r.scenario || r.night > nightsOf(r))
  )
    return false;
  if (
    r.projectiles.some(
      (p) =>
        !p ||
        typeof p.target !== "string" ||
        ![p.damage, p.ttl, p.from?.x, p.from?.y].every(Number.isFinite),
    )
  )
    return false;
  if (
    r.ruins.some(
      (x) => !x || typeof x.slot !== "string" || !known(BUILDINGS, x.type),
    )
  )
    return false;
  if (
    !r ||
    !known(TOWNS, r.town) ||
    !known(KITS, r.kit) ||
    !["day", "night", "won", "lost", "retired"].includes(r.phase)
  )
    return false;
  if (
    !Number.isInteger(r.night) ||
    r.night < 1 ||
    r.night > 1000 ||
    !Number.isInteger(r.seed)
  )
    return false;
  if (
    ![
      r.time,
      r.waveTime,
      r.glow,
      r.heart,
      r.completed,
      r.carry,
      r.bursts,
      r.nextEvent,
      r.warden?.x,
      r.warden?.y,
      r.warden?.targetX,
      r.warden?.targetY,
      r.warden?.cooldown,
    ].every(Number.isFinite)
  )
    return false;
  if (
    r.time < 0 ||
    r.waveTime < 0 ||
    r.bursts < 0 ||
    r.completed < 0 ||
    r.completed > r.night ||
    r.heart < 0 ||
    r.heart > 100 ||
    r.glow < 0 ||
    r.carry < 0 ||
    r.carry >= STEP + 1e-8
  )
    return false;
  if (!validLayout(r.layout, r.town)) return false;
  if (
    !Array.isArray(r.slots) ||
    r.slots.length !== createMap(r.town, RULES, r.layout).slots.length ||
    !Array.isArray(r.enemies) ||
    r.enemies.length > 200
  )
    return false;
  if (
    !validLayout(r.layout, r.town) ||
    (r.scenario && !validScenario(r.scenario))
  )
    return false;
  const expected = createMap(r.town, RULES, r.layout).slots;
  if (
    ![1, 2].includes(r.assault) ||
    !["guard", "hold"].includes(r.warden.mode) ||
    (r.warden.lane !== null && !mapLanes(r.town)[r.warden.lane])
  )
    return false;
  if (
    r.wisps !== undefined &&
    !(
      Array.isArray(r.wisps) &&
      r.wisps.length <= 200 &&
      r.wisps.every(
        (w) =>
          typeof w?.id === "string" && [w.x, w.y, w.ttl].every(Number.isFinite),
      )
    )
  )
    return false;
  if (
    ![r.warden.still ?? 0, r.warden.run ?? 0].every(Number.isFinite) ||
    (r.warden.spot &&
      ![r.warden.spot.x, r.warden.spot.y].every(Number.isFinite))
  )
    return false;
  if (
    r.warden.errand &&
    ![r.warden.post?.x, r.warden.post?.y].every(Number.isFinite)
  )
    return false;
  if (r.ruins.some((x) => !expected.some((s) => s.id === x.slot))) return false;
  if (
    r.enemies.some(
      (e) =>
        e?.raid &&
        (!expected.some((s) => s.id === e.raid) ||
          !Number.isFinite(e.detour) ||
          e.detour < 0 ||
          e.detour > 1),
    )
  )
    return false;

  if (
    !r.slots.every(
      (s, i) =>
        s?.id === expected[i].id &&
        s.lane === expected[i].lane &&
        ["progress", "x", "y"].every(
          (key) =>
            Number.isFinite(s[key]) &&
            Math.abs(s[key] - expected[i][key]) < 1e-9,
        ) &&
        (!s.building ||
          (known(BUILDINGS, s.building.type) &&
            Number.isFinite(s.building.hp) &&
            s.building.hp > 0 &&
            Number.isFinite(s.building.cooldown) &&
            (s.building.craft === undefined ||
              (Number.isInteger(s.building.craft) &&
                s.building.craft >= 0 &&
                s.building.craft <= CRAFT.levels)) &&
            [s.building.kills, s.building.borne].every(
              (n) => n === undefined || (Number.isFinite(n) && n >= 0),
            ) &&
            (s.building.name === undefined ||
              RENOWN.names[s.building.type]?.includes(s.building.name)) &&
            (!s.building.aim || known(AIMS, s.building.aim)) &&
            (s.building.watch === undefined || validWatch(s.building)) &&
            (s.building.swarm === undefined || validSwarm(s.building)) &&
            (!s.building.branch ||
              known(BUILDINGS[s.building.type].branches, s.building.branch)))),
    )
  )
    return false;
  if (
    !r.enemies.every(
      (e) =>
        e &&
        known(ENEMIES, e.type) &&
        Number.isInteger(e.lane) &&
        e.lane >= 0 &&
        e.lane < mapLanes(r.town).length &&
        [
          e.progress,
          e.hp,
          e.maxHp,
          e.windup,
          e.stun,
          e.burn,
          e.burnRate,
          e.deaf,
          e.call,
          e.dive ?? 0,
          e.dives ?? 0,
          e.shell ?? 0,
        ].every(Number.isFinite),
    )
  )
    return false;
  if (
    !Array.isArray(r.blessings) ||
    !r.blessings.every((id) => known(BLESSINGS, id)) ||
    !Array.isArray(r.offers) ||
    !r.offers.every((id) => known(BLESSINGS, id))
  )
    return false;
  if (
    !Array.isArray(r.events) ||
    r.events.some(
      (e) =>
        !e ||
        !Number.isFinite(e.id) ||
        !Number.isFinite(e.time) ||
        typeof e.type !== "string" ||
        (e.type === "burst" &&
          (!Number.isInteger(e.lane) ||
            e.lane < 0 ||
            e.lane >= mapLanes(r.town).length)),
    )
  )
    return false;
  if (
    !Array.isArray(r.commands) ||
    r.commands.length > 4000 ||
    r.commands.some(
      (e) => !e || !Number.isFinite(e.time) || typeof e.type !== "string",
    )
  )
    return false;
  if (
    !Array.isArray(r.wave) ||
    r.wave.length > 120 ||
    r.wave.some(
      (e) =>
        !e ||
        !known(ENEMIES, e.type) ||
        !Number.isFinite(e.at) ||
        !Number.isInteger(e.lane) ||
        e.lane < 0 ||
        e.lane >= mapLanes(r.town).length,
    )
  )
    return false;
  return (
    r.stats &&
    [
      "kills",
      "wardenKills",
      "bursts",
      "lost",
      "damage",
      "built",
      "raids",
      "interrupts",
      "orders",
      "repairs",
    ].every((key) => Number.isFinite(r.stats[key])) &&
    Array.isArray(r.tale) &&
    r.tale.every((t) => typeof t === "string") &&
    Array.isArray(r.waveHistory) &&
    r.waveHistory.every(
      (w) => w && [w.night, w.heart, w.seconds].every(Number.isFinite),
    )
  );
}

export function currentEncounter(r) {
  return r.rules === 4
    ? fourthEncounter(r.town, r.night)
    : nightOf(r.town, storyNight(r), Number(r.skies || 0), r.seed, wanders(r));
}
// `skies` dates a vigil: absent before weather, true with weather alone, 2 once
// harder tiers brought strays. Older vigils finish as they began.
// Tonight's weather.
// Asked many times a tick about one night, so the last answer is kept.
let lastSky = {};
export function skyOf(r) {
  if (!r.skies || r.scenario) return null;
  const { town, seed, challenge } = r,
    night = storyNight(r);
  if (
    lastSky.town !== town ||
    lastSky.night !== night ||
    lastSky.seed !== seed ||
    lastSky.challenge !== challenge
  )
    lastSky = {
      town,
      night,
      seed,
      challenge,
      id: skyFor(town, night, seed, challenge),
    };
  return lastSky.id;
}
const weather = (r) => SKIES[skyOf(r)] || {};
// The longest endless watch in a town, or 0 while its story sets the record.
export function longestWatch(state, town) {
  const nights = state.records[town] || 0;
  return nights > TOWNS[town].nights ? nights : 0;
}
export function hasFutureDawn(r) {
  return r.endless || r.night < nightsOf(r);
}

// The Steadfast Warden learns one thing at the next dawn, the Radiant another.
// Whether this was already in the world when the vigil began.
export const FOOTING = { set: 2, lean: 0.03, stand: 1.5, run: 0.12, stride: 2 };
const dated = (r, def) => (def.since || 0) <= Number(r.skies || 0);
export function teachings(r) {
  if (!(r.skies >= 5) || r.scenario) return [];
  const all = Object.keys(BLESSINGS).filter(
    (id) => BLESSINGS[id].teaching && dated(r, BLESSINGS[id]),
  );
  const left = all.filter((id) => !r.blessings.includes(id));
  const due = wardenRank(r.stats.wardenKills) - 1;
  if (all.length - left.length >= due) return [];
  return left.length > 3 ? drawOrder(left, r.seed + 40503).slice(0, 3) : left;
}
export function blessingOffers(r) {
  // On the long road there is another town to spend it in.
  const finalNight = !hasFutureDawn(r) && !(r.road && !isLastLeg(r));
  const stands = (type) => r.slots.some((s) => s.building?.type === type);
  const available = Object.keys(BLESSINGS).filter((id) => {
    const def = BLESSINGS[id];
    return (
      !def.teaching &&
      dated(r, def) &&
      (def.needs || []).every(stands) &&
      !r.blessings.includes(id) &&
      (r.challenge !== "no-bursts" || !def.flare) &&
      (!def.building || OATHS[r.challenge]?.bans !== def.building) &&
      (!finalNight || !def.economy) &&
      (!finalNight || stands("lantern") || !def.lantern)
    );
  });
  return drawOrder(available, r.seed + r.completed * 104729).slice(0, 3);
}
// The specialized building that has done the most, if any has room to improve.
export const deedsOf = ({ building: b }) =>
  (b.kills || 0) * 20 + (b.borne || 0);
export function storied(r) {
  return r.slots
    .filter((s) => s.building?.branch && craftCost(s.building) > 0)
    .sort((a, b) => deedsOf(b) - deedsOf(a))[0];
}
// Bargains the stranger still has to offer, two at a time.
export const struck = (r, id) => Boolean(r.bargains?.includes(id));
export function bargainsFor(r) {
  const open = BARGAINS.filter(
    (id) =>
      !struck(r, id) &&
      (id !== "purse" || r.challenge !== "no-bursts") &&
      (id !== "thin" || !["no-walls", "no-towers"].includes(r.challenge)),
  );
  return drawOrder(open, r.seed + r.completed * 911 + 3).slice(0, 2);
}
// What the caller at the gate will hear for an answer.
export const answers = (r) =>
  r.visitor === "stranger"
    ? [...bargainsFor(r), "refuse"]
    : Object.keys(VISITORS[r.visitor].options);
// Callers arrive on the dawns between blessings, once the tutorial is over.
export function visitorAt(r) {
  if (r.town === "first" || r.scenario) return null;
  if (
    r.endless &&
    dated(r, VISITORS.stranger) &&
    r.completed > 0 &&
    r.completed % 5 === 0 &&
    bargainsFor(r).length
  )
    return "stranger";
  if (r.completed % 2 === 0) return null;
  const order = drawOrder(
    Object.keys(VISITORS).filter(
      (id) => id !== "stranger" && dated(r, VISITORS[id]),
    ),
    r.seed + Math.floor(r.completed / 12) * 6151 + 17,
  );
  const callers = order.filter(
    (id) =>
      (!["chandler", "tinker"].includes(id) || r.challenge !== "no-bursts") &&
      (id !== "mason" || r.challenge !== "no-walls") &&
      (id !== "fletcher" || r.challenge !== "no-towers") &&
      (id !== "beekeeper" ||
        (hasFutureDawn(r) &&
          r.slots.some((s) => s.building?.type === "farm"))) &&
      (id !== "lamplighter" ||
        r.slots.some((s) => s.building?.type === "lantern")) &&
      (id !== "crow" || hasFutureDawn(r)) &&
      (id !== "smith" || storied(r)) &&
      (id !== "goat" || r.challenge !== "no-walls"),
  );
  return callers[((r.completed - 1) / 2) % callers.length];
}

// A new town begins at the telling that saved the last one.
export function usualTier(state, town) {
  return state.wins[town]
    ? 0
    : Math.max(0, (state.tiers[TOWNS[town].requires] || 1) - 1);
}
export function tierLimit(state, town) {
  // Saving a town opens the next telling, both there and in the town beyond, so
  // nobody has to repeat a story that was too gentle for them.
  const opened = (id) => (state.wins[id] ? state.tiers[id] || 1 : 0);
  return Math.min(
    TIERS.length - 1,
    Math.max(opened(town), opened(TOWNS[town].requires)),
  );
}
export function maxHeart(r) {
  return r.tier >= 3 ? 60 : 100;
}
export function townUnlocked(state, id) {
  return Boolean(
    known(TOWNS, id) && (!TOWNS[id].requires || state.wins[TOWNS[id].requires]),
  );
}
export function startGame(
  state,
  town = "first",
  seed = 1,
  endless = false,
  challenge = "standard",
  tier = 0,
  skies = EDITION,
) {
  if (
    state.round ||
    !Number.isInteger(tier) ||
    tier < 0 ||
    tier > tierLimit(state, town) ||
    !townUnlocked(state, town) ||
    (endless && !state.wins[town]) ||
    (known(OATHS, challenge) && !state.wins[town]) ||
    (challenge === GENTLE && (endless || tier > 0)) ||
    !["standard", GENTLE, ...Object.keys(OATHS)].includes(challenge)
  )
    return state;
  const kit = state.kit,
    keepsakes = [...state.shelf];
  return {
    ...state,
    round: {
      rules: RULES,
      tier,
      keepsakes,
      skies,
      visitor: null,
      tonight: {},
      layout: null,
      scenario: null,
      town,
      kit,
      seed: seed >>> 0,
      endless,
      challenge,
      lessons: [],
      incidents: [],
      dawnReport: null,
      night: 1,
      completed: 0,
      phase: "day",
      time: 0,
      waveTime: 0,
      carry: 0,
      glow: startingGlow(town, kit, tier, keepsakes),
      heart: maxHeart({ tier }),
      slots: createMap(town).slots.map((slot) =>
        town === "first" && slot.id === "0-2"
          ? {
              ...slot,
              building: {
                type: "farm",
                branch: null,
                hp: BUILDINGS.farm.hp,
                cooldown: 0,
              },
            }
          : slot,
      ),
      enemies: [],
      projectiles: [],
      ruins: [],
      assault: 1,
      wave: makeWave(town, 1, seed >>> 0, 0, Number(skies || 0)),
      waveHistory: [],
      bursts: challenge === "no-bursts" ? 0 : flareCharges(kit, keepsakes),
      blessings: [],
      offers: [],
      warden: {
        x: 0.5,
        y: 0.51,
        targetX: 0.5,
        targetY: 0.51,
        cooldown: 0,
        deployed: false,
        lane: null,
        mode: "hold",
        orderPending: false,
      },
      stats: {
        kills: 0,
        wardenKills: 0,
        bursts: 0,
        lost: 0,
        damage: 0,
        built: 0,
        raids: 0,
        interrupts: 0,
        orders: 0,
        repairs: 0,
      },
      events: [],
      nextEvent: 1,
      calls: 0,
      felled: {},
      lastLight: false,
      tale: [TOWNS[town].intro, "Build a defense before nightfall."],
      commands: [],
      undo: null,
      paused: false,
      lastLoss: null,
    },
  };
}

/** Arrive in the next town of a long road, with what was carried there. */
export function startLeg(state, town, seed, leg) {
  const next = startGame(state, town, seed);
  if (next === state) return state;
  const r = next.round;
  r.road = copy(leg);
  r.heart = Math.min(100, leg.heart + (leg.boon === "inn" ? 30 : 0));
  r.blessings = [...leg.blessings];
  r.stats.wardenKills = leg.kills;
  r.glow += legGlow(leg);
  r.bursts += r.blessings.includes("reserves") ? 1 : 0;
  if (leg.boon === "masons")
    for (const slot of r.slots)
      if (slot.id.endsWith("-0")) {
        slot.building = { type: "wall", branch: null, hp: 1, cooldown: 0 };
        slot.building.hp = maxHp(slot.building, r);
      }
  r.wave = makeWave(
    town,
    storyNight(r),
    r.seed,
    stirring(r),
    Number(r.skies),
    wanders(r),
  );
  if (leg.boon === "shrine") r.offers = blessingOffers(r);
  return next;
}

function event(r, type, data = {}) {
  r.events.push({ id: r.nextEvent++, time: r.time, type, ...data });
  if (r.events.length > 80) r.events.shift();
}
function tale(r, text) {
  r.tale.push(text);
  if (r.tale.length > 12) r.tale.shift();
}
// A building that has banished or borne enough is given a name.
function renown(r, slot, kills, borne) {
  const b = slot?.building;
  if (!b || !(r.skies >= 5)) return;
  b.kills = (b.kills || 0) + kills;
  b.borne = (b.borne || 0) + borne;
  const names = RENOWN.names[b.type];
  if (!names || b.name) return;
  if (b.kills < RENOWN.kills && !(b.type === "wall" && b.borne >= RENOWN.borne))
    return;
  const taken = r.slots.map((s) => s.building?.name);
  const free = names.filter((name) => !taken.includes(name));
  if (!free.length) return;
  b.name = free[(r.seed + r.slots.indexOf(slot) * 5 + r.night) % free.length];
  event(r, "named", { x: slot.x, y: slot.y, name: b.name });
  tale(
    r,
    `The ${BUILDINGS[b.type].name.toLowerCase()} on ${mapLanes(r.town)[slot.lane].name} has earned a name: ${b.name}.`,
  );
}
// These accept a round, so kits, keepsakes, blessings and town rules all count.
export function maxHp(building, r) {
  return (
    BUILDINGS[building.type].hp +
    (building.type === "wall" && r.kit === "mason" ? 25 : 0) -
    (building.type === "wall" && r.kit === "ringer" ? 10 : 0) +
    (building.type === "wall" && r.keepsakes?.includes("nails") ? 12 : 0) -
    (building.type === "wall" && struck(r, "thin") ? 25 : 0) +
    (building.branch === "stone" ? 70 : 0) +
    (building.type === "wall" ? CRAFT.wall.hp * (building.craft || 0) : 0)
  );
}
export function repairCost(r) {
  return Math.max(
    1,
    REPAIR_COST -
      (r.kit === "mason" ? 2 : 0) -
      (r.blessings.includes("thrift") ? 5 : 0),
  );
}
// Buildings missing a quarter of their health or more, weakest first, as far as
// the Glow goes. A repair costs the same however small, so scratches can wait.
export function worn(r) {
  if (r.challenge === "no-repairs") return [];
  const share = ({ building: b }) => b.hp / maxHp(b, r);
  return r.slots
    .filter((s) => s.building && share(s) <= 0.75)
    .sort((a, b) => share(a) - share(b))
    .slice(0, Math.floor(r.glow / repairCost(r)));
}
// Zero when there is no finer work left to do.
export function craftCost(building) {
  const level = building?.craft || 0;
  return building?.branch && level < CRAFT.levels ? CRAFT.cost(level) : 0;
}
export function moveCost(r) {
  return r.blessings.includes("thrift") ? 0 : 3;
}
export function farmIncome(building, kit) {
  return building.type === "farm"
    ? BUILDINGS.farm.income +
        (kit === "gardener" ? 5 : 0) +
        (building.branch === "harvest" ? 14 : 0) +
        CRAFT.farm.glow * (building.craft || 0)
    : 0;
}
// What a farm pays where it stands, clover and all.
export function plotIncome(r, slot) {
  return slot.building
    ? farmIncome(slot.building, r.kit) + (gains(r, slot, "clover") ? CLOVER : 0)
    : 0;
}
export function dawnIncome(r) {
  return Math.max(
    0,
    TOWNS[r.town].income -
      (r.tier >= 2 ? 5 : 0) -
      (struck(r, "purse") ? 12 : 0) +
      (struck(r, "company") ? 22 : 0) +
      (r.blessings.includes("gleaning") ? 9 : 0) +
      r.slots.reduce((sum, slot) => sum + plotIncome(r, slot), 0),
  );
}
export function buildingRange(b, r, site = null) {
  const sky = r ? weather(r) : {};
  if (b.type === "bell") return BUILDINGS.bell.range * (sky.peal || 1);
  if (["lodge", "skep"].includes(b.type)) return BUILDINGS[b.type].range;
  if (b.type === "lantern")
    return (
      (b.branch === "reach" ? 0.33 : BUILDINGS.lantern.range) *
      (sky.glow || 1) *
      (r?.tonight?.oil ? 1.25 : 1) *
      (r && struck(r, "dim") ? 0.85 : 1)
    );
  if (b.type !== "tower") return 0;
  const dim =
    r?.town === "hollow" &&
    site &&
    !r.slots.some(
      (s) =>
        s.building?.type === "lantern" &&
        !r.tonight?.dark?.includes(s.id) &&
        distance(s, site) <= buildingRange(s.building, r),
    );
  return (
    BUILDINGS.tower.range *
    (r?.keepsakes?.includes("spyglass") ? 1.08 : 1) *
    (dim ? 0.85 : 1) *
    (sky.sight || 1)
  );
}
export function wardenReach(r) {
  return 0.14 * (r.blessings.includes("reach") ? 1.35 : 1);
}
// Standing fast pays once he has kept to one spot, the long stride for the
// first blow after a run. Both count only since lessons 16.
const footing = (r, id) => r.skies >= 16 && r.blessings.includes(id);
export const planted = (r) =>
  footing(r, "stand") && r.warden.deployed && r.warden.still >= FOOTING.set;
export const running = (r) =>
  footing(r, "stride") && r.warden.run >= FOOTING.run;
export function wardenDamage(r, lit = null) {
  const lamp = lit || (r.blessings.includes("lamp") && OWN_LAMP);
  return (
    (6 +
      (r.kit === "ranger" ? 2 : 0) +
      (r.rules === RULES ? wardenRank(r.stats.wardenKills) * 1.5 : 0) +
      (r.keepsakes?.includes("staff") ? 2 : 0) +
      (r.tonight?.drill ? 4 : 0) +
      (struck(r, "quick") ? 5 : 0) +
      (weather(r).strike || 0) +
      (lamp
        ? (lamp.building.branch === "courage" ? 6 : 3) +
          CRAFT.lantern.strike * (lamp.building.craft || 0)
        : 0)) *
    (planted(r) ? FOOTING.stand : 1) *
    (running(r) ? FOOTING.stride : 1)
  );
}
// A town that keeps falling can be told more gently. It is saved all the same,
// but nobody is awarded a deed or a mark for it.
export const GENTLE = "gentle";
export const gentle = (r) => r.challenge === GENTLE;
/** Whether that has been earned, by losing the same unsaved town twice. */
export const struggled = (state, town, more = 0) =>
  !state.wins[town] &&
  state.history.filter((h) => h.town === town && h.outcome === "lost").length +
    more >=
    2;
// What an oath pays starts with rules 5; older vigils keep their bargain.
export function keptOath(r) {
  return (
    r.phase === "won" &&
    !r.again &&
    r.rules === RULES &&
    known(OATHS, r.challenge)
  );
}
export const beaconWorth = (r) =>
  Math.ceil(TOWNS[r.town].reward / (r.again ? 2 : 1));
export function reward(r) {
  if (r.road)
    return Math.round(
      (r.completed * (3 + r.road.leg * 0.75) +
        (r.phase === "won"
          ? 6 + r.road.leg * 4 + (isLastLeg(r) ? 30 : 0)
          : 0)) *
        seasonOf(r.road).bonus,
    );
  return Math.round(
    (r.completed * 3 + (r.phase === "won" ? beaconWorth(r) : 0)) *
      TIERS[r.tier || 0].bonus *
      (keptOath(r) ? OATH_BONUS : 1),
  );
}
export function forecast(r) {
  return mapLanes(r.town).map((lane) => ({
    ...lane,
    enemies: r.wave.filter((e) => e.lane === lane.id),
    count: r.wave.filter((e) => e.lane === lane.id).length,
  }));
}

function onTheRoad(state, action) {
  const { road } = state;
  if (action.type === "setout") {
    if (road || !roadOpen(state)) return state;
    const season = action.season || 0;
    if (!Number.isInteger(season) || season < 0 || season > latestSeason(state))
      return state;
    return {
      ...state,
      road: {
        seed: finite(action.seed) >>> 0,
        leg: 0,
        season,
        kit: state.kit,
        heart: SEASONS[season].heart || 100,
        blessings: [],
        kills: 0,
        embers: 0,
        walked: [],
      },
    };
  }
  if (!road) return state;
  if (action.type === "turnback") return { ...state, road: null };
  if (action.type === "walk") {
    const way = forks(state)[action.way];
    if (!way) return state;
    const { leg, season = 0, heart, blessings, kills } = road;
    const next = startLeg(
      { ...state, kit: road.kit },
      way.town,
      legSeed(road, way.town),
      { leg, season, heart, blessings, kills, boon: way.boon },
    );
    return next.round ? { ...next, kit: state.kit } : state;
  }
  return state;
}
// A finished leg pays at once. A lost one ends the road where it stands.
function walkOn(state, r, earned) {
  const won = r.phase === "won",
    legs = r.road.leg + (won ? 1 : 0);
  const deeds = newDeeds(state, r);
  const book = { ...state.book };
  for (const [type, n] of Object.entries(r.felled))
    book[type] = (book[type] || 0) + n;
  const trophy = legs === LEGS && !state.keepsakes.includes("staff");
  return {
    ...state,
    ...(trophy && {
      keepsakes: [...state.keepsakes, "staff"],
      shelf:
        state.shelf.length < state.shelfSize
          ? [...state.shelf, "staff"]
          : state.shelf,
    }),
    embers:
      state.embers +
      earned +
      deeds.reduce((sum, id) => sum + DEEDS[id].embers, 0),
    deeds: [...state.deeds, ...deeds],
    book,
    guestbook: signedIn(state, r),
    roadBest: Math.max(state.roadBest, legs),
    roadSeasons:
      legs === LEGS
        ? Math.max(state.roadSeasons, (r.road.season || 0) + 1)
        : state.roadSeasons,
    lastPlaytestRound: state.settings.recording ? r : state.lastPlaytestRound,
    road:
      won && legs < LEGS && state.road
        ? {
            ...state.road,
            leg: legs,
            heart: Math.min(100, r.heart + restOf(r.road)),
            blessings: [...r.blessings],
            kills: r.stats.wardenKills,
            embers: state.road.embers + earned,
            walked: [...state.road.walked, { town: r.town, heart: r.heart }],
          }
        : null,
    round: null,
  };
}

export function command(state, action, wallTime = null) {
  const legacy = legacyFor(state.round);
  if (legacy && action?.type !== "setting")
    return legacy.command(state, action, wallTime);
  const next = applyCommand(state, action);
  if (!state.settings.recording || !action || typeof action.type !== "string")
    return next;
  return {
    ...next,
    playtestLog: [
      ...(state.playtestLog || []),
      {
        type: action.type,
        time: state.round?.time || 0,
        wallTime,
        phase: state.round?.phase || "home",
        accepted: next !== state,
        ...Object.fromEntries(
          ["slot", "lane", "building", "branch", "id"]
            .filter((key) => ["string", "number"].includes(typeof action[key]))
            .map((key) => [key, action[key]]),
        ),
      },
    ].slice(-1000),
  };
}

function applyCommand(state, action) {
  if (!action || typeof action.type !== "string") return state;
  if (action.type === "unlock") {
    const kit = known(KITS, action.id) ? KITS[action.id] : null;
    if (
      !kit ||
      state.unlocked.includes(action.id) ||
      state.embers < kit.cost ||
      state.round
    )
      return state;
    return {
      ...state,
      embers: state.embers - kit.cost,
      unlocked: [...state.unlocked, action.id],
      kit: action.id,
    };
  }
  if (action.type === "kit")
    return !state.round && state.unlocked.includes(action.id)
      ? { ...state, kit: action.id }
      : state;
  if (action.type === "keepsake") {
    const def = known(KEEPSAKES, action.id) ? KEEPSAKES[action.id] : null;
    if (
      !def ||
      def.road ||
      state.round ||
      state.keepsakes.includes(action.id) ||
      state.embers < def.cost
    )
      return state;
    return {
      ...state,
      embers: state.embers - def.cost,
      keepsakes: [...state.keepsakes, action.id],
      shelf:
        state.shelf.length < state.shelfSize
          ? [...state.shelf, action.id]
          : state.shelf,
    };
  }
  if (action.type === "fire") {
    if (state.round || !known(FIRES, action.id)) return state;
    if (state.fires.includes(action.id)) return { ...state, fire: action.id };
    const { cost } = FIRES[action.id];
    if (state.embers < cost) return state;
    return {
      ...state,
      embers: state.embers - cost,
      fires: [...state.fires, action.id],
      fire: action.id,
    };
  }
  if (action.type === "cloak") {
    if (state.round || !known(CLOAKS, action.id)) return state;
    if (state.cloaks.includes(action.id)) return { ...state, cloak: action.id };
    const { cost } = CLOAKS[action.id];
    if (state.embers < cost) return state;
    return {
      ...state,
      embers: state.embers - cost,
      cloaks: [...state.cloaks, action.id],
      cloak: action.id,
    };
  }
  if (action.type === "display") {
    if (state.round || !state.keepsakes.includes(action.id)) return state;
    return {
      ...state,
      shelf: state.shelf.includes(action.id)
        ? state.shelf.filter((id) => id !== action.id)
        : [...state.shelf, action.id].slice(-state.shelfSize),
    };
  }
  if (action.type === "shelf") {
    if (state.round || state.shelfSize >= 2 || state.embers < SHELF_COST)
      return state;
    return { ...state, embers: state.embers - SHELF_COST, shelfSize: 2 };
  }
  if (action.type === "tip") {
    if (
      action.id &&
      (!known(TIPS, action.id) || state.tips.includes(action.id))
    )
      return state;
    return {
      ...state,
      tip: action.id || null,
      tips: action.id ? [...state.tips, action.id] : state.tips,
    };
  }
  if (action.type === "setting") {
    if (!known(state.settings, action.key)) return state;
    const value = ["music", "ambience", "effects", "intensity"].includes(
      action.key,
    )
      ? clamp(finite(action.value), 0, 1)
      : action.key === "speed"
        ? [0.5, 1, 2, 3].includes(action.value)
          ? action.value
          : 1
        : Boolean(action.value);
    return { ...state, settings: { ...state.settings, [action.key]: value } };
  }
  const previous = state.round;
  if (!previous) return onTheRoad(state, action);
  if (action.type === "collect") {
    if (ACTIVE.includes(previous.phase)) return state;
    if (previous.scenario) return { ...state, round: null };
    const earned = reward(previous);
    if (previous.road) return walkOn(state, previous, earned);
    const wins = { ...state.wins },
      tiers = { ...state.tiers };
    if (previous.phase === "won") {
      wins[previous.town] = (wins[previous.town] || 0) + 1;
      tiers[previous.town] = Math.max(
        tiers[previous.town] || 1,
        previous.tier + 1,
      );
    }
    const deeds = newDeeds(state, previous);
    const book = { ...state.book };
    for (const [type, n] of Object.entries(previous.felled))
      book[type] = (book[type] || 0) + n;
    return {
      ...state,
      embers:
        state.embers +
        earned +
        deeds.reduce((sum, id) => sum + DEEDS[id].embers, 0),
      deeds: [...state.deeds, ...deeds],
      book,
      guestbook: signedIn(state, previous),
      mastery:
        previous.phase === "won"
          ? {
              ...state.mastery,
              [previous.town]: [
                ...new Set([
                  ...(state.mastery?.[previous.town] || []),
                  "saved",
                  // A night held at the second try leaves no mark of mastery.
                  ...(previous.again || gentle(previous)
                    ? []
                    : [
                        previous.stats.damage === 0 && "steadfast",
                        previous.stats.lost === 0 && "restorer",
                        known(OATHS, previous.challenge) && previous.challenge,
                      ].filter(Boolean)),
                ]),
              ],
            }
          : state.mastery,
      lastPlaytestRound: state.settings.recording
        ? previous
        : state.lastPlaytestRound,
      wins,
      tiers,
      records: {
        ...state.records,
        [previous.town]: Math.max(
          state.records[previous.town] || 0,
          previous.completed,
        ),
      },
      history: [
        ...state.history,
        {
          town: previous.town,
          nights: previous.completed,
          embers: earned,
          outcome: previous.phase,
          seed: previous.seed,
          kit: previous.kit,
          challenge: previous.challenge || "standard",
          tier: previous.tier,
          heart: previous.heart,
          lost: previous.stats.lost,
          standing: previous.slots.filter((s) => s.building).length,
          interrupts: previous.stats.interrupts,
        },
      ].slice(-30),
      round: null,
    };
  }
  if (!ACTIVE.includes(previous.phase)) return state;
  const r = forkRound(previous);
  const slot = r.slots.find((s) => s.id === action.slot);
  const record = () => {
    r.commands.push({ ...action, time: r.time });
    if (r.commands.length > 4000) {
      r.commands.pop();
      r.replayTruncated = true;
    }
    return { ...state, round: r };
  };
  if (
    action.type === "lesson" &&
    r.town === "first" &&
    r.phase === "night" &&
    ["wall", "burst"].includes(action.id) &&
    !r.lessons.includes(action.id)
  ) {
    r.lessons.push(action.id);
    r.paused = true;
    return record();
  }
  if (action.type === "pause") {
    r.paused = !r.paused;
    return record();
  }
  if (action.type === "retire") {
    r.phase = "retired";
    r.undo = null;
    tale(r, "The villagers carry home the light you earned.");
    return record();
  }
  if (
    action.type === "aim" &&
    slot?.building?.type === "tower" &&
    known(AIMS, action.aim) &&
    (slot.building.aim || "first") !== action.aim
  ) {
    slot.building.aim = action.aim;
    return record();
  }
  if (r.phase === "day") {
    if (action.type === "undo" && r.undo) {
      Object.assign(r, r.undo);
      r.undo = null;
      event(r, "undo");
      return record();
    }
    if (action.type === "tend") {
      const due = worn(r);
      if (!due.length) return state;
      const undo = {
        slots: copy(r.slots),
        glow: r.glow,
        stats: copy(r.stats),
        ruins: [...r.ruins],
      };
      for (const slot of due) {
        slot.building.hp = maxHp(slot.building, r);
        r.glow -= repairCost(r);
        r.stats.repairs++;
        event(r, "repair", { x: slot.x, y: slot.y });
      }
      r.undo = undo;
      return record();
    }
    if (
      ["build", "repair", "upgrade", "craft", "sell", "move"].includes(
        action.type,
      )
    ) {
      if (!slot) return state;
      const snapshot = {
        slots: copy(r.slots),
        glow: r.glow,
        stats: copy(r.stats),
        ruins: [...r.ruins],
      };
      if (action.type === "build") {
        if (
          !buildable(r).includes(action.building) ||
          slot.building ||
          r.glow < buildCost(action.building, r.kit) ||
          (action.building === "farm" && !hasFutureDawn(r))
        )
          return state;
        slot.building = {
          type: action.building,
          branch: null,
          hp: maxHp({ type: action.building }, r),
          cooldown: 0,
        };
        r.glow -= buildCost(action.building, r.kit);
        r.ruins = r.ruins.filter((x) => x.slot !== slot.id);
        r.stats.built++;
        event(r, "build", { x: slot.x, y: slot.y, material: action.building });
      } else if (action.type === "repair") {
        if (
          !slot.building ||
          r.challenge === "no-repairs" ||
          slot.building.hp >= maxHp(slot.building, r) ||
          r.glow < repairCost(r)
        )
          return state;
        slot.building.hp = maxHp(slot.building, r);
        r.glow -= repairCost(r);
        r.stats.repairs++;
        event(r, "repair", { x: slot.x, y: slot.y });
      } else if (action.type === "upgrade") {
        const branch =
          slot.building &&
          known(BUILDINGS[slot.building.type].branches, action.branch) &&
          BUILDINGS[slot.building.type].branches[action.branch];
        if (
          !branch ||
          slot.building.branch ||
          r.glow < branch.cost ||
          (slot.building.type === "farm" && !hasFutureDawn(r))
        )
          return state;
        slot.building.branch = action.branch;
        slot.building.hp = maxHp(slot.building, r);
        r.glow -= branch.cost;
        event(r, "upgrade", { x: slot.x, y: slot.y });
      } else if (action.type === "craft") {
        const cost = craftCost(slot.building);
        if (
          !cost ||
          r.glow < cost ||
          (slot.building.type === "farm" && !hasFutureDawn(r))
        )
          return state;
        slot.building.craft = (slot.building.craft || 0) + 1;
        slot.building.hp = maxHp(slot.building, r);
        r.glow -= cost;
        event(r, "upgrade", { x: slot.x, y: slot.y });
      } else if (action.type === "sell") {
        if (!slot.building) return state;
        r.glow += Math.floor(BUILDINGS[slot.building.type].cost / 2);
        slot.building = null;
      } else {
        const target = r.slots.find((s) => s.id === action.to);
        if (
          !slot.building ||
          !target ||
          target.building ||
          r.glow < moveCost(r)
        )
          return state;
        target.building = slot.building;
        slot.building = null;
        r.glow -= moveCost(r);
      }
      r.undo = snapshot;
      return record();
    }
    if (action.type === "blessing" && r.offers.includes(action.id)) {
      r.blessings.push(action.id);
      r.offers = BLESSINGS[action.id].teaching ? [] : teachings(r);
      event(r, "blessing");
      return record();
    }
    if (action.type === "visitor" && r.visitor)
      return welcome(r, action.id) ? record() : state;
    if (action.type === "start" && r.offers.length === 0) {
      r.phase = "night";
      r.paused = false;
      r.waveTime = 0;
      r.undo = null;
      r.bursts =
        r.challenge === "no-bursts"
          ? 0
          : flareCharges(r.kit, r.keepsakes) +
            (r.blessings.includes("reserves") ? 1 : 0) +
            Number(r.tonight.flare || 0) +
            (struck(r, "purse") ? 2 : 0) +
            (gentle(r) ? 1 : 0) +
            (weather(r).flare || 0);
      r.visitor = null;
      r.assault = 1;
      r.projectiles = [];
      r.nightStart = { ...r.stats };
      const guest = traveller(r);
      if (guest)
        r.tonight.guest = {
          ...guest,
          state: "coming",
          progress: 0.02,
          fear: 0,
        };
      r.slots.forEach((s) => {
        if (s.building) s.building.cooldown = 0;
        if (s.building?.type === "skep")
          s.building.swarm = { x: s.x, y: s.y, cooldown: 0, foe: null };
        if (s.building?.type === "lodge")
          s.building.watch = [0, 1].map((i) => ({
            ...watchPost(r, s, i),
            hp: watchHp(s.building, r.kit),
            rest: 0,
            cooldown: 0,
            foe: null,
          }));
      });
      event(r, "dusk");
      tale(
        r,
        `Night ${r.night} · ${currentEncounter(r).name}. ${r.wave.length} enemies approach. Hold until dawn.`,
      );
      return record();
    }
  }
  if (r.phase === "night") {
    const lane = mapLanes(r.town).find((l) => l.id === action.lane);
    if (action.type === "rally" && lane) {
      const mode =
        action.mode === "hold" ||
        (Number.isFinite(action.progress) && action.mode !== "guard")
          ? "hold"
          : "guard";
      if (
        mode === "guard" &&
        r.warden.mode === mode &&
        r.warden.lane === lane.id &&
        r.warden.deployed
      )
        return state;
      r.warden.errand = null;
      r.warden.mode = mode;
      r.warden.orderPending = true;
      r.stats.orders++;
      const pos = routePoint(
        lane,
        clamp(finite(action.progress, 0.48), 0.15, 0.98),
        r.town,
        RULES,
        r.layout,
      );
      r.warden.targetX = pos.x;
      r.warden.targetY = pos.y;
      r.warden.deployed = true;
      r.warden.lane = lane.id;
      event(r, "rally", { ...pos, lane: lane.id, mode });
      return record();
    }
    if (action.type === "fetch") {
      const wisp = r.wisps.find((x) => x.id === action.id);
      if (!wisp || r.warden.errand === wisp.id) return state;
      // The post is remembered, so the Warden goes back to it afterwards.
      if (!r.warden.errand)
        r.warden.post = { x: r.warden.targetX, y: r.warden.targetY };
      r.warden.errand = wisp.id;
      r.warden.targetX = wisp.x;
      r.warden.targetY = wisp.y;
      r.stats.orders++;
      event(r, "rally", { x: wisp.x, y: wisp.y, mode: "fetch" });
      return record();
    }
    if (action.type === "mend" && lane) {
      const cost = mendCost(r),
        hurt = mendable(r, lane.id);
      if (!hurt.length || r.glow < cost) return state;
      r.glow -= cost;
      r.tonight.mends = (r.tonight.mends || 0) + 1;
      for (const s of hurt) {
        s.building.hp = Math.min(maxHp(s.building, r), s.building.hp + MEND);
        event(r, "repair", { x: s.x, y: s.y });
      }
      return record();
    }
    if (action.type === "beckon") {
      const skip = beckonSkip(r);
      if (!skip) return state;
      for (const spawn of r.wave)
        if (!spawn.spawned)
          spawn.at = Math.round((spawn.at - skip) * 1000) / 1000;
      if (r.tonight.guest?.state === "coming")
        r.tonight.guest = {
          ...r.tonight.guest,
          at: Math.max(0, r.tonight.guest.at - skip),
        };
      r.tonight.early = (r.tonight.early || 0) + skip;
      event(r, "beckon");
      return record();
    }
    if (action.type === "burst" && lane && r.bursts > 0) {
      const targets = r.enemies.filter((e) => e.lane === lane.id && e.hp > 0);
      if (!targets.length) return state;
      r.bursts--;
      r.stats.bursts++;
      for (const enemy of targets) {
        if (enemy.warned && enemy.stun <= 0) {
          r.stats.interrupts++;
          event(r, "interrupt", {
            ...enemyPosition(r, enemy),
            lane: enemy.lane,
          });
        }
        enemy.warned = false;
        enemy.raid = null;
        enemy.detour = 0;
        surface(enemy);
        crack(r, enemy, 4);
        enemy.hp -=
          9 *
          (enemy.shell > 0 ? 0.35 : 1) *
          (beamOf(r)?.lane === enemy.lane ? BEAM.harm : 1);
        enemy.stun = Math.max(enemy.stun, 2 + (weather(r).daze || 0));
        enemy.progress = Math.max(0, enemy.progress - 0.12);
        enemy.windup = ENEMIES[enemy.type].interval;
        enemy.call = CALL;
        if (r.blessings.includes("kindle")) {
          enemy.burn = 3;
          enemy.burnRate = 4;
        }
      }
      if (r.blessings.includes("mend"))
        for (const s of r.slots)
          if (s.building && s.lane === lane.id)
            s.building.hp = Math.min(maxHp(s.building, r), s.building.hp + 18);
      event(r, "burst", { lane: lane.id });
      return record();
    }
  }
  return state;
}

// Glow kept back at dusk can mend a road in the middle of the night. Each time
// costs more, so it buys a moment rather than replacing the wall.
export const MEND = 20;
export function mendCost(r) {
  return 6 + 4 * (r.tonight?.mends || 0);
}
// Hives pay for every farm that is still there at dawn.
function hiveGlow(r) {
  return r.tonight.hives
    ? 7 * r.slots.filter((s) => s.building?.type === "farm").length
    : 0;
}
// A row of gardens nobody trampled.
function rowGlow(r) {
  return r.blessings.includes("orchard")
    ? 6 *
        r.slots.filter(
          ({ building: b }) => b?.type === "farm" && b.hp >= maxHp(b, r),
        ).length
    : 0;
}
export function mendable(r, lane) {
  if (r.challenge === "no-repairs") return [];
  return r.slots.filter(
    (s) =>
      s.lane === lane && s.building && s.building.hp < maxHp(s.building, r),
  );
}
// Calling the next group forward pays for the risk: 1 Glow per 4 seconds, at
// dawn. The gap must be worth closing, and the group still takes a moment.
export function beckonSkip(r) {
  if (r.phase !== "night" || r.rules !== RULES) return 0;
  const next = Math.min(
    ...r.wave.filter((e) => !e.spawned).map((e) => e.at),
    Infinity,
  );
  const skip = Math.round((next - r.waveTime - 1) * 20) / 20;
  return Number.isFinite(skip) && skip >= 2 ? skip : 0;
}
export function beckonGlow(r) {
  return Math.floor((r.tonight?.early || 0) / 4);
}
// Seconds between the Pale Mother's calls.
export const CALL = 9;
function busiest(r) {
  const load = mapLanes(r.town).map(
    (lane) => r.wave.filter((e) => e.lane === lane.id).length,
  );
  return load.indexOf(Math.max(...load));
}
// Where the two old wardens make their stand.
export function twinsPost(r) {
  const twins = r.tonight?.twins;
  return twins
    ? routePoint(mapLanes(r.town)[twins.lane], 0.56, r.town, RULES, r.layout)
    : null;
}
function strike(r, id) {
  r.bargains = [...(r.bargains || []), id];
  // What it changes about tonight is settled now, so the plan can show it.
  if (id === "company") r.wave = withCompany(r, r.wave);
  for (const { building } of r.slots)
    if (building) building.hp = Math.min(building.hp, maxHp(building, r));
}
function withCompany(r, wave) {
  if (!struck(r, "company") || wave.length > 100) return wave;
  const rng = randomSequence(r.seed + r.night * 2203 + 11);
  rng();
  const lane = Math.floor(rng() * mapLanes(r.town).length);
  return [
    ...wave,
    ...[0, 1, 2, 3].map((i) => ({
      id: `${r.night}-company-${i}`,
      type: "shade",
      lane,
      at: 9 + i * 1.5,
      assault: 1,
    })),
  ].sort((a, b) => a.at - b.at);
}
function welcome(r, id) {
  const { options, name } = VISITORS[r.visitor];
  if (!answers(r).includes(id) || r.glow < (options[id].cost || 0))
    return false;
  r.glow -= options[id].cost || 0;
  const heal = (n) => (r.heart = Math.min(maxHeart(r), r.heart + n));
  const effects = {
    hire: () =>
      r.slots.forEach((s) => {
        if (s.building) s.building.hp = maxHp(s.building, r);
      }),
    trade: () => (r.glow += 7),
    shelter: () => {
      r.glow += 24;
      const rng = randomSequence(r.seed + r.night * 1583 + 5);
      rng();
      const lane = Math.floor(rng() * mapLanes(r.town).length);
      r.wave = [
        ...r.wave,
        ...[0, 1, 2].map((i) => ({
          id: `${r.night}-guest-${i}`,
          type: "shade",
          lane,
          at: 11 + i * 2,
          assault: 1,
        })),
      ].sort((a, b) => a.at - b.at);
    },
    supper: () => heal(12),
    wick: () => (r.tonight.flare = true),
    sell: () => (r.glow += 9),
    arrows: () => (r.tonight.arrows = true),
    lesson: () => (r.glow += 6),
    wager: () => (r.tonight.wager = r.stats.damage),
    feed: () => (r.glow += 5),
    drill: () => (r.tonight.drill = true),
    story: () => heal(8),
    hives: () => (r.tonight.hives = true),
    honey: () => heal(25),
    oil: () => (r.tonight.oil = true),
    ladder: () => (r.glow += 7),
    stand: () => (r.tonight.twins = { lane: busiest(r), cooldown: 0 }),
    soup: () => (r.glow += 8),
    home: () => {
      const rank = wardenRank(r.stats.wardenKills);
      r.stats.wardenKills += 5;
      if (wardenRank(r.stats.wardenKills) > rank)
        tale(r, `Your Warden is now a ${RANKS[rank + 1].name}.`);
    },
    candle: () => heal(10),
    flare: () => {
      r.glow += 16;
      r.tonight.flare = -1;
    },
    polish: () => (r.tonight.polish = true),
    temper: () => {
      const b = storied(r)?.building;
      if (!b) return;
      const whole = b.hp / maxHp(b, r);
      b.craft = (b.craft || 0) + 1;
      b.hp = maxHp(b, r) * whole;
    },
    iron: () => (r.glow += 8),
    detour: () => {
      const lane = busiest(r);
      r.wave = r.wave
        .map((e) => (e.lane === lane ? { ...e, at: e.at + 8 } : e))
        .sort((a, b) => a.at - b.at);
    },
    sign: () => heal(10),
    butt: () => (r.tonight.goat = true),
    milk: () => heal(12),
    box: () => {
      const rng = randomSequence(r.seed + r.night * 977 + 13);
      rng();
      const found = Object.keys(BOX)[Math.floor(rng() * 4)];
      r.tonight.box = found;
      if (found === "candle") r.tonight.flare = true;
      if (found === "purse") r.glow += 24;
      if (found === "salve") heal(25);
      if (found === "nails") effects.hire();
    },
    carry: () => (r.glow += 6),
    refuse: () => {},
  };
  if (r.visitor === "stranger" && id !== "refuse") strike(r, id);
  else effects[id]();
  r.visitor = null;
  r.undo = null;
  event(r, "visitor", { choice: id });
  tale(r, `${name}. You chose: ${options[id].name.split(" · ")[0]}.`);
  return true;
}

export function enemyPosition(r, enemy) {
  const pos = routePoint(
    mapLanes(r.town)[enemy.lane],
    enemy.progress,
    r.town,
    r.rules || 2,
    r.layout,
  );
  const site = enemy.raid && r.slots.find((s) => s.id === enemy.raid);
  return site
    ? {
        x: pos.x + (site.x - pos.x) * enemy.detour,
        y: pos.y + (site.y - pos.y) * enemy.detour,
      }
    : pos;
}
function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function incident(r, type, lane, text) {
  if (
    type === "heart" &&
    r.incidents.some(
      (e) => e.type === type && e.lane === lane && e.night === r.night,
    )
  )
    return;
  r.incidents.push({ type, lane, night: r.night, time: r.time, text });
  if (r.incidents.length > 24) r.incidents.shift();
}

// A wisp is worth a detour, if the road can spare the Warden.
export const WISP_GLOW = 5;
export const WISP_TIME = 12;
const WISP_REACH = 0.05;
const WISP_DRIFT = 0.13;
// Loose light blows off the road, so it takes an order to bring it back. Its
// bearer settles which way it leans, and it comes to rest clear of the plots,
// where a finger can reach it.
const WINDS = [
  [1, 0],
  [0.7, 0.7],
  [0, 1],
  [-0.7, 0.7],
  [-1, 0],
  [-0.7, -0.7],
  [0, -1],
  [0.7, -0.7],
];
function drift(r, from, { id, lane }) {
  let n = lane;
  for (const c of id) n = (n * 31 + c.charCodeAt(0)) % 8;
  const spots = WINDS.map((_, i) => {
    const [dx, dy] = WINDS[(n + i) % 8];
    const x = clamp(from.x + dx * WISP_DRIFT, 0.08, 0.92);
    const y = clamp(from.y + dy * WISP_DRIFT, 0.1, 0.86);
    const room = Math.min(
      ...r.slots.map((slot) => distance(slot, { x, y })),
      ...r.wisps.map((wisp) => distance(wisp, { x, y })),
    );
    return { x, y, room };
  });
  const { x, y } =
    spots.find((spot) => spot.room >= 0.1) ||
    spots.reduce((a, b) => (b.room > a.room ? b : a));
  return { x, y };
}
// A story grows heavier from its second night to its last, and more so in the
// later towns. The first night is as it always was, while there is little built.
export function climb(r) {
  if (!(r.skies >= 18) || r.endless || r.road || r.scenario) return 0;
  const last = nightsOf(r);
  return (
    ((TOWNS[r.town].climb || 0) * TIERS[r.tier].climb * (r.night - 1)) /
    Math.max(1, last - 1)
  );
}
/** What one of these will have tonight, with everything counted. */
export const healthOf = (r, type) => Math.round(makeEnemy(r, { type }).maxHp);
function makeEnemy(r, spawn, progress = 0) {
  const def = ENEMIES[spawn.type];
  const extra = Math.max(0, storyNight(r) - TOWNS[r.town].nights);
  const hp =
    def.hp *
    roadMight(r) *
    (r.endless ? 1 + extra * 0.1 + Math.max(0, extra - 10) ** 1.5 * 0.12 : 1) *
    (r.scenario ? 1 : TOWNS[r.town].might) *
    (gentle(r) ? 0.75 : 1) *
    (def.boss && r.skies >= 2 ? TIERS[r.tier].crown : TIERS[r.tier].might) *
    (r.skies >= 8 && !r.scenario && !r.endless && r.night >= nightsOf(r) - 1
      ? TIERS[r.tier].late
      : 1) *
    (1 + climb(r) * (def.boss ? 0.6 : 1)) *
    (def.boss && struck(r, "crown") ? 1.3 : 1) *
    (def.boss && r.keepsakes.includes("antler") ? 1 / 1.2 : 1);
  return {
    ...spawn,
    hp,
    maxHp: hp,
    progress,
    windup: def.interval,
    stun: 0,
    burn: 0,
    burnRate: 0,
    raid: null,
    detour: 0,
    raided: false,
    enraged: false,
    warned: false,
    deaf: 0,
    call: CALL,
    dive: 0,
    dives: 0,
    shell: def.shell || 0,
  };
}
// What each raider leaves the road for.
const QUARRY = { runner: "farm", moth: "lantern" };
const HEAVY = ["brute", "king", "mother", "queen", "slag", "elder"];
// Two of the ridge's roads crack open; the seed says which. They burst in turn.
export const VENT = { every: 12, reach: 0.07, damage: 9, at: 0.445 };
export function ventsOf(r) {
  if (r.town !== "ridge" || !(r.skies >= 6) || r.scenario || r.layout)
    return [];
  const first = r.seed % 4,
    second = (first + 1 + (Math.floor(r.seed / 4) % 3)) % 4;
  return [first, second].map((lane, i) => ({
    lane,
    ...routePoint(mapLanes(r.town)[lane], VENT.at, r.town, RULES),
    next: 7 + i * 6,
  }));
}
// Seconds until this vent bursts, counting from any moment of the night.
export function ventIn(vent, time) {
  return time <= vent.next
    ? vent.next - time
    : (VENT.every - ((time - vent.next) % VENT.every)) % VENT.every;
}
// Twice a night the marsh comes over its own roads.
export const TIDE = { at: [14, 40], lasts: 10, reach: 0.28, toll: 8 };
export function tideOf(r) {
  if (r.town !== "marsh" || !(r.skies >= 7) || r.scenario) return null;
  const at = TIDE.at.find((t) => r.waveTime < t + TIDE.lasts);
  return at === undefined
    ? null
    : { in: Math.max(0, at - r.waveTime), up: r.waveTime >= at - 1e-8 };
}
// Farlight's beam rests on each road in turn. The seed says where it starts
// and which way it swings.
export const BEAM = { every: 7, slow: 0.5, harm: 1.25 };
export const LAMP = 14;
export function beamOf(r) {
  if (r.town !== "shore" || r.scenario) return null;
  const n = mapLanes(r.town).length,
    way = r.seed & 4 ? n - 1 : 1,
    turn = Math.floor(r.waveTime / BEAM.every + 1e-8);
  const road = (i) => ((r.seed % n) + i * way) % n;
  return {
    lane: road(turn),
    next: road(turn + 1),
    left: (turn + 1) * BEAM.every - r.waveTime,
  };
}
// Bramble keeps the mill, and comes out when something gets close to the fire.
export const DOG = {
  home: { x: 0.55, y: 0.63 },
  first: 9,
  rest: 18,
  hold: 3,
  near: 0.22,
  pace: 0.42,
};
export const hasDog = (r) => r.town === "meadow" && r.skies >= 9 && !r.scenario;
function runDog(r, positions) {
  if (!hasDog(r)) return;
  const dog = {
    ...(r.tonight.dog || { ...DOG.home, foe: null, hold: 0, rest: DOG.first }),
  };
  r.tonight.dog = dog;
  const go = (to, pace) => {
    const gap = distance(dog, to);
    const f = gap > 0 ? Math.min(1, (pace * STEP) / gap) : 0;
    dog.x += (to.x - dog.x) * f;
    dog.y += (to.y - dog.y) * f;
    return gap;
  };
  if (dog.hold > 0) {
    dog.hold = Math.max(0, dog.hold - STEP);
    const gone = !r.enemies.some((e) => e.id === dog.foe && e.hp > 0);
    if (dog.hold > 0 && !gone) return;
    Object.assign(dog, { hold: 0, foe: null, rest: DOG.rest });
    return;
  }
  const foe = r.enemies.find((e) => e.id === dog.foe && e.hp > 0);
  if (foe) {
    if (go(positions.get(foe.id), DOG.pace) > 0.035) return;
    dog.hold = DOG.hold;
    foe.stun = Math.max(foe.stun, DOG.hold);
    foe.warned = false;
    event(r, "bark", { x: dog.x, y: dog.y, lane: foe.lane, enemy: foe.id });
    return;
  }
  dog.foe = null;
  go(DOG.home, DOG.pace / 2);
  dog.rest = Math.max(0, dog.rest - STEP);
  if (dog.rest > 0) return;
  const close = r.enemies
    .filter(
      (e) =>
        e.hp > 0 &&
        e.stun <= 0 &&
        e.progress > DOG.near &&
        !HEAVY.includes(e.type),
    )
    .sort((a, b) => b.progress - a.progress)[0];
  if (close) dog.foe = close.id;
}
/** Whoever is out on the roads tonight. Nobody travels on a last night. */
export const traveller = (r) =>
  wayfarerOf(r, !r.endless && r.night >= nightsOf(r));
function arrive(r, guest) {
  guest.state = "home";
  r.glow += WAYFARER.glow;
  r.guests = [...(r.guests || []), guest.name];
  event(r, "guest", {
    ...routePoint(mapLanes(r.town)[guest.lane], 0.97, r.town, RULES, r.layout),
    lane: guest.lane,
    glow: WAYFARER.glow,
  });
  tale(r, `${guest.name}, ${guest.who}, came in from the road.`);
}
/** How far along somebody is who needs the Warden more than the road does. */
function companion(r, lane, threat) {
  const guest = r.tonight.guest;
  return r.skies >= 20 &&
    guest?.state === "walking" &&
    guest.lane === lane &&
    !(threat?.progress > 0.7)
    ? guest.progress
    : null;
}
function walkIn(r) {
  if (!r.tonight.guest || r.waveTime < r.tonight.guest.at) return;
  const guest = (r.tonight.guest = { ...r.tonight.guest });
  if (guest.state === "coming") {
    guest.state = "walking";
    event(r, "setout", { lane: guest.lane });
  }
  if (guest.state !== "walking") return;
  const lane = mapLanes(r.town)[guest.lane];
  const at = routePoint(lane, guest.progress, r.town, RULES, r.layout);
  const beside = distance(r.warden, at) < WAYFARER.escort;
  const road = r.enemies.filter(
    (e) => e.hp > 0 && e.lane === guest.lane && !e.raid && !(e.dive > 0),
  );
  // A newcomer gets a few steps in before anything notices them.
  const scare =
    !(r.skies >= 20 && guest.progress < WAYFARER.unseen) &&
    !beside &&
    road.some(
      (e) =>
        e.stun <= 0 && Math.abs(e.progress - guest.progress) < WAYFARER.reach,
    );
  if (scare && guest.fear === 0)
    event(r, "fright", { ...at, lane: guest.lane });
  guest.fear = scare ? guest.fear + STEP : Math.max(0, guest.fear - STEP / 2);
  if (guest.fear >= WAYFARER.nerve) {
    guest.state = "hidden";
    event(r, "hidden", { ...at, lane: guest.lane });
    tale(r, `${guest.name} left the road, and hid until morning elsewhere.`);
    return;
  }
  const blocked =
    !beside &&
    road.some(
      (e) =>
        e.progress > guest.progress &&
        e.progress - guest.progress < WAYFARER.wary,
    );
  guest.waiting = blocked || scare;
  if (!guest.waiting)
    guest.progress += (beside ? WAYFARER.hurry : WAYFARER.pace) * STEP;
  if (guest.progress >= 0.97) arrive(r, guest);
}
/** The guest book, with everyone this vigil brought in. */
function signedIn(state, r) {
  const guestbook = { ...state.guestbook };
  for (const name of r.guests || [])
    guestbook[name] = (guestbook[name] || 0) + 1;
  return guestbook;
}
// Seconds the Drowned Queen stays under, and what each blow does to a crust.
export const DIVE = 5;
const CRACKS = { warden: 1, twins: 1, thorns: 2 };
const BELL_CRACK = 3;
// How far the wide arc carries, and the light he brings himself.
const ARC = 0.08;
const PYRE = { reach: 0.11, damage: 25 };
const OWN_LAMP = { building: { branch: null, craft: 0 } };
function crack(r, enemy, n) {
  if (!(enemy.shell > 0)) return;
  enemy.shell = Math.max(0, enemy.shell - n);
  if (enemy.shell > 0) return;
  enemy.enraged = true;
  enemy.stun = Math.max(enemy.stun, 2);
  event(r, "crack", { ...enemyPosition(r, enemy), lane: enemy.lane });
  tale(r, "The crust splits, and light pours out. It is hurrying now.");
}
function surface(enemy) {
  if (enemy.dive > 0) enemy.dive = 0;
}

// Lanterns go dark around a snuffer, and light again when it falls or falters.
function putOut(r, lanterns, positions) {
  const thieves = r.enemies.filter(
    (e) => e.type === "snuffer" && e.hp > 0 && e.stun <= 0,
  );
  const was = r.tonight.dark;
  if (!thieves.length && !was) return;
  const dark = lanterns
    .filter(
      (s) =>
        s.building &&
        thieves.some((e) => distance(s, positions.get(e.id)) < SNUFF),
    )
    .map((s) => s.id);
  for (const s of lanterns)
    if (s.building && dark.includes(s.id) !== Boolean(was?.includes(s.id)))
      event(r, dark.includes(s.id) ? "snuff" : "relight", { x: s.x, y: s.y });
  r.tonight.dark = dark;
}

function simulate(r) {
  r.time = Math.round((r.time + STEP) * 1000) / 1000;
  r.waveTime = Math.round((r.waveTime + STEP) * 1000) / 1000;
  for (const spawn of r.wave)
    if (!spawn.spawned && spawn.at <= r.waveTime + 1e-8) {
      spawn.spawned = true;
      event(r, "approach", { lane: spawn.lane, enemyType: spawn.type });
      if (spawn.assault > r.assault) {
        r.assault = spawn.assault;
        event(r, "assault", { assault: r.assault });
      }
      r.enemies.push(makeEnemy(r, spawn));
    }
  const sky = weather(r);
  const w = r.warden;
  for (const wisp of r.wisps) wisp.ttl -= STEP;
  r.wisps = r.wisps.filter((wisp) => {
    if (distance(w, wisp) >= WISP_REACH) return wisp.ttl > 1e-8;
    r.glow += WISP_GLOW;
    if (r.blessings.includes("stride"))
      r.heart = Math.min(maxHeart(r), r.heart + 2);
    event(r, "wisp", { x: wisp.x, y: wisp.y, glow: WISP_GLOW });
    return false;
  });
  if (w.errand && !r.wisps.some((wisp) => wisp.id === w.errand)) {
    w.errand = null;
    w.targetX = w.post.x;
    w.targetY = w.post.y;
  }
  if (w.deployed && w.mode === "guard" && !w.errand) {
    const threat = r.enemies
      .filter((e) => e.hp > 0 && e.lane === w.lane)
      .sort((a, b) => b.progress - a.progress)[0];
    const beside = companion(r, w.lane, threat);
    const pos = beside
      ? routePoint(mapLanes(r.town)[w.lane], beside, r.town, RULES, r.layout)
      : threat
        ? enemyPosition(r, threat)
        : routePoint(mapLanes(r.town)[w.lane], 0.38, r.town, RULES, r.layout);
    w.targetX = pos.x;
    w.targetY = pos.y;
  }
  const dist = distance(w, { x: w.targetX, y: w.targetY });
  const lanterns = r.slots.filter((s) => s.building?.type === "lantern");
  const litBy = (point) =>
    lanterns.find(
      (s) =>
        s.building &&
        !r.tonight.dark?.includes(s.id) &&
        distance(s, point) <= buildingRange(s.building, r),
    );
  const learned = (id) => r.blessings.includes(id);
  const cold =
    r.town === "frost" &&
    distance(w, { x: 0.5, y: 0.5 }) > 0.16 &&
    !learned("lamp") &&
    !litBy(w);
  const travel =
    0.19 *
    STEP *
    (r.kit === "ranger" ? 1.4 : 1) *
    (r.keepsakes.includes("whistle") ? 1.2 : 1) *
    (learned("stride") ? 1.6 : 1) *
    (cold ? 0.75 : 1);
  if (dist > 0) {
    const f = Math.min(1, travel / dist);
    if (footing(r, "stride")) w.run = (w.run || 0) + f * dist;
    w.x += (w.targetX - w.x) * f;
    w.y += (w.targetY - w.y) * f;
  }
  if (footing(r, "stand")) {
    // Leaning after a foe is still standing; following one is not.
    if (w.spot && distance(w, w.spot) < FOOTING.lean) w.still += STEP;
    else {
      w.spot = { x: w.x, y: w.y };
      w.still = 0;
    }
  }
  if (w.orderPending && dist < 0.075) {
    w.orderPending = false;
    event(r, "arrive", { x: w.x, y: w.y, lane: w.lane });
  }
  const positions = new Map(r.enemies.map((e) => [e.id, enemyPosition(r, e)]));
  putOut(r, lanterns, positions);
  const beam = beamOf(r);
  const hurt = (enemy, damage, source, from, by) => {
    if (enemy.hp <= 0 || enemy.dive > 0) return;
    if (CRACKS[source]) crack(r, enemy, CRACKS[source]);
    enemy.hp -=
      damage *
      (enemy.shell > 0 ? 0.35 : 1) *
      (beam?.lane === enemy.lane ? BEAM.harm : 1);
    event(r, "hit", {
      source,
      from,
      to: positions.get(enemy.id),
      enemy: enemy.id,
    });
    if (enemy.hp <= 0 && by) renown(r, by, 1, 0);
    if (enemy.hp <= 0 && source === "bees" && learned("nectar")) r.glow += 2;
    if (enemy.hp <= 0 && source === "warden") {
      const rank = wardenRank(r.stats.wardenKills++);
      if (wardenRank(r.stats.wardenKills) > rank) {
        event(r, "rank", { x: r.warden.x, y: r.warden.y, rank: rank + 1 });
        tale(r, `Your Warden is now a ${RANKS[rank + 1].name}.`);
      }
      if (learned("fed") && r.stats.wardenKills % 8 === 0) {
        r.bursts++;
        event(r, "rekindle", { x: r.warden.x, y: r.warden.y });
      }
    }
  };
  // Damage occurs at arrival, matching the displayed flight of the bolt.
  for (const shot of r.projectiles) {
    shot.ttl -= STEP;
    if (shot.ttl > 1e-8) continue;
    const target = r.enemies.find((e) => e.id === shot.target && e.hp > 0);
    if (target) {
      const by = r.slots.find(
        (s) => s.x === shot.from.x && s.y === shot.from.y,
      );
      hurt(target, shot.damage, "tower", shot.from, by);
    }
  }
  r.projectiles = r.projectiles.filter((shot) => shot.ttl > 1e-8);
  if (r.blessings.includes("mortar"))
    for (const { building } of r.slots)
      if (building?.type === "wall")
        building.hp = Math.min(maxHp(building, r), building.hp + 1.2 * STEP);
  for (const slot of r.slots) toll(r, slot, positions, hurt);
  const tide = tideOf(r);
  if (tide?.up && TIDE.at.some((at) => Math.abs(r.waveTime - at) < STEP / 2)) {
    event(r, "tide", { x: 0.5, y: 0.5 });
    // It wears at what stands there, but never carries it off.
    for (const { building, index } of r.slots)
      if (building && index === 0)
        building.hp = Math.max(1, building.hp - TIDE.toll);
  }
  for (const vent of ventsOf(r)) {
    const since = r.waveTime - vent.next;
    if (since < -1e-8 || Math.round(since / STEP) % (VENT.every / STEP))
      continue;
    event(r, "vent", { x: vent.x, y: vent.y, lane: vent.lane });
    for (const enemy of r.enemies)
      if (distance(vent, positions.get(enemy.id)) < VENT.reach)
        hurt(enemy, VENT.damage, "vent", { x: vent.x, y: vent.y });
  }
  runDog(r, positions);
  walkIn(r);
  // Auras belong to whoever stands and is not stunned.
  const near = (type, enemy) =>
    r.enemies.some(
      (e) =>
        e.type === type &&
        e !== enemy &&
        e.hp > 0 &&
        e.stun <= 0 &&
        distance(positions.get(e.id), positions.get(enemy.id)) < AURA,
    );
  for (const slot of r.slots) {
    const b = slot.building;
    if (b?.type !== "tower") continue;
    b.cooldown = Math.max(0, b.cooldown - STEP);
    if (b.cooldown > 1e-8) continue;
    const range = buildingRange(b, r, slot);
    const prefer = { strong: (e) => e.hp, weak: (e) => -e.hp }[b.aim];
    const targets = r.enemies
      .filter(
        (e) =>
          e.hp > 0 &&
          !(e.dive > 0) &&
          distance(slot, positions.get(e.id)) <= range,
      )
      .sort(
        (a, b) =>
          (prefer ? prefer(b) - prefer(a) : 0) || b.progress - a.progress,
      );
    if (!targets.length) continue;
    for (const enemy of targets.slice(0, b.branch === "volley" ? 3 : 1)) {
      const mist =
        near("mist", enemy) || (enemy.type === "mist" && enemy.stun <= 0);
      const damage =
        (b.branch === "pierce" ? 10 : BUILDINGS.tower.damage) *
          (1 + CRAFT.tower.damage * (b.craft || 0)) *
          (learned("bright") && litBy(slot) ? 1.35 : 1) *
          (struck(r, "thin") ? 1.3 : 1) *
          (mist && b.branch !== "pierce" ? 0.65 : 1) +
        (r.tonight.polish ? 2 : 0);
      const from = { x: slot.x, y: slot.y };
      r.projectiles.push({ target: enemy.id, damage, from, ttl: 0.15 });
      event(r, "shot", {
        source: "tower",
        from,
        to: positions.get(enemy.id),
        enemy: enemy.id,
      });
    }
    b.cooldown =
      BUILDINGS.tower.interval *
      (r.blessings.includes("watch") ? 0.8 : 1) *
      (r.tonight.arrows ? 0.7 : 1) *
      (gains(r, slot, "called") ? 0.88 : 1) *
      (sky.haste || 1);
  }
  w.cooldown = Math.max(0, w.cooldown - STEP);
  const threats = r.enemies
    .filter(
      (e) =>
        e.hp > 0 &&
        !(e.dive > 0) &&
        distance(w, positions.get(e.id)) < wardenReach(r),
    )
    .sort((a, b) => b.progress - a.progress);
  w.targetEnemy = w.deployed ? (threats[0]?.id ?? null) : null;
  if (w.deployed && w.cooldown < 1e-8 && threats.length) {
    const lamp = litBy(w) || (learned("lamp") && OWN_LAMP),
      damage = wardenDamage(r, lamp);
    hurt(threats[0], damage, "warden", { x: w.x, y: w.y });
    if (lamp && r.blessings.includes("chain") && threats[1])
      hurt(threats[1], damage, "warden", { x: w.x, y: w.y });
    if (learned("arc")) {
      const heart = positions.get(threats[0].id);
      for (const enemy of r.enemies)
        if (
          enemy !== threats[0] &&
          distance(heart, positions.get(enemy.id)) < ARC
        )
          hurt(enemy, damage * 0.4, "warden", heart);
    }
    if (running(r)) event(r, "charge", { ...positions.get(threats[0].id) });
    if (footing(r, "stride")) w.run = 0;
    w.cooldown = r.blessings.includes("steady") ? 0.85 : 1.1;
  }
  const post = twinsPost(r);
  if (post) {
    const twins = { ...r.tonight.twins };
    twins.cooldown = Math.max(0, twins.cooldown - STEP);
    const foe =
      twins.cooldown < 1e-8 &&
      r.enemies
        .filter(
          (e) =>
            e.hp > 0 &&
            !(e.dive > 0) &&
            distance(post, positions.get(e.id)) < 0.12,
        )
        .sort((a, b) => b.progress - a.progress)[0];
    if (foe) {
      hurt(foe, 5, "twins", post);
      twins.cooldown = 0.9;
    }
    r.tonight.twins = twins;
  }
  const { held, backs, soon } = keepWatch(r, positions, hurt);
  const sticky = swarm(r, positions, hurt);
  const born = [];
  for (const enemy of r.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.burn > 0) {
      enemy.hp -= STEP * enemy.burnRate;
      enemy.burn = Math.max(0, enemy.burn - STEP);
      if (enemy.hp <= 0) continue;
    }
    if (r.blessings.includes("sear") && litBy(positions.get(enemy.id))) {
      enemy.hp -= 1.5 * STEP;
      if (enemy.hp <= 0) continue;
    }
    enemy.deaf = Math.max(0, enemy.deaf - STEP);
    if (
      enemy.type === "king" &&
      !enemy.enraged &&
      enemy.hp <= enemy.maxHp * 0.5
    ) {
      enemy.enraged = true;
      event(r, "enrage", { ...positions.get(enemy.id), lane: enemy.lane });
      tale(r, "The crown breaks. The Antlered King quickens his heavy strike.");
    }
    if (
      enemy.type === "queen" &&
      enemy.dives < 3 &&
      enemy.hp <= enemy.maxHp * (0.75 - enemy.dives * 0.25)
    ) {
      enemy.dives++;
      enemy.dive = DIVE;
      enemy.stun = 0;
      enemy.warned = false;
      event(r, "dive", { ...positions.get(enemy.id), lane: enemy.lane });
    }
    if (enemy.dive > 0) {
      enemy.dive = Math.max(0, enemy.dive - STEP);
      if (enemy.dive === 0)
        event(r, "rise", { ...positions.get(enemy.id), lane: enemy.lane });
    }
    if (enemy.stun > 0) {
      enemy.stun = Math.max(0, enemy.stun - STEP);
      continue;
    }
    const def = ENEMIES[enemy.type],
      angry = enemy.type === "king" && enemy.enraged,
      interval = def.interval * (angry ? 0.72 : 1),
      damage = Math.round(
        (def.damage + (angry ? 4 : 0)) * (r.tier >= 3 ? 1.25 : 1),
      );
    if (enemy.type === "mother") {
      enemy.call -= STEP;
      if (enemy.call <= 1e-8) {
        enemy.call = CALL;
        if (r.enemies.filter((e) => e.type === "moth").length < 8) {
          for (const side of [0, 1])
            born.push(
              makeEnemy(
                r,
                {
                  id: `${enemy.id}c${++r.calls}`,
                  type: "moth",
                  lane: enemy.lane,
                  at: r.waveTime,
                  assault: r.assault,
                  spawned: true,
                },
                clamp(enemy.progress - 0.03 + side * 0.05, 0, 1),
              ),
            );
          event(r, "call", { ...positions.get(enemy.id), lane: enemy.lane });
        }
      }
    }
    if (enemy.type === "elder") {
      enemy.call -= STEP;
      if (enemy.call <= 1e-8) {
        enemy.call = CALL;
        for (const other of r.enemies)
          if (other.hp > 0 && other.lane === enemy.lane)
            other.hp = Math.min(other.maxHp, other.hp + LAMP);
        event(r, "lamp", { ...positions.get(enemy.id), lane: enemy.lane });
      }
    }
    if (enemy.progress >= 1) surface(enemy);
    const keeper = held.get(enemy.id);
    let target = null;
    if (keeper) {
      // Whoever is held fights the one holding them.
    } else if (enemy.raid) {
      const site = r.slots.find((s) => s.id === enemy.raid);
      const length = Math.max(
        0.01,
        distance(
          site,
          routePoint(
            mapLanes(r.town)[enemy.lane],
            enemy.progress,
            r.town,
            RULES,
            r.layout,
          ),
        ),
      );
      enemy.detour = Math.max(
        0,
        Math.min(
          1,
          enemy.detour +
            ((site.building?.type === QUARRY[enemy.type] ? 1 : -1) *
              0.065 *
              STEP) /
              length,
        ),
      );
      if (!site.building && enemy.detour === 0) {
        enemy.raid = null;
        enemy.raided = true;
        enemy.windup = interval;
        continue;
      }
      if (enemy.detour < 1 || site.building?.type !== QUARRY[enemy.type])
        continue;
      target = site;
    } else {
      const flies = enemy.type === "moth",
        under = enemy.dive > 0;
      const wall = r.slots
        .filter(
          (s) =>
            !flies &&
            !under &&
            s.lane === enemy.lane &&
            s.building?.type === "wall" &&
            s.progress >= enemy.progress - 0.005,
        )
        .sort((a, b) => a.progress - b.progress)[0];
      const farm =
        QUARRY[enemy.type] && !enemy.raided
          ? r.slots
              .filter(
                (s) =>
                  s.lane === enemy.lane &&
                  s.building?.type === QUARRY[enemy.type] &&
                  s.progress >= enemy.progress - 0.005 &&
                  (!wall || s.progress < wall.progress),
              )
              .sort((a, b) => a.progress - b.progress)[0]
          : null;
      const endpoint = farm?.progress ?? wall?.progress ?? 1;
      if (enemy.progress < endpoint - 1e-8) {
        const lamp = litBy(positions.get(enemy.id));
        enemy.progress = Math.min(
          endpoint,
          enemy.progress +
            def.speed *
              STEP *
              (0.405 / routeLength(r.town, enemy.lane, r.layout)) *
              (lamp ? (lamp.building.branch === "reach" ? 0.5 : 0.7) : 1) *
              (tide?.up && !flies && !under && enemy.progress < TIDE.reach
                ? 0.5
                : 1) *
              (beam?.lane === enemy.lane ? BEAM.slow : 1) *
              (learned("stand") &&
              w.deployed &&
              distance(w, positions.get(enemy.id)) < wardenReach(r)
                ? 0.75
                : 1) *
              (sticky.has(enemy.id) ? 0.65 : 1) *
              (struck(r, "quick") ? 1.12 : 1) *
              (near("herald", enemy) ? 1.45 : 1) *
              (under ? 1.4 : 1) *
              (enemy.type === "slag" && enemy.enraged ? 1.35 : 1) *
              (sky.pace && !(flies && sky.pace < 1) ? sky.pace : 1),
        );
        enemy.windup = interval;
        enemy.warned = false;
        continue;
      }
      if (farm) {
        enemy.raid = farm.id;
        enemy.detour = 0;
        r.stats.raids++;
        event(r, "raid", {
          lane: enemy.lane,
          ...positions.get(enemy.id),
          site: farm.id,
        });
        continue;
      }
      target = wall;
    }
    enemy.windup -= STEP;
    if (HEAVY.includes(enemy.type) && enemy.windup <= 1.1 && !enemy.warned) {
      enemy.warned = true;
      event(r, "windup", {
        ...positions.get(enemy.id),
        lane: enemy.lane,
        enemy: enemy.id,
      });
    }
    if (enemy.windup > 1e-8) continue;
    enemy.windup = interval;
    enemy.warned = false;
    if (keeper) {
      if (keeper.hp <= 0) continue;
      keeper.hp -= backs.has(keeper) ? Math.ceil((damage * 2) / 3) : damage;
      event(r, "bite", {
        x: keeper.x,
        y: keeper.y,
        damage,
        material: "watch",
        lane: enemy.lane,
      });
      if (keeper.hp <= 0) {
        keeper.rest = Math.max(
          1,
          (learned("muster") ? 4 : WATCH_REST) - (soon.has(keeper) ? 4 : 0),
        );
        event(r, "fallback", { x: keeper.x, y: keeper.y, lane: enemy.lane });
      }
    } else if (target) {
      target.building.hp -= damage;
      if (target.building.hp > 0) renown(r, target, 0, damage);
      event(r, "bite", {
        x: target.x,
        y: target.y,
        damage,
        material: target.building.type,
        lane: enemy.lane,
      });
      if (r.tonight.goat && target.building.type === "wall")
        hurt(enemy, 3, "goat", { x: target.x, y: target.y }, target);
      if (target.building.branch === "thorns") {
        hurt(enemy, 4, "thorns", { x: target.x, y: target.y }, target);
        enemy.stun = 0.6;
      }
      if (target.building.hp <= 0) {
        const name =
          target.building.name || BUILDINGS[target.building.type].name;
        if (r.blessings.includes("salvage"))
          r.glow += Math.floor(BUILDINGS[target.building.type].cost / 2);
        r.ruins = r.ruins.filter((x) => x.slot !== target.id);
        r.ruins.push({ slot: target.id, type: target.building.type });
        target.building = null;
        r.stats.lost++;
        event(r, "fall", { x: target.x, y: target.y, lane: enemy.lane });
        if (learned("pyre"))
          for (const other of r.enemies)
            if (distance(target, positions.get(other.id)) < PYRE.reach)
              hurt(other, PYRE.damage, "pyre", { x: target.x, y: target.y });
        r.lastLoss = `${name} fell on ${mapLanes(r.town)[enemy.lane].name}.`;
        tale(r, r.lastLoss);
        incident(r, "fall", enemy.lane, r.lastLoss);
      }
    } else {
      const loss = r.keepsakes.includes("quilt")
        ? Math.max(1, damage - 2)
        : damage;
      r.heart = Math.max(0, r.heart - loss);
      r.stats.damage += loss;
      r.lastLoss = `${def.name} reached the Hearth along ${mapLanes(r.town)[enemy.lane].name}.`;
      event(r, "heart", { damage: loss, lane: enemy.lane });
      incident(r, "heart", enemy.lane, r.lastLoss);
      if (r.heart <= 0) {
        r.phase = "lost";
        tale(r, r.lastLoss);
        event(r, "lost");
        break;
      }
      if (r.heart < 40 && r.blessings.includes("last") && !r.lastLight) {
        r.lastLight = true;
        for (const e of r.enemies) {
          e.stun = 4;
          e.warned = false;
          e.raid = null;
          e.detour = 0;
          e.progress = Math.max(0, e.progress - 0.2);
          e.windup = ENEMIES[e.type].interval;
        }
        event(r, "lastlight", { lane: enemy.lane });
        tale(r, "The last light flares, and the dark is thrown back.");
      }
    }
  }
  for (const enemy of r.enemies)
    if (enemy.hp <= 0) {
      r.stats.kills++;
      r.felled[enemy.type] = (r.felled[enemy.type] || 0) + 1;
      event(r, "banish", positions.get(enemy.id));
      if (struck(r, "crown") && ENEMIES[enemy.type].boss) r.glow += 60;
      if (enemy.wisp && r.skies >= 5) {
        const { x, y } = drift(r, positions.get(enemy.id), enemy);
        r.wisps.push({ id: enemy.id, x, y, ttl: WISP_TIME });
        event(r, "drop", { x, y, lane: enemy.lane });
      }
      if (enemy.type === "brood") {
        for (let i = 0; i < 3; i++)
          born.push(
            makeEnemy(
              r,
              {
                id: `${enemy.id}h${i}`,
                type: "husk",
                lane: enemy.lane,
                at: r.waveTime,
                assault: r.assault,
                spawned: true,
              },
              Math.max(0, enemy.progress - i * 0.035),
            ),
          );
        event(r, "split", { ...positions.get(enemy.id), lane: enemy.lane });
      }
    }
  r.enemies = [...r.enemies.filter((e) => e.hp > 0), ...born];
  if (r.phase !== "night") return;
  if (r.wave.every((e) => e.spawned) && r.enemies.length === 0) {
    // With the roads clear, nothing stops them coming the rest of the way.
    if (["coming", "walking"].includes(r.tonight.guest?.state))
      arrive(r, (r.tonight.guest = { ...r.tonight.guest }));
    r.completed++;
    r.dawnReport = {
      night: r.night,
      income:
        !r.endless && r.completed >= nightsOf(r)
          ? 0
          : dawnIncome(r) + beckonGlow(r) + hiveGlow(r) + rowGlow(r),
      farms: r.slots
        .filter((s) => s.building?.type === "farm")
        .reduce((sum, s) => sum + plotIncome(r, s), 0),
      kills: r.stats.kills - (r.nightStart?.kills || 0),
      lost: r.stats.lost - (r.nightStart?.lost || 0),
      damage: r.stats.damage - (r.nightStart?.damage || 0),
      standing: r.slots.filter((s) => s.building).length,
      interrupts: r.stats.interrupts - (r.nightStart?.interrupts || 0),
      raids: r.stats.raids - (r.nightStart?.raids || 0),
    };
    if (r.tonight.guest) {
      const { name, state } = r.tonight.guest;
      r.dawnReport.guest = { name, home: state === "home" };
    }
    r.waveHistory.push({ night: r.night, heart: r.heart, seconds: r.waveTime });
    if (r.scenario || (!r.endless && r.completed >= nightsOf(r))) {
      r.phase = "won";
      event(r, "won");
      tale(r, "The beacon is whole. The village will see another spring.");
      return;
    }
    r.glow += dawnIncome(r) + beckonGlow(r) + hiveGlow(r) + rowGlow(r);
    if (r.tonight.wager === r.stats.damage) {
      r.glow += 28;
      tale(r, "The crow returns, and leaves two coins and then some.");
    }
    r.tonight = {};
    const supplyLanes = new Set(
      r.slots
        .filter((s) => s.building?.branch === "supplies")
        .map((s) => s.lane),
    );
    for (const slot of r.slots)
      if (slot.building)
        slot.building.hp = Math.min(
          maxHp(slot.building, r),
          slot.building.hp +
            (supplyLanes.has(slot.lane) ? 16 : 0) +
            (r.blessings.includes("shelter") ? 10 : 0),
        );
    r.wisps = [];
    r.warden.errand = null;
    r.night++;
    r.phase = "day";
    r.undo = null;
    r.wave = withCompany(
      r,
      makeWave(
        r.town,
        storyNight(r),
        r.seed,
        r.skies >= 2 ? stirring(r) : 0,
        Number(r.skies || 0),
        wanders(r),
      ),
    );
    if (struck(r, "dim")) r.heart = Math.min(maxHeart(r), r.heart + 16);
    const learned = r.road || r.completed % 2 ? teachings(r) : [];
    r.offers =
      learned.length || (r.completed % 2 && !r.road)
        ? learned
        : blessingOffers(r);
    r.visitor = visitorAt(r);
    event(r, "dawn");
    tale(
      r,
      `Dawn ${r.completed}. The beacon grows brighter. Your next budget is ready.`,
    );
  }
}

// Past its story, an endless watch meets strays on any tier.
function stirring(r) {
  if (r.road) return r.road.leg >> 1;
  return Math.max(r.tier, r.night > TOWNS[r.town].nights ? 1 : 0);
}
// Watchfolk wait on the road beside their lodge, one on each side of it.
export const WATCH_REST = 10;
export function watchHp(building, kit) {
  return (
    18 + (kit === "captain" ? 10 : 0) + CRAFT.lodge.hp * (building.craft || 0)
  );
}
function watchPost(r, slot, i) {
  return enemyPosition(r, {
    lane: slot.lane,
    progress: Math.min(1, slot.progress + 0.02 + i * 0.045),
  });
}
// Returns who is held, so that an enemy stops for the one in front of it.
function keepWatch(r, positions, hurt) {
  const held = new Map();
  const muster = r.blessings.includes("muster");
  const backs = new Set(),
    soon = new Set();
  for (const slot of r.slots) {
    const b = slot.building;
    if (!b?.watch) continue;
    const range = buildingRange(b, r);
    const strike =
      (b.branch === "spears" ? 7 : 3) +
      (muster ? 3 : 0) +
      (gains(r, slot, "window") ? 1 : 0);
    if (gains(r, slot, "backs")) b.watch.forEach((one) => backs.add(one));
    if (gains(r, slot, "stroke")) b.watch.forEach((one) => soon.add(one));
    b.watch.forEach((one, i) => {
      const home = watchPost(r, slot, i);
      one.cooldown = Math.max(0, one.cooldown - STEP);
      if (one.rest > 0) {
        one.foe = null;
        one.rest = Math.max(0, one.rest - STEP);
        if (one.rest === 0) Object.assign(one, home, { hp: watchHp(b, r.kit) });
        return;
      }
      const open = (e) =>
        e &&
        e.hp > 0 &&
        e.lane === slot.lane &&
        e.type !== "moth" &&
        !e.raid &&
        !(e.dive > 0) &&
        !held.has(e.id) &&
        distance(slot, positions.get(e.id)) <= range;
      let foe = r.enemies.find((e) => e.id === one.foe);
      if (!open(foe))
        foe = r.enemies.filter(open).sort((x, y) => y.progress - x.progress)[0];
      one.foe = foe?.id ?? null;
      const goal = foe ? positions.get(foe.id) : home;
      const gap = distance(one, goal),
        reach = foe ? 0.032 : 0;
      if (gap > reach) {
        const f = Math.min(1, (0.13 * STEP) / gap, (gap - reach) / gap);
        one.x += (goal.x - one.x) * f;
        one.y += (goal.y - one.y) * f;
      }
      if (foe && distance(one, goal) <= reach + 1e-6) {
        held.set(foe.id, one);
        if (one.cooldown < 1e-8) {
          const from = { x: one.x, y: one.y };
          hurt(foe, strike, "watch", from, slot);
          one.cooldown = 1;
        }
      } else if (!foe && b.branch === "carpenters") {
        const worn = r.slots
          .filter(
            (s) =>
              s.lane === slot.lane &&
              s.building &&
              s.building.hp < maxHp(s.building, r),
          )
          .sort((x, y) => x.building.hp - y.building.hp)[0];
        if (worn)
          worn.building.hp = Math.min(
            maxHp(worn.building, r),
            worn.building.hp + 2 * STEP,
          );
      }
    });
  }
  return { held, backs, soon };
}
// Bees chase one enemy each, past the reach of their skep, until it falls or
// goes under water. Returns whoever is walking with honey on its feet.
function swarm(r, positions, hurt) {
  const sticky = new Set(),
    taken = new Set();
  // A swarm already on somebody keeps them, whichever skep comes first.
  if (r.skies >= 14)
    for (const { building } of r.slots)
      if (building?.swarm?.foe) taken.add(building.swarm.foe);
  for (const slot of r.slots) {
    const b = slot.building,
      bees = b?.swarm;
    if (!bees) continue;
    if (r.skies >= 14) taken.delete(bees.foe);
    const open = (e) =>
      e && e.hp > 0 && !(e.dive > 0) && !taken.has(e.id) && positions.has(e.id);
    let foe = r.enemies.find((e) => e.id === bees.foe);
    if (!open(foe))
      foe = r.enemies
        .filter(
          (e) =>
            open(e) &&
            distance(slot, positions.get(e.id)) <= buildingRange(b, r),
        )
        .sort((x, y) => y.hp - x.hp)[0];
    bees.foe = foe?.id ?? null;
    if (foe) taken.add(foe.id);
    const goal = foe ? positions.get(foe.id) : slot;
    const gap = distance(bees, goal);
    const f = gap > 0 ? Math.min(1, (0.2 * STEP) / gap) : 0;
    bees.x += (goal.x - bees.x) * f;
    bees.y += (goal.y - bees.y) * f;
    bees.cooldown = Math.max(0, bees.cooldown - STEP);
    if (!foe || distance(bees, goal) > 0.02) continue;
    if (b.branch === "honey") sticky.add(foe.id);
    if (bees.cooldown > 1e-8) continue;
    hurt(
      foe,
      (b.branch === "queen" ? 4 : 2) + CRAFT.skep.sting * (b.craft || 0),
      "bees",
      { x: bees.x, y: bees.y },
      slot,
    );
    bees.cooldown = 1;
  }
  return sticky;
}
function toll(r, slot, positions, hurt) {
  const b = slot.building;
  if (b?.type !== "bell") return;
  b.cooldown = Math.max(0, b.cooldown - STEP);
  if (b.cooldown > 1e-8) return;
  const range = buildingRange(b, r);
  const heard = r.enemies.filter(
    (e) => e.hp > 0 && distance(slot, positions.get(e.id)) <= range,
  );
  if (!heard.some((e) => e.deaf <= 0)) return;
  b.cooldown =
    (weather(r).tolls || BUILDINGS.bell.interval) -
    CRAFT.bell.haste * (b.craft || 0) -
    (r.blessings.includes("echo") ? 2 : 0);
  for (const enemy of heard) {
    if (enemy.deaf <= 0) {
      surface(enemy);
      crack(r, enemy, BELL_CRACK);
    }
    const strike = (b.branch === "toll" ? 5 : 0) + (r.tonight.polish ? 2 : 0);
    if (strike) hurt(enemy, strike, "bell", { x: slot.x, y: slot.y }, slot);
    if (enemy.deaf > 0 || enemy.hp <= 0) continue;
    if (enemy.warned) {
      r.stats.interrupts++;
      event(r, "interrupt", {
        ...positions.get(enemy.id),
        lane: enemy.lane,
      });
    }
    enemy.warned = false;
    enemy.windup = ENEMIES[enemy.type].interval;
    enemy.call = CALL;
    enemy.stun = Math.max(enemy.stun, r.blessings.includes("echo") ? 2 : 1.2);
    enemy.deaf = 6.2;
  }
  if (b.branch === "refuge")
    for (const other of r.slots)
      if (other.building && distance(slot, other) <= range)
        other.building.hp = Math.min(
          maxHp(other.building, r),
          other.building.hp + 6,
        );
  event(r, "toll", { x: slot.x, y: slot.y, branch: b.branch });
}

export function advance(state, dt) {
  if (legacyFor(state.round)) return legacyFor(state.round).advance(state, dt);
  if (
    !state.round ||
    state.round.phase !== "night" ||
    state.round.paused ||
    !Number.isFinite(dt) ||
    dt <= 0
  )
    return state;
  const r = forkRound(state.round);
  r.carry += Math.min(dt, 60);
  while (r.carry + 1e-9 >= STEP && r.phase === "night") {
    r.carry = Math.max(0, r.carry - STEP);
    simulate(r);
  }
  if (r.phase !== "night" || r.carry < 1e-9) r.carry = 0;
  return { ...state, round: r };
}

// A portable reproducer contains scenario seed and timestamped player commands.
// Simulation time, rather than wall time, makes pause and speed settings irrelevant.
export function replayRound(record) {
  if (legacyFor(record)) return legacyFor(record).replay(record);
  if (
    !record ||
    record.replayTruncated ||
    !known(TOWNS, record.town) ||
    !known(KITS, record.kit) ||
    !Number.isFinite(record.time) ||
    record.time > 36000 ||
    !Array.isArray(record.commands) ||
    record.commands.length > 4000
  )
    throw new Error("Invalid replay");
  let state = freshGame();
  state.kit = record.kit;
  state.wins = Object.fromEntries(Object.keys(TOWNS).map((id) => [id, 1]));
  state.tiers = Object.fromEntries(
    Object.keys(TOWNS).map((id) => [id, TIERS.length]),
  );
  state.shelf = Array.isArray(record.keepsakes)
    ? record.keepsakes.filter((id) => known(KEEPSAKES, id)).slice(0, 2)
    : [];
  if (record.road && !validLeg(record.road)) throw new Error("Invalid replay");
  state = record.scenario
    ? startScenario(record.scenario)
    : record.road
      ? startLeg(state, record.town, record.seed, record.road)
      : startGame(
          state,
          record.town,
          record.seed,
          record.endless,
          record.challenge || "standard",
          record.tier || 0,
          Number.isInteger(record.skies) &&
            record.skies >= 2 &&
            record.skies <= EDITION
            ? record.skies
            : Boolean(record.skies),
        );
  for (const action of record.commands) {
    if (
      !Number.isFinite(action.time) ||
      action.time < state.round.time ||
      action.time > record.time + STEP
    )
      throw new Error("Invalid command time");
    let count = 0;
    while (state.round.time + STEP / 2 < action.time) {
      const next = advance(state, Math.min(10, action.time - state.round.time));
      if (
        next === state ||
        next.round.time === state.round.time ||
        count++ > 4000
      )
        throw new Error("Replay cannot reach command");
      state = next;
    }
    state = command(state, action);
  }
  while (state.round.time + STEP / 2 < record.time) {
    const next = advance(state, Math.min(10, record.time - state.round.time));
    if (next === state || next.round.time === state.round.time)
      throw new Error("Replay cannot reach its end");
    state = next;
  }
  if (record.again === true) state.round.again = true;
  return state;
}

/** The morning before a town fell. Offered once in a vigil, and never on the
 * road, in a scenario or in an endless watch, where falling is the ending. */
export function canTurnBack(r) {
  return Boolean(
    r?.phase === "lost" &&
    r.rules === RULES &&
    r.night > 1 &&
    !r.again &&
    !r.road &&
    !r.scenario &&
    !r.endless &&
    !r.replayTruncated,
  );
}
// Everything ordered since that morning is forgotten, and the same night comes.
export function turnBack(state) {
  const r = state.round;
  if (!canTurnBack(r)) return state;
  const time = r.commands.findLast((c) => c.type === "start")?.time;
  if (!(time > 0)) return state;
  const { round } = replayRound({
    ...r,
    time,
    commands: r.commands.filter((c) => c.time < time),
    again: true,
  });
  if (round.phase !== "day" || round.night !== r.night) return state;
  tale(round, "The village wakes to the same morning, and only you know it.");
  return { ...state, round };
}

export function validScenario(def) {
  return Boolean(
    def &&
    known(TOWNS, def.town) &&
    known(KITS, def.kit) &&
    Number.isInteger(def.seed) &&
    def.seed >= 0 &&
    def.seed <= 4294967295 &&
    Number.isInteger(def.night) &&
    def.night >= 1 &&
    def.night <= 8 &&
    Number.isFinite(def.budget) &&
    def.budget >= 0 &&
    def.budget <= 500 &&
    validLayout(def.layout, def.town) &&
    validGroups(def.groups, def.town),
  );
}
export function startScenario(definition) {
  if (!validScenario(definition))
    throw new Error(
      "Invalid encounter: check roads, plots, spawn groups and budget.",
    );
  const def = copy(definition),
    state = freshGame();
  state.kit = def.kit;
  state.wins = Object.fromEntries(Object.keys(TOWNS).map((id) => [id, 1]));
  const s = startGame(state, def.town, def.seed);
  Object.assign(s.round, {
    layout: def.layout || null,
    scenario: def,
    slots: createMap(def.town, RULES, def.layout).slots,
    glow: def.budget,
    night: def.night,
    completed: def.night - 1,
    wave: waveFromGroups(def.groups, def.seed, def.night),
  });
  return s;
}
