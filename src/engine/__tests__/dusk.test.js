import { scene } from "../../../scripts/scenes.mjs";
import { describe, expect, it } from "vitest";
import {
  EDITION,
  advance,
  beckonSkip,
  blessingOffers,
  buildingRange,
  CALL,
  WATCH_REST,
  TIDE,
  BEAM,
  DOG,
  LAMP,
  beamOf,
  townUnlocked,
  hasDog,
  tideOf,
  VENT,
  ventIn,
  ventsOf,
  WISP_GLOW,
  teachings,
  WISP_TIME,
  command,
  freshGame,
  maxHp,
  migrateGame,
  repairCost,
  replayRound,
  skyOf,
  reward,
  startGame,
  startScenario,
  tierLimit,
  usualTier,
  answers,
  visitorAt,
  wardenDamage,
} from "../campaign.js";
import {
  BLESSINGS,
  RANKS,
  STORY,
  routeLength,
  RENOWN,
  BUILDINGS,
  skyFor,
  ENEMIES,
  KEEPSAKES,
  OATHS,
  SHELF_COST,
  TIERS,
  TOWNS,
  VISITORS,
  makeWave,
  mapLanes,
  nightOf,
} from "../content.js";
import { DEEDS, newDeeds } from "../deeds.js";
import { finishCampaign } from "../../../scripts/campaign-balance.js";
import { playTier } from "../../../scripts/tier-reach.js";

const veteran = () => ({
  ...freshGame(),
  wins: Object.fromEntries(Object.keys(TOWNS).map((id) => [id, 1])),
  tiers: Object.fromEntries(Object.keys(TOWNS).map((id) => [id, TIERS.length])),
});
const run = (s, seconds) => {
  for (let t = 0; t < seconds - 1e-9; t += 0.5) s = advance(s, 0.5);
  return s;
};
// One enemy of a kind on the first road, with the given buildings standing.
function encounter(type, buildings = [], town = "meadow") {
  let s = startScenario({
    town,
    kit: "keeper",
    seed: 1,
    night: 1,
    budget: 500,
    layout: null,
    groups: [[2, 0, type, 1, 1]],
  });
  for (const [slot, building, branch] of buildings) {
    s = command(s, { type: "build", slot, building });
    if (branch) s = command(s, { type: "upgrade", slot, branch });
  }
  return command(s, { type: "start" });
}
const types = (s) => s.round.events.map((e) => e.type);

describe("new enemies", () => {
  it("a moth passes the wall and ruins the lantern, then goes for the Hearth", () => {
    let s = encounter("moth", [
      ["0-0", "wall"],
      ["0-3", "lantern"],
    ]);
    s = run(s, 60);
    expect(s.round.slots.find((x) => x.id === "0-0").building.hp).toBe(65);
    expect(s.round.slots.find((x) => x.id === "0-3").building).toBeNull();
    expect(s.round.stats.damage).toBeGreaterThan(0);
  });
  it("a husk splits once into three pieces on the same road", () => {
    let s = encounter("brood");
    s = run(s, 4);
    s.round.enemies[0].hp = 0.01;
    s.round.enemies[0].burn = 1;
    s.round.enemies[0].burnRate = 4;
    s = advance(s, 0.05);
    expect(s.round.enemies.map((e) => [e.type, e.lane])).toEqual(
      Array(3).fill(["husk", 0]),
    );
    expect(new Set(s.round.enemies.map((e) => e.id)).size).toBe(3);
    expect(s.round.phase).toBe("night");
  });
  it("a herald hurries its neighbours until it is stunned", () => {
    const pace = (stun) => {
      let s = run(encounter("herald"), 3);
      const [herald] = s.round.enemies;
      s.round.enemies.push({ ...herald, id: "x", type: "shade", hp: 99 });
      herald.stun = stun;
      const from = s.round.enemies[1].progress;
      s = advance(s, 1);
      return s.round.enemies.find((e) => e.id === "x").progress - from;
    };
    expect(pace(0) / pace(5)).toBeCloseTo(1.45, 1);
  });
  it("the pale mother calls moths, and a flare delays the call", () => {
    let s = run(encounter("mother"), 2 + CALL + 0.5);
    expect(s.round.enemies.map((e) => e.type).sort()).toEqual([
      "moth",
      "moth",
      "mother",
    ]);
    let quiet = run(encounter("mother"), 2 + CALL - 1);
    quiet = command(quiet, { type: "burst", lane: 0 });
    quiet = run(quiet, 4);
    expect(quiet.round.enemies).toHaveLength(1);
  });
  it("the drowned queen slips past walls, and a flare brings her up", () => {
    let s = run(encounter("queen", [["0-0", "wall"]]), 4);
    const queen = () => s.round.enemies[0];
    queen().hp = queen().maxHp * 0.7;
    s = advance(s, 0.05);
    expect(types(s)).toContain("dive");
    expect(queen().dive).toBeGreaterThan(4);
    const hp = queen().hp;
    s = run(s, 2);
    expect(queen().hp).toBe(hp);
    s = command(s, { type: "burst", lane: 0 });
    expect(queen().dive).toBe(0);
    expect(queen().hp).toBeLessThan(hp);
    // One dive for each quarter, never a fourth.
    for (let i = 0; i < 400 && queen(); i++) {
      queen().hp = queen().maxHp * 0.2;
      s = advance(s, 0.05);
    }
    expect(types(s).filter((x) => x === "dive")).toHaveLength(3);
  });
  it("the colossus shrugs off blows until its crust is broken", () => {
    let s = run(encounter("slag"), 3);
    const slag = () => s.round.enemies[0];
    const flare = () => {
      const before = slag().hp;
      s.round.bursts = 1;
      s.round.burstCooldown = 0;
      s = command(s, { type: "burst", lane: 0 });
      return before - slag().hp;
    };
    const first = flare();
    expect(slag().shell).toBe(ENEMIES.slag.shell - 4);
    flare();
    const last = flare();
    expect(slag().shell).toBe(0);
    expect(types(s)).toContain("crack");
    expect(last).toBeGreaterThan(first * 2);
  });
  it("vigils begun before the new crowns still meet the king", () => {
    for (const [town, crown] of [
      ["marsh", "queen"],
      ["ridge", "slag"],
    ]) {
      const kinds = (edition) =>
        makeWave(town, 6, 7, 0, edition).map((e) => e.type);
      expect(kinds(4)).toContain(crown);
      expect(kinds(4)).not.toContain("king");
      expect(kinds(3)).toContain("king");
      expect(kinds(3)).not.toContain(crown);
      expect(kinds(3)).toHaveLength(kinds(4).length);
    }
  });
});

describe("the bell tower", () => {
  it("stops enemies, breaks a windup and then leaves them deaf for a while", () => {
    let s = run(encounter("brute", [["0-0", "wall"]]), 3);
    while (!s.round.enemies[0].warned) s = advance(s, 0.05);
    s.round.slots.find((x) => x.id === "0-1").building = {
      type: "bell",
      branch: null,
      hp: 30,
      cooldown: 0,
    };
    s = advance(s, 0.05);
    expect(types(s)).toContain("toll");
    expect(s.round.stats.interrupts).toBe(1);
    expect(s.round.enemies[0].stun).toBeGreaterThan(1);
    const tolls = types(s).filter((x) => x === "toll").length;
    s = run(s, 5);
    expect(types(s).filter((x) => x === "toll").length).toBe(tolls);
  });
  it("mends its neighbours when it is a refuge", () => {
    let s = encounter("shade", [
      ["0-0", "wall"],
      ["0-1", "bell", "refuge"],
    ]);
    s.round.slots[0].building.hp = 20;
    s = run(s, 14);
    expect(s.round.slots[0].building.hp).toBeGreaterThan(20);
  });
});

describe("the watch lodge", () => {
  const lodge = (type, branch = null) => {
    const s = encounter(type, [["0-1", "lodge", branch]], "marsh");
    return s;
  };
  it("holds an enemy on the road, and a beaten keeper comes back", () => {
    let s = run(lodge("brute"), 1);
    const watch = () =>
      s.round.slots.find((x) => x.id === "0-1").building.watch;
    for (let i = 0; i < 600 && watch().every((w) => !w.rest); i++)
      s = advance(s, 0.05);
    expect(types(s)).toContain("fallback");
    const stopped = s.round.enemies[0].progress;
    expect(stopped).toBeLessThan(1);
    expect(s.round.heart).toBe(100);
    s = run(s, WATCH_REST + 0.2);
    expect(watch().filter((w) => w.rest > 0).length).toBeLessThan(2);
  });
  it("lets moths by, and leaves early towns alone", () => {
    const s = run(lodge("moth"), 6);
    expect(
      s.round.slots
        .find((x) => x.id === "0-1")
        .building.watch.every((w) => w.foe === null),
    ).toBe(true);
    const offers = (town) =>
      command(
        { ...startGame(veteran(), town, 3) },
        { type: "build", slot: "0-1", building: "lodge" },
      ).round.slots.find((x) => x.id === "0-1").building?.type;
    expect(offers("meadow")).toBeUndefined();
    expect(offers("marsh")).toBe("lodge");
  });
  it("survives a save in the middle of a fight", () => {
    const s = run(lodge("shade", "spears"), 5);
    const back = migrateGame(JSON.parse(JSON.stringify(s)));
    expect(back.round.slots).toEqual(s.round.slots);
    back.round.slots.find((x) => x.id === "0-1").building.watch[0].hp = "x";
    expect(migrateGame(JSON.parse(JSON.stringify(back))).round?.phase).not.toBe(
      "night",
    );
  });
});

describe("tiers, keepsakes and callers", () => {
  it("opens one harder tier at a time and pays more for it", () => {
    let s = { ...freshGame(), wins: { first: 1 } };
    expect(tierLimit(s, "first")).toBe(1);
    // The next town may start one telling harder, but starts gently.
    expect(tierLimit(s, "meadow")).toBe(1);
    expect(usualTier(s, "meadow")).toBe(0);
    expect(tierLimit(s, "marsh")).toBe(0);
    expect(startGame(s, "first", 1, false, "standard", 2)).toBe(s);
    s = finishCampaign(startGame(s, "first", 1, false, "standard", 1));
    expect(s.round.phase).toBe("won");
    expect(reward(s.round)).toBe(
      Math.round((9 + TOWNS.first.reward) * TIERS[1].bonus),
    );
    s = command(s, { type: "collect" });
    expect(tierLimit(s, "first")).toBe(2);
    expect(tierLimit(s, "meadow")).toBe(2);
    expect(usualTier(s, "meadow")).toBe(1);
    expect(migrateGame(JSON.parse(JSON.stringify(s))).tiers).toEqual(s.tiers);
  });
  it("sells keepsakes, limits the shelf, and only carries what is on it", () => {
    let s = { ...veteran(), embers: 200 };
    s = command(s, { type: "keepsake", id: "nails" });
    s = command(s, { type: "keepsake", id: "wick" });
    expect(s.embers).toBe(200 - KEEPSAKES.nails.cost - KEEPSAKES.wick.cost);
    expect(s.shelf).toEqual(["nails"]);
    s = command(s, { type: "display", id: "wick" });
    expect(s.shelf).toEqual(["wick"]);
    s = command(s, { type: "shelf" });
    expect(s.embers).toBe(
      200 - KEEPSAKES.nails.cost - KEEPSAKES.wick.cost - SHELF_COST,
    );
    s = command(s, { type: "display", id: "nails" });
    s = startGame(s, "meadow", 3);
    expect(s.round.keepsakes).toEqual(["wick", "nails"]);
    expect(s.round.bursts).toBe(4);
    expect(maxHp({ type: "wall" }, s.round)).toBe(77);
    // Nothing can be bought or swapped once a vigil has begun.
    expect(command(s, { type: "display", id: "nails" })).toBe(s);
    expect(migrateGame(JSON.parse(JSON.stringify(s))).round.keepsakes).toEqual([
      "wick",
      "nails",
    ]);
  });
  it("offers a caller on alternate dawns and applies one answer", () => {
    let s = startGame(veteran(), "meadow", 9);
    s.round.completed = 1;
    s.round.night = 2;
    for (const [id, { options }] of Object.entries(VISITORS))
      for (const choice of answers({ ...s.round, visitor: id })) {
        const visit = structuredClone(s);
        visit.round.visitor = id;
        visit.round.glow = 0;
        const cost = options[choice].cost || 0;
        if (cost)
          expect(command(visit, { type: "visitor", id: choice })).toBe(visit);
        visit.round.glow = 50;
        const after = command(visit, { type: "visitor", id: choice });
        expect(after.round.visitor).toBeNull();
        expect(command(after, { type: "visitor", id: choice })).toBe(after);
      }
    s.round.visitor = "travellers";
    const sheltered = command(s, { type: "visitor", id: "shelter" });
    expect(sheltered.round.wave.length).toBe(s.round.wave.length + 3);
    expect(visitorAt({ ...s.round, town: "first" })).toBeNull();
    expect(visitorAt({ ...s.round, completed: 2 })).toBeNull();
  });
  it("replays a hard vigil with callers, keepsakes and new blessings exactly", () => {
    const s = playTier("hollow", 3, 42);
    const used = new Set(s.round.commands.map((c) => c.building || c.type));
    for (const kind of ["bell", "visitor", "blessing"])
      expect(used.has(kind)).toBe(true);
    expect(replayRound(s.round).round).toEqual(s.round);
  });
  it("refuses damaged tier, keepsake and caller data", () => {
    const s = startGame(veteran(), "meadow", 9);
    for (const bad of [
      { tier: "length" },
      { tier: 9 },
      { keepsakes: ["toString"] },
      { visitor: "constructor" },
      { tonight: [] },
    ])
      expect(
        migrateGame({ ...s, round: { ...s.round, ...bad } }).round,
      ).toBeNull();
  });
});

describe("calling the next group", () => {
  it("brings it forward, pays at dawn, and replays exactly", () => {
    let s = startGame(veteran(), "meadow", 9);
    for (const slot of ["0-1", "1-1", "2-1"])
      s = command(s, { type: "build", slot, building: "tower" });
    s = command(s, { type: "start" });
    s = advance(s, 4);
    const at = s.round.wave.filter((e) => !e.spawned).map((e) => e.at);
    let early = 0;
    while (s.round.phase === "night") {
      const skip = beckonSkip(s.round);
      const next = command(s, { type: "beckon" });
      if (skip) early += skip;
      else expect(next).toBe(s);
      s = next;
      if (s.round.enemies.length)
        s = command(s, { type: "rally", lane: s.round.enemies[0].lane });
      s = advance(s, 0.5);
    }
    expect(at.length).toBeGreaterThan(0);
    expect(early).toBeGreaterThan(4);
    expect(s.round.dawnReport.income).toBe(
      TOWNS.meadow.income + Math.floor(early / 4 + 1e-9),
    );
    expect(replayRound(s.round).round).toEqual(s.round);
  });
});

describe("deeds and the book", () => {
  it("records what was banished and pays each deed once", () => {
    let s = finishCampaign(startGame(veteran(), "meadow", 1));
    const kills = Object.values(s.round.felled).reduce((a, b) => a + b, 0);
    expect(kills).toBe(s.round.stats.kills);
    const deeds = newDeeds(s, s.round);
    expect(deeds).toContain("saved");
    expect(deeds).toContain("crown");
    const earned = reward(s.round);
    s = command(s, { type: "collect" });
    expect(s.embers).toBe(
      earned + deeds.reduce((n, id) => n + DEEDS[id].embers, 0),
    );
    expect(s.book.king).toBe(1);
    expect(migrateGame(JSON.parse(JSON.stringify(s))).deeds).toEqual(s.deeds);
    const again = finishCampaign(startGame(s, "meadow", 1));
    expect(newDeeds(again, again.round)).toEqual([]);
  });
  it("asks nothing of an unfinished or sandbox vigil", () => {
    const s = startGame(veteran(), "meadow", 1);
    expect(newDeeds(s, s.round)).toEqual([]);
    expect(
      newDeeds(s, { ...s.round, phase: "won", scenario: { town: "meadow" } }),
    ).toEqual([]);
  });
});

describe("the performance scenes", () => {
  it("keep fighting longer than the budgets watch them", () => {
    for (const [name, seconds] of [
      ["full-battle", 40],
      ["ridge-battle", 15],
      ["marsh-battle", 15],
    ]) {
      const s = scene(name);
      const after = run(
        s.round.paused ? command(s, { type: "pause" }) : s,
        seconds,
      );
      expect(after.round.phase).toBe("night");
      expect(after.round.enemies.length).toBeGreaterThan(0);
    }
  });
});

describe("what the Warden learns", () => {
  const steadfast = (kills = RANKS[2].kills) => {
    const s = startGame(veteran(), "marsh", 4);
    s.round.stats.wardenKills = kills;
    return s;
  };
  it("is owed once for each of his higher ranks, and only in new vigils", () => {
    const { round } = steadfast();
    expect(teachings(steadfast(RANKS[1].kills).round)).toEqual([]);
    expect(teachings({ ...round, skies: 9 })).toEqual(["arc", "stand", "lamp"]);
    const now = teachings(round);
    expect(now.length).toBe(3);
    expect(teachings(round)).toEqual(now);
    expect(teachings({ ...round, skies: 4 })).toEqual([]);
    expect(teachings({ ...round, blessings: ["arc"] })).toEqual([]);
    round.stats.wardenKills = RANKS[3].kills;
    expect(teachings({ ...round, blessings: ["arc"] })).toEqual([
      "stand",
      "lamp",
      "stride",
    ]);
  });
  it("follows a blessing, survives a reload, and is never drawn as one", () => {
    let s = steadfast();
    expect(blessingOffers(s.round).some((id) => BLESSINGS[id].teaching)).toBe(
      false,
    );
    s.round.offers = ["steady", "shelter"];
    s = command(s, { type: "blessing", id: "steady" });
    const learned = teachings(s.round);
    expect(s.round.offers).toEqual(learned);
    s = migrateGame(JSON.parse(JSON.stringify(s)));
    expect(s.round.offers).toEqual(learned);
    s = command(s, { type: "blessing", id: learned[1] });
    expect(s.round.offers).toEqual([]);
    expect(command(s, { type: "start" }).round.phase).toBe("night");
  });
  const fight = (blessing) => {
    let s = startGame(veteran(), "marsh", 4);
    if (blessing) s.round.blessings.push(blessing);
    s = command(s, { type: "start" });
    s.round.wave = s.round.wave.map((e, i) => ({
      ...e,
      type: "brute",
      lane: 0,
      at: i < 2 ? 2 : 500,
    }));
    s = command(s, { type: "rally", lane: 0, progress: 0.3, mode: "hold" });
    return run(s, 12).round;
  };
  const wounds = (r) => r.enemies.map((e) => e.maxHp - e.hp);
  it("cuts wide, holds ground, or lights his own way", () => {
    const plain = fight(null);
    expect(wounds(plain).filter((n) => n > 0)).toHaveLength(1);
    expect(wounds(fight("arc")).every((n) => n > 0)).toBe(true);
    expect(fight("stand").enemies[0].progress).toBeLessThan(
      plain.enemies[0].progress,
    );
    expect(Math.max(...wounds(fight("lamp")))).toBeGreaterThan(
      Math.max(...wounds(plain)),
    );
  });
});

describe("buildings that earn a name", () => {
  it("are named once for what they banish, and fall under that name", () => {
    let s = startGame(veteran(), "marsh", 4);
    s = command(s, { type: "build", slot: "0-1", building: "tower" });
    const tower = () => s.round.slots.find((x) => x.id === "0-1").building;
    tower().kills = RENOWN.kills - 1;
    s = command(s, { type: "start" });
    s.round.wave = s.round.wave.map((e, i) => ({
      ...e,
      type: i ? "runner" : "shade",
      lane: 0,
      at: i < 2 ? 2 : 500,
    }));
    while (!tower().name) s = run(s, 0.5);
    expect(RENOWN.names.tower).toContain(tower().name);
    expect(s.round.events.some((e) => e.type === "named")).toBe(true);
    const saved = migrateGame(JSON.parse(JSON.stringify(s)));
    expect(saved.round.slots.find((x) => x.id === "0-1").building.name).toBe(
      tower().name,
    );
    const odd = JSON.parse(JSON.stringify(s));
    odd.round.slots.find((x) => x.id === "0-1").building.name = "Nonsense";
    expect(migrateGame(odd).round).toBe(null);
  });
  it("lets a wall earn one by standing there", () => {
    let s = encounter("brute", [["0-0", "wall"]], "marsh");
    s.round.skies = 5;
    const wall = () => s.round.slots.find((x) => x.id === "0-0").building;
    wall().borne = RENOWN.borne - 1;
    for (let i = 0; i < 60 && !wall().name; i++) s = run(s, 0.5);
    expect(RENOWN.names.wall).toContain(wall().name);
  });
});

describe("a mother at the Hearth", () => {
  it("calls moths onto the road, never past the end of it", () => {
    let s = encounter("mother", [], "frost");
    s = run(s, 3);
    Object.assign(s.round.enemies[0], { progress: 1, call: 0.1 });
    s = run(s, 0.5);
    const moths = s.round.enemies.filter((e) => e.type === "moth");
    expect(moths).toHaveLength(2);
    expect(moths.every((e) => e.progress <= 1)).toBe(true);
  });
});

describe("the last two nights", () => {
  it("weigh more on the harder tellings, and only in new vigils", () => {
    const health = (tier, night, skies = 8) => {
      let s = startGame(veteran(), "marsh", 4, false, "standard", tier, skies);
      s.round.night = night;
      s = run(command(s, { type: "start" }), 12);
      return s.round.enemies.find((e) => e.type === "shade")?.maxHp;
    };
    const [tale, shadows] = [health(0, 1), health(1, 1)];
    expect(shadows / tale).toBeCloseTo(TIERS[1].might);
    expect(health(0, 5)).toBeCloseTo(tale);
    expect(health(1, 5) / tale).toBeCloseTo(TIERS[1].might * TIERS[1].late);
    expect(health(1, 5, 7) / tale).toBeCloseTo(TIERS[1].might);
  });
});

describe("salts for the fire", () => {
  it("are bought once, then burn when asked, and survive a reload", () => {
    let s = { ...freshGame(), embers: 25 };
    expect(command(s, { type: "fire", id: "frost" })).toBe(s);
    s = command(s, { type: "fire", id: "copper" });
    expect([s.embers, s.fire]).toEqual([5, "copper"]);
    s = command(s, { type: "fire", id: "amber" });
    s = command(s, { type: "fire", id: "copper" });
    expect([s.embers, s.fire]).toEqual([5, "copper"]);
    const back = migrateGame(JSON.parse(JSON.stringify(s)));
    expect([back.fire, back.fires]).toEqual(["copper", ["amber", "copper"]]);
    expect(migrateGame({ ...s, fires: [], fire: "copper" }).fire).toBe("amber");
  });
});

describe("cloaks for the Warden", () => {
  it("are bought once, change nothing in a vigil, and survive a reload", () => {
    let s = { ...freshGame(), embers: 25 };
    expect(command(s, { type: "cloak", id: "fox" })).toBe(s);
    s = command(s, { type: "cloak", id: "poppy" });
    expect([s.embers, s.cloak]).toEqual([5, "poppy"]);
    const back = migrateGame(JSON.parse(JSON.stringify(s)));
    expect([back.cloak, back.cloaks]).toEqual(["poppy", ["wool", "poppy"]]);
    expect(migrateGame({ ...s, cloaks: "x", cloak: "fox" }).cloak).toBe("wool");
    expect(startGame(s, "first", 3).round).toEqual(
      startGame(freshGame(), "first", 3).round,
    );
  });
});

describe("an endless watch past its story", () => {
  it("is visited by other towns, on roads this town has", () => {
    const names = new Set();
    for (const town of ["meadow", "marsh", "frost", "hollow"]) {
      const { nights } = TOWNS[town];
      for (let seed = 1; seed < 9; seed++)
        for (let night = 1; night <= nights * 3; night++) {
          const told = nightOf(town, night, 9, seed);
          const old = nightOf(town, night, 8, seed);
          if (night <= nights) expect(told).toBe(old);
          expect(told.finale).toBe(old.finale);
          expect(told).toEqual(nightOf(town, night, 9, seed));
          for (const [, lane] of told.groups)
            expect(mapLanes(town)[lane]).toBeDefined();
          if (night > nights) names.add(told.name);
        }
    }
    expect(names.size).toBeGreaterThan(12);
  });
  it("leaves vigils already begun on the loop they knew", () => {
    const types = (edition) =>
      makeWave("meadow", 9, 5, 0, edition).map((e) => e.type);
    expect(types(8)).toContain("brute");
    expect(nightOf("meadow", 9, 8, 5).name).toBe("The hollow knock");
  });
});

describe("Farlight", () => {
  const night = (seed = 4) => {
    const s = command(startGame(veteran(), "shore", seed), { type: "start" });
    return s;
  };
  it("opens only once the story is over, and the story does not wait for it", () => {
    const wins = Object.fromEntries(STORY.map((id) => [id, 1]));
    expect(STORY).toHaveLength(6);
    expect(townUnlocked({ ...freshGame(), wins }, "shore")).toBe(true);
    expect(
      townUnlocked({ ...freshGame(), wins: { ...wins, hollow: 0 } }, "shore"),
    ).toBe(false);
  });
  it("rests its beam on every road in turn", () => {
    for (let seed = 0; seed < 8; seed++) {
      const { round } = night(seed);
      const lit = [0, 1, 2, 3].map(
        (i) => beamOf({ ...round, waveTime: i * BEAM.every + 1 }).lane,
      );
      expect(new Set(lit).size).toBe(4);
      expect(beamOf({ ...round, waveTime: 1 }).next).toBe(lit[1]);
      expect(beamOf({ ...round, waveTime: 1 }).left).toBe(BEAM.every - 1);
    }
    expect(beamOf(startGame(veteran(), "marsh", 4).round)).toBeNull();
  });
  it("slows whoever stands in the light", () => {
    const walk = (offset) => {
      const s = night();
      const { lane } = beamOf(s.round);
      s.round.wave = [
        { ...s.round.wave[0], type: "brute", lane: (lane + offset) % 4, at: 0 },
        { ...s.round.wave[0], id: "x", type: "brute", lane, at: 500 },
      ];
      const { round } = run(s, BEAM.every - 0.5);
      const e = round.enemies[0];
      return e.progress * routeLength("shore", e.lane);
    };
    expect(walk(0)).toBeCloseTo(walk(2) * BEAM.slow, 3);
  });
  it("lets the First keeper mend his road until a flare delays him", () => {
    const walk = (flare) => {
      let s = night();
      s.round.wave = [
        { ...s.round.wave[0], type: "elder", lane: 0, at: 0 },
        { ...s.round.wave[0], id: "x", type: "brute", lane: 0, at: 500 },
      ];
      s = run(s, 5);
      s.round.enemies[0].hp = 50;
      if (flare) s = command(s, { type: "burst", lane: 0 });
      return run(s, 5).round;
    };
    expect(walk(false).enemies[0].hp).toBe(50 + LAMP);
    expect(walk(true).enemies[0].hp).toBeLessThan(50);
    expect(types({ round: walk(false) })).toContain("lamp");
  });
});

describe("the mill dog", () => {
  const night = (skies, type, blocked = false) => {
    let s = startGame(veteran(), "meadow", 4, false, "standard", 0, skies);
    if (blocked)
      s.round.slots.find((x) => x.id === "2-3").building = {
        type: "wall",
        branch: null,
        hp: 60,
        cooldown: 0,
      };
    s = command(s, { type: "start" });
    s.round.wave = [
      { ...s.round.wave[0], type, lane: 2, at: 1 },
      { ...s.round.wave[0], id: "x", type, lane: 2, at: 500 },
    ];
    return s;
  };
  const seen = (s) => {
    const barks = [];
    for (let i = 0; i < 600; i++) {
      s = advance(s, 0.1);
      const last = s.round.events.findLast((e) => e.type === "bark");
      if (last && !barks.includes(last.id)) barks.push(last.id);
      if (s.round.phase !== "night") break;
    }
    return { s, barks: barks.length };
  };
  it("holds whoever gets close, rests between, and leaves giants alone", () => {
    const { s, barks } = seen(night(9, "shade", true));
    expect(barks).toBeGreaterThanOrEqual(1);
    expect(barks).toBeLessThanOrEqual(3);
    expect(migrateGame(JSON.parse(JSON.stringify(s))).round).not.toBeNull();
    expect(seen(night(9, "brute", true)).barks).toBe(0);
    expect(seen(night(8, "shade", true)).barks).toBe(0);
  });
  it("costs its foe three seconds of road", () => {
    const reach = (skies, progress) => {
      let s = night(skies, "shade");
      while (!(s.round.enemies[0]?.progress >= progress)) s = advance(s, 0.05);
      return s.round;
    };
    const held = reach(9, 0.9);
    expect(held.waveTime - reach(8, 0.9).waveTime).toBeCloseTo(DOG.hold, 0);
    expect(held.tonight.dog.rest).toBeLessThan(DOG.rest);
  });
  it("only lives at the mill", () => {
    expect(hasDog(startGame(veteran(), "marsh", 4).round)).toBe(false);
  });
});

describe("the marsh tide", () => {
  it("halves the pace of whoever wades, wets plot 1, and never fells it", () => {
    const night = (skies) => {
      let s = startGame(veteran(), "marsh", 4, false, "standard", 0, skies);
      for (const [id, hp] of [
        ["0-0", 40],
        ["1-0", 3],
        ["1-1", 40],
      ])
        s.round.slots.find((x) => x.id === id).building = {
          type: "wall",
          branch: null,
          hp,
          cooldown: 0,
        };
      s = command(s, { type: "start" });
      s.round.wave = [
        { ...s.round.wave[0], type: "brute", lane: 2, at: TIDE.at[0] },
        { ...s.round.wave[0], id: "x", type: "brute", lane: 2, at: 500 },
      ];
      return run(s, TIDE.at[0] + 4).round;
    };
    const wet = night(7),
      dry = night(6);
    expect(tideOf(wet).up).toBe(true);
    expect(tideOf(dry)).toBe(null);
    expect(wet.enemies[0].progress).toBeCloseTo(dry.enemies[0].progress / 2, 2);
    const hp = (id) => wet.slots.find((x) => x.id === id).building.hp;
    expect([hp("0-0"), hp("1-0"), hp("1-1")]).toEqual([40 - TIDE.toll, 1, 40]);
  });
});

describe("the ridge's vents", () => {
  const vigil = (skies) =>
    startGame(veteran(), "ridge", 4, false, "standard", 0, skies);
  it("open on two different roads, only on the ridge and in new vigils", () => {
    for (let seed = 0; seed < 16; seed++) {
      const lanes = ventsOf({ ...vigil(6).round, seed }).map((v) => v.lane);
      expect(new Set(lanes).size).toBe(2);
    }
    expect(ventsOf(vigil(5).round)).toEqual([]);
    expect(ventsOf(startGame(veteran(), "marsh", 4).round)).toEqual([]);
  });
  it("burst on time and burn whoever a wall holds over them", () => {
    const [vent] = ventsOf(vigil(6).round);
    const fight = (skies) => {
      let s = vigil(skies);
      s.round.slots.find((x) => x.id === `${vent.lane}-1`).building = {
        type: "wall",
        branch: null,
        hp: 60,
        cooldown: 0,
      };
      s = command(s, { type: "start" });
      s.round.wave = [
        { ...s.round.wave[0], type: "brute", lane: vent.lane, at: 500 },
      ];
      s.round.enemies = [];
      s = run(s, 0.5);
      s.round.wave[0].at = 0.6;
      s = run(s, 0.5);
      s.round.enemies[0].progress = 0.46;
      s = run(s, vent.next - s.round.waveTime - 0.5);
      const before = s.round.enemies[0].hp;
      s = run(s, 1);
      return before - s.round.enemies[0].hp;
    };
    expect(fight(6)).toBeCloseTo(VENT.damage);
    expect(fight(5)).toBe(0);
    expect(ventIn(vent, vent.next + 5)).toBeCloseTo(VENT.every - 5);
  });
});

describe("wisps", () => {
  const night = (town, n, edition = 5) => makeWave(town, n, 12, 0, edition);
  it("are settled with the wave, never on crowns, never in the first town", () => {
    const carried = night("marsh", 6).filter((e) => e.wisp);
    expect(carried.length).toBeGreaterThan(0);
    expect(carried.length).toBeLessThan(5);
    expect(carried.some((e) => ENEMIES[e.type].boss)).toBe(false);
    const last = Math.max(...night("marsh", 6).map((e) => e.at));
    expect(carried.every((e) => e.at < last - 8)).toBe(true);
    expect(night("marsh", 6)).toEqual(night("marsh", 6));
    expect(night("first", 2).some((e) => e.wisp)).toBe(false);
    expect(night("marsh", 6, 4).some((e) => e.wisp)).toBe(false);
  });
  it("wait for the Warden, who goes back to the road afterwards", () => {
    let s = command(startGame(veteran(), "marsh", 4), { type: "start" });
    s = command(s, { type: "rally", lane: 1, progress: 0.7, mode: "hold" });
    s = run(s, 3);
    const post = { x: s.round.warden.targetX, y: s.round.warden.targetY };
    s.round.wisps = [{ id: "a", x: 0.4, y: 0.4, ttl: WISP_TIME }];
    const glow = s.round.glow;
    s = command(s, { type: "fetch", id: "a" });
    s = command(s, { type: "fetch", id: "nothing" });
    expect(migrateGame(JSON.parse(JSON.stringify(s))).round.warden.errand).toBe(
      "a",
    );
    s = run(s, 5);
    expect(s.round.glow).toBe(glow + WISP_GLOW);
    expect(s.round.wisps).toEqual([]);
    expect(s.round.warden.targetX).toBeCloseTo(post.x);
    expect(s.round.warden.targetY).toBeCloseTo(post.y);
  });
  it("go out if nobody comes", () => {
    let s = command(startGame(veteran(), "marsh", 4), { type: "start" });
    s.round.wisps = [{ id: "a", x: 0.1, y: 0.1, ttl: 1 }];
    s = run(s, 1.2);
    expect(s.round.wisps).toEqual([]);
  });
});

describe("oaths", () => {
  const swear = (oath, town = "marsh") =>
    startGame(veteran(), town, 4, false, oath);
  it("ban what they name, and only in a town already saved", () => {
    const build = (s, building) =>
      command(s, { type: "build", slot: "0-1", building }).round.slots.find(
        (x) => x.id === "0-1",
      ).building?.type;
    expect(build(swear("no-towers"), "tower")).toBeUndefined();
    expect(build(swear("no-towers"), "wall")).toBe("wall");
    expect(build(swear("no-walls"), "wall")).toBeUndefined();
    expect(startGame(freshGame(), "first", 4, false, "no-walls").round).toBe(
      null,
    );
    expect(swear("no-sleep").round).toBeNull();
  });
  it("refuse repairs by day and by night", () => {
    let s = command(swear("no-repairs"), {
      type: "build",
      slot: "0-0",
      building: "wall",
    });
    const wall = () => s.round.slots.find((x) => x.id === "0-0").building;
    wall().hp = 10;
    s = command(s, { type: "repair", slot: "0-0" });
    s = command(command(s, { type: "start" }), { type: "mend", lane: 0 });
    expect(wall().hp).toBe(10);
  });
  it("pay a quarter more when kept, leave a mark, and complete a deed", () => {
    const s = swear("no-walls");
    s.round.phase = "lost";
    s.round.completed = 6;
    const before = reward(s.round);
    s.round.phase = "won";
    expect(reward(s.round)).toBe(
      Math.round((before + TOWNS.marsh.reward) * 1.25),
    );
    const others = Object.keys(OATHS).filter((id) => id !== "no-walls");
    const near = { ...s, mastery: { ...s.mastery, marsh: others } };
    expect(newDeeds(near, s.round)).toContain("oaths");
    expect(newDeeds(s, s.round)).not.toContain("oaths");
    const home = migrateGame(command(near, { type: "collect" }));
    expect(home.mastery.marsh).toContain("no-walls");
  });
});

describe("strays on harder tiers", () => {
  it("join only the middle nights, by seed, on roads that exist", () => {
    for (const town of Object.keys(TOWNS))
      for (const tier of [0, 1, 2, 3]) {
        const count = (night, seed) =>
          makeWave(town, night, seed, tier).filter((e) => e.stray).length;
        expect(count(1, 5) + count(TOWNS[town].nights, 5)).toBe(0);
        if (town === "first" || !tier) expect(count(2, 5)).toBe(0);
        else {
          expect(count(5, 5)).toBeGreaterThan(0);
          const lanes = new Set();
          for (let seed = 0; seed < 40; seed++)
            for (const e of makeWave(town, 5, seed, tier))
              if (e.stray) lanes.add(e.lane);
          expect(lanes.size).toBe(
            startGame(veteran(), town, 1).round.slots.length / 4,
          );
        }
      }
  });
  it("replay exactly", () => {
    const end = playTier("meadow", 1, 9).round;
    expect(end.skies).toBe(EDITION);
    const again = replayRound(end).round;
    expect([again.phase, again.heart, again.time]).toEqual([
      end.phase,
      end.heart,
      end.time,
    ]);
  });
});

describe("newer callers", () => {
  const visited = (visitor, id, change = (r) => r) => {
    const s = startGame(veteran(), "meadow", 4);
    const round = change({
      ...s.round,
      night: 2,
      completed: 1,
      visitor,
      glow: 40,
    });
    return command({ ...s, round }, { type: "visitor", id });
  };
  it("stay off the roads of older vigils", () => {
    const names = new Set();
    for (let seed = 0; seed < 60; seed++) {
      const { round } = startGame(veteran(), "meadow", seed);
      names.add(visitorAt({ ...round, completed: 1, skies: 2 }));
    }
    for (const id of names) expect(VISITORS[id].since).toBeUndefined();
  });
  it("trade a flare for Glow", () => {
    let s = visited("tinker", "flare");
    expect(s.round.glow).toBe(56);
    s = command(s, { type: "start" });
    expect(s.round.bursts).toBe(2);
  });
  it("send two old wardens to the busiest road", () => {
    let s = visited("twins", "stand");
    s = command(s, { type: "start" });
    s = advance(s, 30);
    expect(
      s.round.events.some((e) => e.type === "hit" && e.source === "twins") ||
        s.round.stats.kills > 0,
    ).toBe(true);
    const saved = JSON.parse(JSON.stringify(s));
    expect(migrateGame(saved).round.tonight.twins.lane).toBeTypeOf("number");
    saved.round.tonight.twins.lane = 44;
    expect(migrateGame(saved).round).toBeNull();
  });
  it("lengthen lantern light for a night", () => {
    const { round } = visited("lamplighter", "oil");
    expect(buildingRange({ type: "lantern" }, round)).toBeCloseTo(
      buildingRange({ type: "lantern" }, { ...round, tonight: {} }) * 1.25,
    );
  });
});

describe("mending by night", () => {
  it("costs more each time and never overfills", () => {
    let s = encounter("shade", [["0-0", "wall"]]);
    s.round.glow = 20;
    expect(command(s, { type: "mend", lane: 0 })).toBe(s);
    const wall = () => s.round.slots.find((x) => x.id === "0-0").building;
    wall().hp = 40;
    s = command(s, { type: "mend", lane: 0 });
    expect([wall().hp, s.round.glow]).toEqual([60, 14]);
    s = command(s, { type: "mend", lane: 0 });
    expect([wall().hp, s.round.glow]).toEqual([65, 4]);
    wall().hp = 1;
    expect(command(s, { type: "mend", lane: 0 })).toBe(s);
  });
});

describe("finer work", () => {
  const rich = () => {
    const s = startGame(veteran(), "meadow", 9, true);
    return { ...s, round: { ...s.round, glow: 900 } };
  };
  it("needs a specialty, costs more each time, and stops at five", () => {
    let s = rich();
    s = command(s, { type: "build", slot: "0-0", building: "wall" });
    expect(command(s, { type: "craft", slot: "0-0" })).toBe(s);
    s = command(s, { type: "upgrade", slot: "0-0", branch: "stone" });
    const spent = [];
    for (let i = 0; i < 7; i++) {
      const next = command(s, { type: "craft", slot: "0-0" });
      if (next !== s) spent.push(s.round.glow - next.round.glow);
      s = next;
    }
    expect(spent).toEqual([28, 42, 56, 70, 84]);
    expect(s.round.slots[0].building.hp).toBe(65 + 70 + 5 * 35);
    expect(command(s, { type: "undo" }).round.slots[0].building.craft).toBe(4);
    const saved = JSON.parse(JSON.stringify(s));
    expect(migrateGame(saved).round.slots[0].building.craft).toBe(5);
    saved.round.slots[0].building.craft = 99;
    expect(migrateGame(saved).round).toBeNull();
  });
});

describe("weather", () => {
  it("is fixed by the seed, never repeats, and spares tuned nights", () => {
    for (const town of Object.keys(TOWNS))
      for (let seed = 0; seed < 40; seed++) {
        let last = null;
        for (let night = 1; night <= TOWNS[town].nights + 6; night++) {
          const sky = skyFor(town, night, seed);
          expect(skyFor(town, night, seed)).toBe(sky);
          if (sky) expect(sky).not.toBe(last);
          if (town === "first" || night === 1 || night === TOWNS[town].nights)
            expect(sky).toBeNull();
          last = sky;
        }
      }
  });
  it("changes what the plan says and what the night does", () => {
    const seedWith = (sky) => {
      for (let seed = 1; ; seed++)
        if (skyFor("meadow", 2, seed) === sky) return seed;
    };
    const night = (sky, skies = true) => {
      const s = startGame(veteran(), "meadow", seedWith(sky));
      return { ...s.round, night: 2, skies };
    };
    const tower = { type: "tower" };
    expect(buildingRange(tower, night("moon"))).toBeGreaterThan(
      buildingRange(tower, night("moon", false)),
    );
    expect(buildingRange(tower, night("fog"))).toBeLessThan(
      buildingRange(tower, night("fog", false)),
    );
    expect(wardenDamage(night("fog"))).toBe(
      wardenDamage(night("fog", false)) + 4,
    );
    expect(buildingRange({ type: "bell" }, night("calm"))).toBeGreaterThan(
      BUILDINGS.bell.range,
    );
    let s = { ...veteran(), round: night("stars") };
    s = command(s, { type: "start" });
    expect(s.round.bursts).toBe(4);
  });
  it("leaves vigils begun before it alone", () => {
    const s = startGame(veteran(), "meadow", 3);
    delete s.round.skies;
    const back = migrateGame(JSON.parse(JSON.stringify(s)));
    expect(skyOf({ ...back.round, night: 3 })).toBeNull();
    expect(replayRound(back.round).round.skies).toBe(false);
  });
});

describe("tower orders", () => {
  const shotAt = (aim) => {
    let s = encounter("shade", [["0-1", "tower"]]);
    s = command(s, { type: "aim", slot: "0-1", aim });
    const [slot] = s.round.slots.filter((x) => x.building);
    s = advance(s, 2.1);
    const [shade] = s.round.enemies;
    s.round.slots.find((x) => x.id === "0-1").building.cooldown = 0;
    s.round.enemies = [
      { ...shade, id: "lead", hp: 14, progress: slot.progress },
      { ...shade, id: "big", hp: 60, progress: slot.progress - 0.02 },
      { ...shade, id: "small", hp: 3, progress: slot.progress - 0.03 },
    ];
    s = advance(s, 0.05);
    return s.round.events.filter((e) => e.type === "shot").at(-1).enemy;
  };
  it("shoots the enemy it was told to prefer", () => {
    expect(shotAt("first")).toBe("lead");
    expect(shotAt("strong")).toBe("big");
    expect(shotAt("weak")).toBe("small");
  });
  it("keeps the order through a save, and refuses nonsense", () => {
    let s = startGame(veteran(), "meadow", 9);
    s = command(s, { type: "build", slot: "0-1", building: "tower" });
    expect(command(s, { type: "aim", slot: "0-1", aim: "toString" })).toBe(s);
    expect(command(s, { type: "aim", slot: "0-0", aim: "weak" })).toBe(s);
    s = command(s, { type: "aim", slot: "0-1", aim: "weak" });
    const saved = JSON.parse(JSON.stringify(s));
    expect(migrateGame(saved).round.slots[1].building.aim).toBe("weak");
    saved.round.slots[1].building.aim = "constructor";
    expect(migrateGame(saved).round).toBeNull();
  });
});

describe("blessings, ranks and town rules", () => {
  it("never offers what the vigil cannot use", () => {
    const r = startGame(veteran(), "meadow", 1).round;
    for (let seed = 0; seed < 60; seed++) {
      const offers = blessingOffers({ ...r, seed, challenge: "no-bursts" });
      expect(offers.some((id) => BLESSINGS[id].flare)).toBe(false);
    }
    expect(repairCost({ ...r, blessings: ["thrift"] })).toBe(3);
  });
  it("the last light answers once, below forty Hearth", () => {
    let s = encounter("shade");
    s.round.blessings = ["last"];
    s.round.heart = 44;
    while (!s.round.lastLight) s = advance(s, 0.1);
    expect(s.round.enemies[0].stun).toBeGreaterThan(3);
    expect(s.round.enemies[0].progress).toBeLessThan(0.85);
    expect(types(s).filter((x) => x === "lastlight")).toHaveLength(1);
  });
  it("the Warden grows stronger with banished enemies", () => {
    const r = startGame(veteran(), "meadow", 1).round;
    const before = wardenDamage(r);
    r.stats.wardenKills = 22;
    expect(wardenDamage(r)).toBe(before + 3);
  });
  it("thick dark shortens towers until a lantern reaches them", () => {
    const r = startGame(veteran(), "hollow", 1).round;
    const site = r.slots.find((x) => x.id === "0-1");
    const tower = { type: "tower" };
    const dim = buildingRange(tower, r, site);
    r.slots.find((x) => x.id === "0-0").building = { type: "lantern" };
    expect(buildingRange(tower, r, site)).toBeGreaterThan(dim);
  });
  it("every town's waves use real roads and enemies that can be sent", () => {
    for (const town of Object.keys(TOWNS)) {
      const lanes = new Set();
      for (let night = 1; night <= TOWNS[town].nights + 2; night++)
        for (const e of makeWave(town, night, 5)) {
          expect(ENEMIES[e.type].spawnOnly).toBeFalsy();
          lanes.add(e.lane);
        }
      expect(lanes.size).toBeGreaterThanOrEqual(3);
    }
  });
});
