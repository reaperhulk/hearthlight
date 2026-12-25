import { describe, expect, it } from "vitest";
import {
  advance,
  climb,
  command,
  freshGame,
  healthOf,
  startGame,
} from "../campaign.js";
import { STORY, TIERS, TOWNS } from "../content.js";

const every = (n) =>
  Object.fromEntries(Object.keys(TOWNS).map((id) => [id, n]));
const saved = { ...freshGame(), wins: every(1), tiers: every(4) };
const vigil = (town, { tier = 0, endless = false, skies } = {}) =>
  startGame(saved, town, 4, endless, "standard", tier, skies).round;
const last = (r) => climb({ ...r, night: TOWNS[r.town].nights });

describe("a story that grows heavier", () => {
  it("leaves the first town and every first night alone", () => {
    expect(last(vigil("first"))).toBe(0);
    for (const town of STORY) expect(climb(vigil(town))).toBe(0);
  });
  it("climbs every night, and less in the harder tellings", () => {
    const r = vigil("hollow");
    for (let night = 2; night <= TOWNS.hollow.nights; night++)
      expect(climb({ ...r, night })).toBeGreaterThan(
        climb({ ...r, night: night - 1 }),
      );
    const weights = TIERS.map((_, tier) => last(vigil("hollow", { tier })));
    expect(weights).toEqual([...weights].sort((a, b) => b - a));
    expect(weights.at(-1)).toBe(0);
  });
  it("still leaves each telling heavier than the one before, every night", () => {
    for (const town of STORY.slice(1))
      for (let night = 1; night <= TOWNS[town].nights; night++) {
        const load = TIERS.map((def, tier) => {
          const late = night >= TOWNS[town].nights - 1 ? def.late : 1;
          return (
            def.might * late * (1 + climb({ ...vigil(town, { tier }), night }))
          );
        });
        for (let i = 1; i < load.length; i++)
          expect(load[i], `${town} ${night} ${i}`).toBeGreaterThan(load[i - 1]);
      }
  });
  it("reaches the enemies, but not endless or earlier vigils", () => {
    expect(last(vigil("marsh", { endless: true }))).toBe(0);
    expect(last(vigil("marsh", { skies: 17 }))).toBe(0);
    const health = (skies) => {
      let s = { ...saved, round: { ...vigil("marsh", { skies }), night: 5 } };
      s.round.wave = [
        { id: "5-0", type: "shade", lane: 0, at: 0.1, assault: 1 },
      ];
      s = advance(command(s, { type: "start" }), 0.5);
      const walked = s.round.enemies[0].maxHp;
      // The plan promised exactly this.
      expect(healthOf(s.round, "shade")).toBe(Math.round(walked));
      return walked;
    };
    expect(health(18) / health(17)).toBeCloseTo(1 + (0.75 * 4) / 5);
  });
});
