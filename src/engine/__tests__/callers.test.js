import { describe, expect, it } from "vitest";
import {
  advance,
  command,
  freshGame,
  maxHp,
  migrateGame,
  startGame,
  visitorAt,
} from "../campaign.js";
import { BOX, TOWNS, VISITORS } from "../content.js";

const LATE = Object.keys(VISITORS).filter((id) => VISITORS[id].since === 12);
function visited(id, seed = 4) {
  const state = freshGame();
  for (const town of Object.keys(TOWNS)) state.wins[town] = 1;
  const s = startGame(state, "marsh", seed);
  s.round.visitor = id;
  s.round.glow = 100;
  return s;
}
const answer = (s, id) => command(s, { type: "visitor", id });
const put = (r, slot, type, branch = null) => {
  const b = { type, branch, hp: 1, cooldown: 0 };
  r.slots.find((s) => s.id === slot).building = b;
  b.hp = maxHp(b, r);
  return b;
};

describe("the later callers", () => {
  it("knock only at vigils begun since they set out", () => {
    const met = (skies) => {
      const seen = new Set();
      for (let seed = 0; seed < 60; seed++) {
        const { round } = visited("mason", seed);
        put(round, "0-1", "tower", "volley");
        for (const completed of [1, 3, 5])
          seen.add(visitorAt({ ...round, skies, completed }));
      }
      return LATE.filter((id) => seen.has(id));
    };
    expect(met(11)).toEqual([]);
    expect(met(12)).toEqual(LATE);
  });
  it("lets the smith improve the building that has done the most", () => {
    const s = visited("smith");
    put(s.round, "0-1", "tower", "volley").kills = 3;
    put(s.round, "1-1", "tower", "pierce").kills = 9;
    put(s.round, "2-1", "tower").kills = 30;
    const { slots } = answer(s, "temper").round;
    const craft = (id) => slots.find((x) => x.id === id).building.craft || 0;
    expect([craft("0-1"), craft("1-1"), craft("2-1")]).toEqual([0, 1, 0]);
  });
  it("sends the busiest road the long way round, even after a reload", () => {
    const s = visited("mapmaker");
    const load = [0, 1, 2].map(
      (lane) => s.round.wave.filter((e) => e.lane === lane).length,
    );
    const busy = load.indexOf(Math.max(...load));
    const at = (round, id) => round.wave.find((e) => e.id === id).at;
    const late = answer(s, "detour");
    for (const { round } of [
      late,
      migrateGame(JSON.parse(JSON.stringify(late))),
    ])
      for (const e of s.round.wave)
        expect(at(round, e.id)).toBeCloseTo(e.at + (e.lane === busy ? 8 : 0));
  });
  it("lets the goat answer whoever bites a wall", () => {
    const bitten = (id) => {
      let s = visited("goat");
      for (const lane of [0, 1, 2]) put(s.round, `${lane}-0`, "wall");
      s = command(answer(s, id), { type: "start" });
      for (let i = 0; i < 900; i++) s = advance(s, 0.05);
      return s.round.stats.kills;
    };
    expect(bitten("butt")).toBeGreaterThan(bitten("milk"));
  });
  it("puts each promised thing in the box, and the same one every time", () => {
    const found = new Set();
    for (let seed = 0; seed < 40; seed++) {
      const s = visited("pedlar", seed);
      s.round.heart = 50;
      const opened = answer(s, "box").round;
      const { box } = opened.tonight;
      found.add(box);
      expect(answer(s, "box").round.tonight.box).toBe(box);
      expect(opened.glow).toBe(box === "purse" ? 115 : 91);
      expect(opened.heart).toBe(box === "salve" ? 75 : 50);
    }
    expect([...found].sort()).toEqual(Object.keys(BOX).sort());
  });
});
