import { describe, expect, it } from "vitest";
import {
  advance,
  answers,
  bargainsFor,
  buildingRange,
  command,
  dawnIncome,
  freshGame,
  maxHp,
  migrateGame,
  replayRound,
  startGame,
  visitorAt,
  wardenDamage,
} from "../campaign.js";
import { BARGAINS } from "../content.js";

const saved = { ...freshGame(), wins: { first: 1, meadow: 1, marsh: 1 } };
const watch = (skies, seed = 4, endless = true, oath = "standard") =>
  startGame(saved, "marsh", seed, endless, oath, 0, skies);
// The stranger at the gate, with one bargain among the two he offers.
function offered(id) {
  for (let seed = 1; ; seed++) {
    const s = watch(undefined, seed);
    Object.assign(s.round, { completed: 5, night: 6, visitor: "stranger" });
    if (bargainsFor(s.round).includes(id)) return s;
  }
}
const deal = (s, id) => command(s, { type: "visitor", id });
const income = (r) => dawnIncome(r);

describe("the stranger’s bargains", () => {
  it("come every fifth dawn of an endless watch, and nowhere else", () => {
    const at = (s, completed) => visitorAt({ ...s.round, completed });
    for (const completed of [5, 10, 15])
      expect(at(watch(), completed)).toBe("stranger");
    for (let completed = 1; completed < 60; completed++) {
      if (completed % 5) expect(at(watch(), completed)).not.toBe("stranger");
      expect(at(watch(16), completed)).not.toBe("stranger");
      expect(at(watch(undefined, 4, false), completed)).not.toBe("stranger");
    }
    const all = { ...watch().round, bargains: [...BARGAINS] };
    expect(visitorAt({ ...all, completed: 5 })).not.toBe("stranger");
  });
  it("are offered two at a time, never twice, and never against an oath", () => {
    const s = offered("quick");
    const two = answers(s.round);
    expect(two).toHaveLength(3);
    expect(two.at(-1)).toBe("refuse");
    const other = BARGAINS.find((id) => !two.includes(id));
    expect(deal(s, other)).toBe(s);
    const after = deal(s, "quick").round;
    expect(after.bargains).toEqual(["quick"]);
    expect(deal(s, "refuse").round.bargains).toBeUndefined();
    for (let completed = 5; completed < 200; completed += 5) {
      expect(bargainsFor({ ...after, completed })).not.toContain("quick");
      for (const [challenge, id] of [
        ["no-bursts", "purse"],
        ["no-walls", "thin"],
        ["no-towers", "thin"],
      ])
        expect(bargainsFor({ ...s.round, completed, challenge })).not.toContain(
          id,
        );
    }
  });
  it("each give one thing and take another", () => {
    const change = (id, measure) => {
      const s = offered(id);
      return [measure(s.round), measure(deal(s, id).round)];
    };
    const [weak, strong] = change("quick", (r) => wardenDamage(r));
    expect(strong).toBe(weak + 5);
    const [thick, thin] = change("thin", (r) => maxHp({ type: "wall" }, r));
    expect(thin).toBe(thick - 25);
    const [rich, poor] = change("purse", income);
    expect(poor).toBe(rich - 12);
    const [before, paid] = change("company", income);
    expect(paid).toBe(before + 22);
    const [quiet, crowded] = change("company", (r) => r.wave.length);
    expect(crowded).toBe(quiet + 4);
    const [wide, narrow] = change("dim", (r) =>
      buildingRange({ type: "lantern" }, r),
    );
    expect(narrow).toBeCloseTo(wide * 0.85);
  });
  it("last every night of the watch, through a reload and a replay", () => {
    let s = watch(undefined, 12);
    s.round.warden.deployed = true;
    let met = 0;
    for (let i = 0; i < 40000 && s.round.completed < 7; i++) {
      const r = s.round;
      if (r.phase === "lost") break;
      if (r.phase === "day") {
        if (r.offers.length)
          s = command(s, { type: "blessing", id: r.offers[0] });
        else if (r.visitor === "stranger") {
          met++;
          s = deal(s, answers(r)[0]);
          s = migrateGame(JSON.parse(JSON.stringify(s)));
          expect(s.round.bargains).toHaveLength(1);
        } else {
          for (const slot of r.slots)
            s = command(s, {
              type: "build",
              slot: slot.id,
              building: slot.index ? "tower" : "wall",
            });
          s = command(s, { type: "start" });
        }
      } else {
        const front = [...r.enemies].sort((a, b) => b.progress - a.progress)[0];
        if (front && r.warden.lane !== front.lane)
          s = command(s, { type: "rally", mode: "guard", lane: front.lane });
        if (front?.progress > 0.8)
          s = command(s, { type: "burst", lane: front.lane });
        s = advance(s, 0.5);
      }
    }
    expect(met).toBe(1);
    expect(s.round.completed).toBeGreaterThan(5);
    expect(s.round.bargains).toHaveLength(1);
    const again = replayRound(s.round).round;
    expect({ ...again, undo: null }).toEqual({ ...s.round, undo: null });
  });
  it("refuses made-up promises", () => {
    for (const bargains of ["quick", ["refuse"], ["quick", "quick"], [null]]) {
      const s = structuredClone(offered("quick"));
      s.round.bargains = bargains;
      expect(migrateGame(s).round).toBeNull();
    }
  });
});
