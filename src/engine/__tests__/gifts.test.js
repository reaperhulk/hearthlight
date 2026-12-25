import { describe, expect, it } from "vitest";
import {
  advance,
  blessingOffers,
  command,
  freshGame,
  maxHp,
  replayRound,
  startGame,
  watchHp,
} from "../campaign.js";
import { BLESSINGS, TOWNS, buildCost } from "../content.js";

const LATE = Object.keys(BLESSINGS).filter(
  (id) => BLESSINGS[id].since === 10 && !BLESSINGS[id].teaching,
);
function vigil(town = "meadow", seed = 4, skies) {
  const state = freshGame();
  for (const id of Object.keys(TOWNS)) state.wins[id] = 1;
  return startGame(state, town, seed, false, "standard", 0, skies);
}
const place = (r, slot, type, branch = null) => {
  const b = { type, branch, hp: 1, cooldown: 0 };
  r.slots.find((s) => s.id === slot).building = b;
  b.hp = maxHp(b, r);
  return b;
};
// One night with these buildings, blessings and foes, to its first change.
function night(blessings, setup) {
  const s = vigil();
  s.round.blessings = blessings;
  setup(s.round);
  return command(s, { type: "start" });
}
const until = (state, done) => {
  let s = state;
  for (let i = 0; i < 4000 && s.round.phase === "night"; i++) {
    if (done(s.round)) return s;
    s = advance(s, 0.05);
  }
  return s;
};

describe("the later gifts", () => {
  it("are offered only where they can help, and never to an older vigil", () => {
    const seen = new Set();
    for (let seed = 0; seed < 80; seed++) {
      const { round } = vigil("meadow", seed);
      for (const id of blessingOffers(round))
        expect(BLESSINGS[id].needs || []).toEqual([]);
      for (const [i, type] of ["tower", "lantern", "bell", "farm"].entries())
        place(round, `${i % 3}-${i}`, type);
      place(round, "2-1", "lodge");
      for (const id of blessingOffers(round)) seen.add(id);
      for (const id of blessingOffers({ ...round, skies: 9 }))
        expect(LATE).not.toContain(id);
    }
    expect([...LATE].filter((id) => !seen.has(id))).toEqual([]);
  });
  it("makes a lit tower strike harder, and leaves a dark one alone", () => {
    const strike = (blessings, lit) => {
      const s = night(blessings, (r) => {
        for (const lane of [0, 1, 2]) place(r, `${lane}-1`, "tower");
        if (lit) for (const lane of [0, 1, 2]) place(r, `${lane}-2`, "lantern");
      });
      return until(s, (r) => r.projectiles.length).round.projectiles[0].damage;
    };
    expect(strike(["bright"], false)).toBe(strike([], false));
    expect(strike(["bright"], true)).toBeCloseTo(strike([], true) * 1.35);
  });
  it("lets a falling building take its breakers with it", () => {
    const fall = (blessings) => {
      const s = night(blessings, (r) => {
        for (const lane of [0, 1, 2]) place(r, `${lane}-0`, "wall").hp = 1;
      });
      return until(s, (r) => r.stats.lost).round.stats.kills;
    };
    expect(fall([])).toBe(0);
    expect(fall(["pyre"])).toBeGreaterThan(0);
  });
  it("pays for unbroken farms, and only those", () => {
    const paid = (blessings, hp) => {
      const s = night(blessings, (r) => {
        const farm = place(r, "0-2", "farm");
        if (hp) farm.hp = hp;
        r.wave = [{ ...r.wave[0], at: 0.1, lane: 1, type: "shade" }];
        for (const slot of ["1-1", "1-2", "1-3"]) place(r, slot, "tower");
      });
      return until(s, () => false).round.dawnReport.income;
    };
    expect(paid(["orchard"])).toBe(paid([]) + 6);
    expect(paid(["orchard"], 5)).toBe(paid([], 5));
  });
  it("gives a flare back for every eighth foe banished by hand", () => {
    const s = night(["fed"], (r) => {
      r.stats.wardenKills = 7;
      r.wave = [{ ...r.wave[0], at: 0.1, lane: 0, type: "shade" }];
      r.wave.push({ ...r.wave[0], id: "late", at: 90 });
    });
    const before = s.round.bursts;
    const sent = command(s, { type: "rally", mode: "guard", lane: 0 });
    const after = until(sent, (r) => r.stats.wardenKills > 7).round;
    expect(after.stats.wardenKills).toBe(8);
    expect(after.bursts).toBe(before + 1);
    expect(after.events.some((e) => e.type === "rekindle")).toBe(true);
  });
  it("replays a vigil that holds one", () => {
    let s = vigil("marsh", 11);
    s = command(s, { type: "build", slot: "0-1", building: "tower" });
    s = until(command(s, { type: "start" }), () => false);
    expect(replayRound(s.round).round).toEqual(s.round);
  });
});

it("gives bells and watchfolk a kit of their own", () => {
  expect(buildCost("bell", "ringer")).toBe(buildCost("bell", "keeper") - 6);
  expect(buildCost("tower", "ringer")).toBe(buildCost("tower", "keeper"));
  expect(buildCost("lodge", "captain")).toBe(buildCost("lodge", "keeper") - 8);
  const wall = { type: "wall" };
  const { round } = vigil();
  expect(maxHp(wall, { ...round, kit: "ringer" })).toBe(
    maxHp(wall, round) - 10,
  );
  expect(watchHp({}, "captain")).toBe(watchHp({}, "keeper") + 10);
  let s = { ...freshGame(), embers: 40 };
  s = command(command(s, { type: "unlock", id: "ringer" }), {
    type: "unlock",
    id: "captain",
  });
  expect(s.embers).toBe(6);
  expect(s.unlocked).toEqual(["keeper", "ringer", "captain"]);
});
