import { describe, expect, it } from "vitest";
import {
  command,
  freshGame,
  maxHp,
  repairCost,
  startGame,
  worn,
} from "../campaign.js";

const village = (healths, glow, challenge = "standard") => {
  const s = startGame(
    { ...freshGame(), wins: { first: 1, meadow: 1 } },
    "meadow",
    3,
    false,
    challenge,
  );
  healths.forEach((share, i) => {
    const building = { type: "wall", branch: null, hp: 1, cooldown: 0 };
    building.hp = maxHp(building, s.round) * share;
    s.round.slots[i].building = building;
  });
  s.round.glow = glow;
  return s;
};
const whole = (s) =>
  s.round.slots
    .filter((x) => x.building)
    .map((x) => x.building.hp === maxHp(x.building, s.round));

describe("repairing the most worn buildings together", () => {
  it("leaves scratches, starts with the weakest and stops with the Glow", () => {
    const s = village([0.9, 0.6, 0.2, 0.4], 100);
    const cost = repairCost(s.round);
    const all = command(s, { type: "tend" });
    expect(whole(all)).toEqual([false, true, true, true]);
    expect(all.round.glow).toBe(100 - 3 * cost);
    expect(all.round.stats.repairs).toBe(3);
    const some = command(village([0.9, 0.6, 0.2, 0.4], cost * 2 + 1), {
      type: "tend",
    });
    expect(whole(some)).toEqual([false, false, true, true]);
    expect(some.round.glow).toBe(1);
  });
  it("is one change to undo", () => {
    const s = village([0.1, 0.2], 50);
    const back = command(command(s, { type: "tend" }), { type: "undo" });
    expect(back.round.slots).toEqual(s.round.slots);
    expect(back.round.glow).toBe(50);
  });
  it("does nothing under an oath without repairs, or with nothing worn", () => {
    const sworn = village([0.1, 0.2], 50, "no-repairs");
    expect(worn(sworn.round)).toEqual([]);
    expect(command(sworn, { type: "tend" })).toBe(sworn);
    const fine = village([1, 0.8], 50);
    expect(command(fine, { type: "tend" })).toBe(fine);
  });
});
