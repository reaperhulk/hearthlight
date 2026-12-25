import { expect, it } from "vitest";
import { freshGame, startGame } from "../../engine/campaign.js";
import {
  compared,
  handedCode,
  handedLink,
  readHanded,
  waitingOn,
} from "../handed.js";

const saved = (over) => ({
  ...freshGame(),
  wins: { first: 1, meadow: 1, marsh: 1 },
  tiers: { first: 1, meadow: 2, marsh: 1 },
  ...over,
});
const finished = (over) => ({
  ...startGame(
    { ...saved(), kit: "ranger", shelf: ["quilt", "nails"] },
    "meadow",
    4123456789,
    false,
    "standard",
    1,
  ).round,
  completed: 4,
  heart: 61.2,
  ...over,
});
it("carries a whole vigil in a link and nothing about the player", () => {
  const link = handedLink(finished(), {
    origin: "https://example.test",
    pathname: "/hearthlight/",
  });
  expect(link).toBe(
    "https://example.test/hearthlight/#vigil=meadow.1w6v7j9.1.standard.0.ranger.quilt_nails.4.62".replace(
      "1w6v7j9",
      (4123456789).toString(36),
    ),
  );
  expect(readHanded(link.split("=")[1])).toEqual({
    town: "meadow",
    seed: 4123456789,
    tier: 1,
    challenge: "standard",
    endless: false,
    loan: { kit: "ranger", keepsakes: ["quilt", "nails"] },
    nights: 4,
    heart: 62,
  });
});
it("refuses anything that is not a vigil", () => {
  const good = handedCode(finished()).split(".");
  for (const [at, bad] of [
    [0, "constructor"],
    [0, ""],
    [1, "zzzzzzzzzz"],
    [1, "-1"],
    [2, "9"],
    [2, "1e0"],
    [3, "toString"],
    [4, "2"],
    [5, "__proto__"],
    [6, "quilt_quilt"],
    [6, "quilt_nails_wick"],
    [7, "NaN"],
    [8, "101"],
  ])
    expect(readHanded(good.with(at, bad).join("."))).toBeNull();
  expect(readHanded(null)).toBeNull();
  expect(readHanded("meadow")).toBeNull();
});
it("says what has to be saved first", () => {
  const v = readHanded(handedCode(finished()));
  expect(waitingOn(saved(), v)).toBeNull();
  expect(waitingOn(freshGame(), v)).toMatch(/^Save .+ first/);
  expect(waitingOn(saved(), { ...v, tier: 3 })).toMatch(/first\.$/);
  expect(
    waitingOn(saved({ wins: { first: 1 } }), { ...v, tier: 0, endless: true }),
  ).toMatch(/once first/);
});
it("compares nights before the Hearth", () => {
  const v = readHanded(handedCode(finished()));
  expect(compared(v, finished({ completed: 5, heart: 0 }))).toMatch(/better/);
  expect(compared(v, finished({ heart: 20 }))).toMatch(/Theirs stands/);
  expect(compared(v, finished())).toMatch(/even/);
});
