import { expect, it } from "vitest";
import * as old from "../legacy-v2/campaign.js";
import { advance, command, migrateGame, replayRound } from "../campaign.js";
it("resumes a pre-redesign battle and replays it under its original rules", () => {
  let s = old.startGame(old.freshGame(), "first", 42);
  s = old.command(s, { type: "build", slot: "0-0", building: "wall" });
  s = old.command(s, { type: "start" });
  s = old.advance(s, 9);
  const resumed = migrateGame(s);
  expect(resumed.round.paused).toBe(true);
  const active = command(resumed, { type: "pause" });
  const next = advance(active, 3);
  expect(next).toEqual(old.advance(active, 3));
  expect(replayRound(next.round).round).toEqual(next.round);
});

it("keeps the wall-first release's saves and replays compatible", async () => {
  const previous = await import("../legacy-v3/campaign.js");
  let s;
  const meta = previous.freshGame();
  meta.wins.first = 1;
  s = previous.startGame(meta, "meadow", 42);
  s = previous.command(s, { type: "start" });
  s = previous.advance(s, 10);
  const resumed = migrateGame(s);
  expect(resumed.round.rules).toBe(3);
  expect(replayRound(resumed.round).round).toEqual(resumed.round);
});

it("keeps vigils from before bells, visitors and tiers under their own rules", async () => {
  const previous = await import("../legacy-v4/campaign.js");
  const meta = previous.freshGame();
  meta.wins.first = 1;
  let s = previous.startGame(meta, "meadow", 42);
  s = previous.command(s, { type: "build", slot: "0-1", building: "tower" });
  s = previous.command(s, { type: "start" });
  s = previous.advance(s, 12);
  const resumed = migrateGame(s);
  expect(resumed.round.rules).toBe(4);
  expect(resumed.keepsakes).toEqual([]);
  expect(resumed.tiers.first).toBe(1);
  expect(replayRound(resumed.round).round).toEqual(resumed.round);
  const faster = command(resumed, { type: "setting", key: "speed", value: 3 });
  expect(faster.settings.speed).toBe(3);
  const active = command(faster, { type: "pause" });
  expect(advance(active, 20).round).toEqual(previous.advance(active, 20).round);
  // The old rules never knew the bell, so a mid-vigil order for one is refused.
  const day = previous.startGame(meta, "meadow", 42);
  expect(command(day, { type: "build", slot: "0-0", building: "bell" })).toBe(
    day,
  );
});
