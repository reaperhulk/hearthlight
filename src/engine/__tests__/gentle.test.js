import { describe, expect, it } from "vitest";
import {
  GENTLE,
  command,
  freshGame,
  healthOf,
  migrateGame,
  replayRound,
  startGame,
  struggled,
} from "../campaign.js";
import { newDeeds } from "../deeds.js";
import { finishCampaign } from "../../../scripts/campaign-balance.js";

const begun = { ...freshGame(), wins: { first: 1 } };
const fell = (town) => ({ town, outcome: "lost", nights: 3, seed: 1 });
const telling = (challenge, options = {}) =>
  startGame(
    { ...begun, ...options.state },
    "meadow",
    9,
    options.endless,
    challenge,
    options.tier,
  );

describe("a gentler telling", () => {
  it("is offered after two falls in a town that is not saved yet", () => {
    const once = { ...begun, history: [fell("meadow"), fell("marsh")] };
    expect(struggled(once, "meadow")).toBe(false);
    expect(struggled(once, "meadow", 1)).toBe(true);
    const twice = { ...begun, history: [fell("meadow"), fell("meadow")] };
    expect(struggled(twice, "meadow")).toBe(true);
    twice.wins = { first: 1, meadow: 1 };
    expect(struggled(twice, "meadow")).toBe(false);
  });
  it("lightens every enemy and lends a flare, on the first telling only", () => {
    const plain = telling("standard").round,
      soft = telling(GENTLE).round;
    expect(soft.wave).toEqual(plain.wave);
    expect(healthOf(soft, "brute") / healthOf(plain, "brute")).toBeCloseTo(
      0.75,
      1,
    );
    const dusk = (s) => command(s, { type: "start" }).round.bursts;
    expect(dusk(telling(GENTLE))).toBe(dusk(telling("standard")) + 1);
    const state = { wins: { first: 1, meadow: 1 }, tiers: { meadow: 3 } };
    expect(telling(GENTLE, { state, tier: 1 }).round).toBeNull();
    expect(telling(GENTLE, { state, endless: true }).round).toBeNull();
    expect(telling("sideways").round).toBeNull();
  });
  it("saves the town, without deeds or marks", () => {
    const done = finishCampaign(telling(GENTLE));
    expect(done.round.phase).toBe("won");
    expect(newDeeds(done, done.round)).toEqual([]);
    expect(replayRound(done.round).round).toEqual(done.round);
    const home = command(done, { type: "collect" });
    expect(home.wins.meadow).toBe(1);
    expect(home.mastery.meadow).toEqual(["saved"]);
  });
  it("survives a save", () => {
    const saved = JSON.parse(JSON.stringify(telling(GENTLE)));
    expect(migrateGame(saved).round.challenge).toBe(GENTLE);
  });
});
