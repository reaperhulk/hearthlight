import { describe, expect, it } from "vitest";
import { freshGame, startGame } from "../../engine/campaign.js";
import { nightMarks, shareText } from "../share.js";

const lost = {
  ...startGame(freshGame(), "first", 3).round,
  phase: "lost",
  night: 3,
  completed: 2,
  heart: 0,
  waveHistory: [
    { night: 1, heart: 100, seconds: 20 },
    { night: 2, heart: 41.5, seconds: 20 },
  ],
};
describe("the chronicle of a vigil", () => {
  it("shows every dawn and the night that ended it", () => {
    expect(nightMarks(lost).map((m) => m.heart)).toEqual([100, 42, 0]);
  });
  it("shares the shape of a vigil and nothing about the player", () => {
    expect(shareText(lost, "25 December")).toBe(
      "♨ Hearthlight · Vigil of 25 December\nThe First Fire\n🟩🟧⬛\n2 of 3 nights held",
    );
  });
});
