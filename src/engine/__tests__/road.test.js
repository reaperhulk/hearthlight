import { describe, expect, it } from "vitest";
import {
  advance,
  command,
  freshGame,
  migrateGame,
  replayRound,
  reward,
  wardenDamage,
} from "../campaign.js";
import { TOWNS } from "../content.js";
import { LEGS, LEG_NIGHTS, REST, forks, roadMight, roadOpen } from "../road.js";
import { nightAction, planDay } from "../../../scripts/campaign-balance.js";

const TOWN_IDS = Object.keys(TOWNS);
function traveller(saved = TOWN_IDS) {
  const state = freshGame();
  for (const id of saved) state.wins[id] = state.tiers[id] = 1;
  return state;
}
const setOut = (seed, saved) =>
  command(traveller(saved), { type: "setout", seed });
function hold(state) {
  let s = state;
  for (let i = 0; ["day", "night"].includes(s.round.phase); i++) {
    if (i > 20000) throw new Error("This leg never ends");
    if (s.round.phase === "day") s = planDay(s);
    if (i % 10 === 0) s = nightAction(s);
    s = advance(s, 0.1);
  }
  return s;
}

describe("the long road", () => {
  it("opens with Cinder Ridge and offers two different towns", () => {
    expect(roadOpen(traveller(["first", "meadow", "marsh"]))).toBe(false);
    const barred = traveller(["first", "meadow"]);
    expect(command(barred, { type: "setout", seed: 1 })).toBe(barred);
    for (let seed = 0; seed < 60; seed++) {
      const ways = forks(setOut(seed, ["first", "meadow", "marsh", "ridge"]));
      expect(new Set(ways.map((w) => w.town)).size).toBe(2);
      expect(new Set(ways.map((w) => w.boon)).size).toBe(2);
      expect(ways.map((w) => w.town)).not.toContain("first");
    }
  });
  it("never sends anyone straight back, however few towns are saved", () => {
    let s = setOut(9, ["first", "meadow", "marsh", "ridge"]);
    const walked = [];
    for (let leg = 0; leg < LEGS; leg++) {
      const ways = forks({ ...s, road: { ...s.road, leg, walked } });
      expect(ways.length).toBe(2);
      for (const way of ways) expect(way.town).not.toBe(walked.at(-1)?.town);
      walked.push({ town: ways[0].town, heart: 100 });
    }
  });
  it("carries the Hearth, blessings and rank, and nothing it should not", () => {
    let s = command(setOut(3), { type: "walk", way: 0 });
    expect(s.round.night).toBe(1);
    const { town } = s.round;
    s = hold(s);
    expect(s.round.phase).toBe("won");
    expect(s.round.completed).toBe(LEG_NIGHTS);
    // The last night is always the town's own finale.
    expect(s.round.wave.some((e) => e.assault === 2)).toBe(true);
    s.round = { ...s.round, heart: 41 };
    const { blessings, stats } = s.round,
      earned = reward(s.round);
    s = command(s, { type: "collect" });
    expect(s.round).toBe(null);
    expect(s.wins).toEqual(traveller().wins);
    expect(s.history).toEqual([]);
    expect(s.embers).toBe(earned);
    expect(s.road).toMatchObject({
      leg: 1,
      heart: 41 + REST,
      blessings,
      kills: stats.wardenKills,
      walked: [{ town, heart: 41 }],
    });
    s = command(s, { type: "walk", way: 1 });
    expect(s.round.heart).toBeGreaterThanOrEqual(41 + REST);
    expect(s.round.blessings).toEqual(blessings);
    expect(s.round.stats.wardenKills).toBe(stats.wardenKills);
  });
  it("replays exactly and survives being put down on any leg", () => {
    let s = setOut(21);
    for (let leg = 0; leg < 3 && s.road; leg++) {
      s = migrateGame(JSON.parse(JSON.stringify(s)));
      expect(s.road?.leg).toBe(leg);
      s = command(s, { type: "walk", way: leg % 2 });
      s = hold(migrateGame(JSON.parse(JSON.stringify(s))));
      expect(replayRound(s.round).round).toEqual(s.round);
      s = command(s, { type: "collect" });
    }
  }, 30000);
  it("ends at the first fall and remembers how far it went", () => {
    let s = setOut(5);
    s = command(s, { type: "walk", way: 0 });
    s.round = { ...s.round, phase: "lost", heart: 0 };
    s = command(s, { type: "collect" });
    expect(s.road).toBe(null);
    expect(s.roadBest).toBe(0);
  });
  it("brings home a staff no Ember can buy, once", () => {
    const rich = { ...traveller(), embers: 999 };
    expect(command(rich, { type: "keepsake", id: "staff" })).toBe(rich);
    let s = setOut(3);
    s.road = {
      ...s.road,
      leg: 4,
      walked: Array.from({ length: 4 }, () => ({ town: "marsh", heart: 90 })),
    };
    s = command(s, { type: "walk", way: 0 });
    const bare = wardenDamage(s.round);
    s.round = { ...s.round, phase: "won", completed: 3, night: 3 };
    s = command(s, { type: "collect" });
    expect(s).toMatchObject({ road: null, roadBest: 5, shelf: ["staff"] });
    expect(s.keepsakes).toEqual(["staff"]);
    expect(migrateGame(JSON.parse(JSON.stringify(s))).shelf).toEqual(["staff"]);
    s = command(command(s, { type: "setout", seed: 3 }), {
      type: "walk",
      way: 0,
    });
    expect(wardenDamage(s.round)).toBe(bare + 2);
  });
  it("opens each later season from the far end of the one before", () => {
    const early = traveller();
    expect(command(early, { type: "setout", seed: 3, season: 1 })).toBe(early);
    // Someone who finished before there were seasons has earned the next one.
    const { roadSeasons, ...older } = { ...traveller(), roadBest: LEGS };
    expect(roadSeasons).toBe(0);
    let s = migrateGame(older);
    expect(s.roadSeasons).toBe(1);
    for (const bad of [2, -1, 0.5, "1", 9])
      expect(command(s, { type: "setout", seed: 3, season: bad })).toBe(s);
    s = command(s, { type: "setout", seed: 3, season: 1 });
    expect(s.road.season).toBe(1);
    const easy = command(setOut(3), { type: "walk", way: 0 });
    let hard = command(s, { type: "walk", way: 0 });
    expect(hard.round.town).toBe(easy.round.town);
    expect(roadMight(hard.round)).toBeGreaterThan(roadMight(easy.round));
    hard.round = { ...hard.round, phase: "won", completed: 3, heart: 50 };
    expect(reward(hard.round)).toBeGreaterThan(
      reward({ ...easy.round, phase: "won", completed: 3 }),
    );
    hard = command(hard, { type: "collect" });
    expect(hard.road.heart).toBe(50);
    expect(hard.roadSeasons).toBe(1);
    hard.road = {
      ...hard.road,
      leg: 4,
      walked: Array.from({ length: 4 }, () => ({ town: "marsh", heart: 90 })),
    };
    hard = command(hard, { type: "walk", way: 0 });
    hard.round = { ...hard.round, phase: "won", completed: 3, night: 3 };
    expect(command(hard, { type: "collect" }).roadSeasons).toBe(2);
  });
  it("replays a midwinter town exactly", () => {
    let s = { ...traveller(), roadSeasons: 3 };
    s = command(s, { type: "setout", seed: 8, season: 3 });
    expect(s.road.heart).toBe(70);
    s = hold(command(s, { type: "walk", way: 1 }));
    expect(replayRound(s.round).round).toEqual(s.round);
  });
  it("refuses a road that could not have happened", () => {
    const { road } = setOut(5);
    const read = (bad) =>
      migrateGame({ ...traveller(), road: { ...road, ...bad } }).road;
    expect(read({})).toEqual(road);
    for (const bad of [
      { leg: 5 },
      { leg: 2 },
      { heart: 0 },
      { heart: 400 },
      { blessings: ["nonsense"] },
      { blessings: ["watch", "watch"] },
      { kills: -1 },
      { kit: "constructor" },
      { seed: 1.5 },
      { walked: null },
      { season: 4 },
    ])
      expect(read(bad), JSON.stringify(bad)).toBe(null);
  });
  it("lets a plain script get somewhere, but not everywhere", () => {
    const far = Array.from({ length: 8 }, (_, i) => {
      let s = setOut(i * 7717 + 3);
      while (s.road)
        s = command(hold(command(s, { type: "walk", way: 0 })), {
          type: "collect",
        });
      return s.roadBest;
    });
    expect(Math.min(...far)).toBeGreaterThanOrEqual(1);
    expect(far.some((legs) => legs === LEGS)).toBe(true);
    expect(far.some((legs) => legs < LEGS)).toBe(true);
    // Eight whole roads, on machines slower than this one.
  }, 60000);
});
