import { describe, expect, it } from "vitest";
import { freshGame } from "../../engine/campaign.js";
import { KEEPSAKES, KITS } from "../../engine/content.js";
import { dailySeed, dailyVigil, weekOfVigils } from "../daily.js";

describe("today’s vigil", () => {
  // Across a month and a year, where day arithmetic goes wrong.
  const now = new Date(2027, 0, 2, 23, 30);
  const tried = (date, outcome, nights) => ({
    town: "meadow",
    seed: dailySeed(new Date(...date)),
    outcome,
    nights,
  });
  it("reads the last seven days back from the chronicle", () => {
    const state = {
      ...freshGame(),
      history: [
        tried([2026, 11, 26], "won", 6),
        tried([2026, 11, 27], "won", 6),
        tried([2026, 11, 31], "lost", 2),
        tried([2026, 11, 31], "lost", 4),
        tried([2027, 0, 2], "lost", 1),
        tried([2027, 0, 2], "won", 6),
        { town: "meadow", seed: 42, outcome: "won", nights: 6 },
      ],
    };
    const week = weekOfVigils(state, now);
    expect(week.map((d) => d.saved)).toEqual([
      true,
      false,
      false,
      false,
      false,
      false,
      true,
    ]);
    expect(week.map((d) => d.tried)).toEqual([
      true,
      false,
      false,
      false,
      true,
      false,
      true,
    ]);
    expect(week[4].nights).toBe(4);
  });
  it("lends the same kit and keepsake to everyone, for a day", () => {
    const rich = {
      ...freshGame(),
      wins: { first: 1, meadow: 1, marsh: 1 },
      kits: Object.keys(KITS),
    };
    const poor = { ...freshGame(), wins: { first: 1 } };
    const lent = new Set();
    for (let day = 1; day < 60; day++) {
      const date = new Date(2026, 0, day);
      const { loan } = dailyVigil(rich, date);
      expect(dailyVigil(poor, date).loan).toEqual(loan);
      expect(KITS).toHaveProperty(loan.kit);
      expect(KEEPSAKES[loan.keepsakes[0]].cost).toBeGreaterThan(0);
      lent.add(loan.kit);
    }
    expect(lent.size).toBe(Object.keys(KITS).length);
  });
  it("only ever asks for a town already saved", () => {
    const state = { ...freshGame(), wins: { first: 1, marsh: 1 } };
    for (let day = 1; day < 60; day++)
      expect(["first", "marsh"]).toContain(
        dailyVigil(state, new Date(2026, 0, day)).town,
      );
  });
});
