import { describe, expect, test } from "vitest";
import {
  advance,
  canTurnBack,
  command,
  freshGame,
  migrateGame,
  replayRound,
  reward,
  startGame,
  turnBack,
} from "../campaign.js";
import { newDeeds } from "../deeds.js";

const saved = { ...freshGame(), wins: { first: 1, meadow: 1 } };
const build = (s, building, slot) =>
  command(s, { type: "build", building, slot });
// A few towers last a night or two, and then the town falls.
function fall(state = saved, town = "meadow", challenge = "standard") {
  let s = startGame(state, town, 7, false, challenge, 0);
  for (const slot of s.round.slots.filter((x) => x.id.endsWith("-1")))
    s = build(s, "tower", slot.id);
  const mornings = [s];
  for (let i = 0; i < 12 && s.round.phase !== "lost"; i++) {
    if (s.round.offers.length)
      s = command(s, { type: "blessing", id: s.round.offers[0] });
    s = command(s, { type: "start" });
    for (let t = 0; t < 900 && s.round.phase === "night"; t++)
      s = advance(s, 1);
    if (s.round.phase === "day") mornings.push(s);
  }
  return { s, mornings };
}

describe("going back to the morning before a town fell", () => {
  const { s, mornings } = fall();
  test("returns the very morning, and only once", () => {
    expect(s.round.phase).toBe("lost");
    expect(s.round.night).toBeGreaterThan(1);
    expect(canTurnBack(s.round)).toBe(true);
    const back = turnBack(s);
    const morning = mornings.at(-1).round;
    for (const key of ["night", "heart", "glow", "slots", "wave", "offers"])
      expect(back.round[key]).toEqual(morning[key]);
    expect(back.embers).toBe(s.embers);
    expect(back.round.again).toBe(true);
    expect(canTurnBack({ ...back.round, phase: "lost" })).toBe(false);
  });
  test("survives a save, and the whole vigil still replays", () => {
    let back = migrateGame(JSON.parse(JSON.stringify(turnBack(s))));
    expect(back.round.again).toBe(true);
    if (back.round.offers.length)
      back = command(back, { type: "blessing", id: back.round.offers[0] });
    back = command(back, { type: "start" });
    back = advance(back, 5);
    expect(replayRound(back.round).round).toMatchObject({
      again: true,
      time: back.round.time,
      heart: back.round.heart,
      enemies: back.round.enemies,
    });
  });
  test("costs half the Beacon, the oath and the deeds", () => {
    const won = { ...s.round, phase: "won", challenge: "no-bursts" };
    const second = { ...won, again: true };
    expect(reward(second)).toBeLessThan(reward(won));
    expect(newDeeds(s, won).length).toBeGreaterThan(0);
    expect(newDeeds(s, second)).toEqual([]);
    const home = command({ ...s, round: second }, { type: "collect" });
    expect(home.wins.meadow).toBe(2);
    expect(home.mastery.meadow).toEqual(["saved"]);
  });
  test("is not offered where falling is the ending", () => {
    for (const change of [
      { endless: true },
      { road: { leg: 0 } },
      { scenario: {} },
      { night: 1 },
      { phase: "retired" },
      { replayTruncated: true },
    ])
      expect(canTurnBack({ ...s.round, ...change })).toBe(false);
  });
});
