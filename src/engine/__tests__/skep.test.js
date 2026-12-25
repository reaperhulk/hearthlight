import { describe, expect, test } from "vitest";
import {
  advance,
  buildingRange,
  command,
  enemyPosition,
  freshGame,
  migrateGame,
  replayRound,
  startGame,
} from "../campaign.js";
import { buildable } from "../content.js";

const saved = {
  ...freshGame(),
  wins: { first: 1, meadow: 1, marsh: 1 },
};
// A skep on the first plot of each road, with the given specialty.
function village(branch = null, glow = 400) {
  const s = startGame(saved, "ridge", 5);
  s.round.glow = glow || s.round.glow;
  let next = s;
  for (const slot of s.round.slots.filter((x) => x.id.endsWith("-0"))) {
    next = command(next, { type: "build", building: "skep", slot: slot.id });
    if (branch)
      next = command(next, { type: "upgrade", branch, slot: slot.id });
  }
  return command(next, { type: "start" });
}
const until = (s, done) => {
  for (let i = 0; i < 4000 && !done(s.round); i++) s = advance(s, 0.05);
  return s;
};
const chased = (r) => r.slots.find((x) => x.building?.swarm?.foe);
const stings = (r) => r.events.filter((e) => e.source === "bees");

describe("a bee skep", () => {
  test("arrives after the first three towns, and only in newer vigils", () => {
    expect(buildable(startGame(saved, "ridge", 5).round)).toContain("skep");
    for (const town of ["first", "meadow", "marsh"])
      expect(buildable(startGame(saved, town, 5).round)).not.toContain("skep");
    const old = startGame(saved, "ridge", 5, false, "standard", 0, 12);
    expect(buildable(old.round)).not.toContain("skep");
  });
  test("picks an enemy in reach and follows it beyond", () => {
    let s = until(village(), (r) => chased(r) && stings(r).length);
    const slot = chased(s.round);
    const id = slot.building.swarm.foe;
    s = structuredClone(s);
    s.round.enemies.find((e) => e.id === id).hp = 9999;
    s = until(s, (r) => {
      const at = enemyPosition(
        r,
        r.enemies.find((e) => e.id === id),
      );
      return (
        Math.hypot(at.x - slot.x, at.y - slot.y) >
        buildingRange(slot.building, r) + 0.02
      );
    });
    expect(s.round.phase).toBe("night");
    const now = s.round.slots.find((x) => x.id === slot.id).building.swarm;
    expect(now.foe).toBe(id);
    expect(Math.hypot(now.x - slot.x, now.y - slot.y)).toBeGreaterThan(
      buildingRange(slot.building, s.round),
    );
  });
  test("stings harder with an old queen, and slows with heavy combs", () => {
    const reach = (branch) => {
      let s = until(village(branch), (r) => stings(r).length);
      const { enemy } = stings(s.round)[0];
      const at = (r) => r.enemies.find((e) => e.id === enemy);
      const { hp, progress } = at(s.round);
      s = advance(s, 0.5);
      return { hp, walked: at(s.round) ? at(s.round).progress - progress : 0 };
    };
    const plain = reach(null);
    expect(reach("queen").hp).toBeCloseTo(plain.hp - 2);
    expect(reach("honey").walked / plain.walked).toBeCloseTo(0.65, 1);
  });
  test("keeps its place through a save and a replay", () => {
    const s = until(village(null, 0), (r) => stings(r).length);
    const back = migrateGame(JSON.parse(JSON.stringify(s)));
    expect(back.round.slots).toEqual(s.round.slots);
    expect(replayRound(s.round).round.slots).toEqual(s.round.slots);
    const bad = JSON.parse(JSON.stringify(s));
    bad.round.slots.find((x) => x.building).building.swarm = { x: "here" };
    expect(migrateGame(bad).round).toBeFalsy();
  });
  test("never takes over an enemy another swarm is already on", () => {
    let s = until(village(), (r) => chased(r) && stings(r).length);
    s = structuredClone(s);
    const [first, second] = s.round.slots.filter((x) => x.building?.swarm);
    const foe = s.round.enemies.find((e) => e.hp > 0);
    foe.hp = 9999;
    Object.assign(foe, { lane: first.lane, progress: first.progress });
    first.building.swarm.foe = null;
    second.building.swarm.foe = foe.id;
    s = advance(s, 0.05);
    const swarmOf = (id) =>
      s.round.slots.find((x) => x.id === id).building.swarm.foe;
    expect(swarmOf(second.id)).toBe(foe.id);
    expect(swarmOf(first.id)).not.toBe(foe.id);
  });
  test("pays for night honey", () => {
    let s = until(village(), (r) => stings(r).length);
    s = structuredClone(s);
    s.round.blessings.push("nectar");
    const { enemy } = stings(s.round)[0];
    s.round.enemies.find((e) => e.id === enemy).hp = 0.5;
    const { glow } = s.round;
    s = until(s, (r) => !r.enemies.some((e) => e.id === enemy));
    expect(s.round.glow).toBe(glow + 2);
  });
});
