import { expect, it } from "vitest";
import {
  advance,
  command,
  freshGame,
  maxHp,
  replayRound,
  startGame,
} from "../campaign.js";
import { ENEMIES, TOWNS, makeWave } from "../content.js";

function night(type) {
  const state = freshGame();
  for (const id of Object.keys(TOWNS)) state.wins[id] = 1;
  const s = startGame(state, "marsh", 4);
  const { round: r } = s;
  for (const slot of r.slots)
    if (slot.id === "0-1" || slot.id === "2-1") {
      slot.building = { type: "lantern", branch: null, hp: 1, cooldown: 0 };
      slot.building.hp = maxHp(slot.building, r);
    }
  const [first] = r.wave;
  r.wave = [
    { ...first, id: "1-0", type, lane: 0, at: 0.1 },
    { ...first, id: "1-1", type: "shade", lane: 1, at: 200 },
  ];
  return command(s, { type: "start" });
}
const until = (state, done) => {
  let s = state;
  for (let i = 0; i < 1600 && !done(s.round); i++) s = advance(s, 0.05);
  expect(done(s.round)).toBeTruthy();
  return s;
};

it("puts out the lanterns near it, until it is stopped or banished", () => {
  let s = until(night("snuffer"), (r) => r.tonight.dark?.length);
  expect(s.round.tonight.dark).toEqual(["0-1"]);
  expect(s.round.events.at(-1).type).toBe("snuff");
  // A flare stops it for a moment, and the lamp comes back.
  const flared = advance(command(s, { type: "burst", lane: 0 }), 0.05);
  expect(flared.round.tonight.dark).toEqual([]);
  s = structuredClone(s);
  s.round.enemies[0].hp = 0.01;
  s.round.enemies[0].burn = 1;
  s.round.enemies[0].burnRate = 9;
  s = advance(s, 0.1);
  expect(s.round.enemies).toEqual([]);
  expect(s.round.tonight.dark).toEqual([]);
});
it("walks at full pace through a lantern it has put out", () => {
  const far = (type) => {
    const s = advance(night(type), 11);
    return s.round.enemies[0].progress / ENEMIES[type].speed;
  };
  expect(far("snuffer")).toBeGreaterThan(far("mist") * 1.1);
});
it("only comes to vigils that began after it was known", () => {
  const met = (edition) => {
    const found = new Set();
    for (const town of Object.keys(TOWNS))
      for (let n = 1; n <= TOWNS[town].nights; n++)
        for (let seed = 0; seed < 12; seed++)
          for (const tier of [0, 1, 2, 3])
            for (const e of makeWave(town, n, seed, tier, edition))
              if (e.type === "snuffer") found.add(`${town}${tier ? "+" : ""}`);
    return found;
  };
  expect([...met(10)]).toEqual([]);
  const now = met(11);
  expect(now.has("hollow")).toBe(true);
  expect(now.has("marsh")).toBe(false);
  expect(now.has("marsh+")).toBe(true);
  expect(now.has("first+")).toBe(false);
});
it("replays exactly", () => {
  const state = freshGame();
  for (const id of Object.keys(TOWNS)) state.wins[id] = 1;
  let s = startGame(state, "hollow", 3);
  s = command(s, { type: "build", slot: "0-1", building: "lantern" });
  s = command(s, { type: "start" });
  s = advance(s, 40);
  expect(replayRound(s.round).round).toEqual(s.round);
});
