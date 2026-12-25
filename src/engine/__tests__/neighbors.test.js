import { describe, expect, it } from "vitest";
import {
  advance,
  command,
  dawnIncome,
  freshGame,
  plotIncome,
  startGame,
  watchHp,
} from "../campaign.js";
import {
  NEIGHBORS,
  friendsOf,
  gains,
  garlands,
  neighborsOf,
} from "../neighbors.js";
import { newDeeds } from "../deeds.js";
import { BUILDINGS, buildable } from "../content.js";

const saved = { ...freshGame(), wins: { first: 1, meadow: 1, marsh: 1 } };
// Buildings in order along the first road, from the outside in.
function road(types, skies = 15) {
  let s = startGame(saved, "ridge", 5, false, "standard", 0, skies);
  s.round.glow = 400;
  types.forEach((building, i) => {
    if (building) s = command(s, { type: "build", building, slot: `0-${i}` });
  });
  return s;
}
const at = (s, i) => s.round.slots.find((x) => x.id === `0-${i}`);

describe("good neighbours", () => {
  it("pairs known buildings that some town can build together", () => {
    const known = buildable(road([]).round);
    for (const { pair } of Object.values(NEIGHBORS)) {
      expect(pair[0]).not.toBe(pair[1]);
      for (const type of pair) {
        expect(BUILDINGS).toHaveProperty(type);
        expect(known).toContain(type);
      }
    }
    expect(friendsOf(road([]).round, "bell").map((f) => f.friend)).toEqual([
      "tower",
      "lodge",
    ]);
  });
  it("needs the very next plot, and counts two alike once", () => {
    const apart = road(["farm", "wall", "skep"]);
    expect(neighborsOf(apart.round, at(apart, 0))).toEqual([]);
    const near = road(["skep", "farm", "skep"]);
    expect(gains(near.round, at(near, 1), "clover")).toBe(true);
    expect(gains(near.round, at(near, 0), "clover")).toBe(false);
    expect(plotIncome(near.round, at(near, 1))).toBe(BUILDINGS.farm.income + 5);
    expect(dawnIncome(near.round) - dawnIncome(apart.round)).toBe(5);
  });
  it("strings one garland for each pair, and has a deed for five", () => {
    const s = road(["wall", "lodge", "bell", "tower"]);
    expect(garlands(s.round)).toHaveLength(3);
    const won = { ...s.round, phase: "won" };
    expect(newDeeds(s, won)).not.toContain("neighbors");
    for (const lane of [1, 2])
      ["farm", "skep"].forEach((type, i) => {
        won.slots.find((x) => x.id === `${lane}-${i}`).building = {
          type,
          hp: 9,
          kills: 15,
        };
      });
    expect(newDeeds(s, won)).toEqual(
      expect.arrayContaining(["neighbors", "bees"]),
    );
  });
  it("leaves vigils begun before it alone", () => {
    const old = road(["farm", null, null], 14);
    old.round.slots[1].building = { type: "skep", hp: 20, cooldown: 0 };
    expect(neighborsOf(old.round, at(old, 0))).toEqual([]);
    expect(friendsOf(old.round, "farm")).toEqual([]);
  });
  // The same giant, held by the same lodge, with and without company.
  const fight = (types, seconds) => {
    let s = command(road(types), { type: "start" });
    s = structuredClone(s);
    const r = s.round;
    const lodge = at(s, 1);
    r.enemies = [
      {
        ...r.wave[0],
        id: "giant",
        type: "brute",
        lane: 0,
        progress: lodge.progress - 0.05,
        hp: 900,
        maxHp: 900,
        windup: 3.2,
        warned: false,
        stun: 0,
        deaf: 99,
        burn: 0,
        dive: 0,
        dives: 0,
        shell: 0,
        call: 9,
        detour: 0,
        raid: null,
      },
    ];
    s = advance(s, seconds);
    const { watch } = at(s, 1).building;
    return {
      hurt: 900 - s.round.enemies.find((e) => e.id === "giant").hp,
      harm: watch.reduce(
        (sum, one) => sum + watchHp(at(s, 1).building, r.kit) - one.hp,
        0,
      ),
    };
  };
  it("has watchfolk strike harder by a lamp and suffer less by a wall", () => {
    const alone = fight([null, "lodge", null], 6);
    const lamp = fight([null, "lodge", "lantern"], 6);
    const wall = fight([null, "lodge", "wall"], 6);
    expect(lamp.hurt).toBeGreaterThan(alone.hurt);
    expect(alone.harm).toBeGreaterThan(0);
    expect(wall.harm).toBeLessThan(alone.harm);
  });
});
