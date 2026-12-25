import { describe, it, expect } from "vitest";
import {
  advance,
  command,
  freshGame,
  startGame,
  replayRound,
} from "../../engine/campaign.js";
import {
  introduction,
  pauseForLesson,
  pauseForTip,
  tipFor,
  defeatExplanation,
  plainTower,
} from "../guidance.js";
import { finishCampaign } from "../../../scripts/campaign-balance.js";

describe("lessons and earned challenges", () => {
  it("teaches the wall then Warden and reaches dawn without a first-night tower", () => {
    let s = startGame(freshGame(), "first", 42);
    expect(s.round.slots[2].building.type).toBe("farm");
    expect(introduction(s.round).plot).toBe("0-0");
    s = command(s, { type: "build", slot: "0-0", building: "wall" });
    s = command(s, { type: "start" });
    for (let i = 0; i < 100 && !s.round.paused; i++)
      s = pauseForLesson(advance(s, 0.1));
    expect(s.round.lessons).toEqual(["wall"]);
    expect(s.round.heart).toBe(100);
    s = command(s, { type: "rally", lane: 0, progress: 0.33 });
    s = command(s, { type: "pause" });
    for (let i = 0; i < 600 && s.round.phase === "night"; i++)
      s = advance(s, 0.1);
    expect(s.round.phase).toBe("day");
    expect(s.round.heart).toBe(100);
    expect(s.round.dawnReport.income).toBe(40);
    expect(introduction(s.round).card).toBe("tower");
    s = command(s, { type: "build", slot: "1-1", building: "tower" });
    s = command(s, { type: "start" });
    s = command(s, { type: "rally", lane: 0, progress: 0.33 });
    for (let i = 0; i < 300 && !s.round.paused; i++)
      s = pauseForLesson(advance(s, 0.1));
    expect(s.round.lessons).toContain("burst");
    const { flare } = introduction(s.round).press;
    expect(s.round.enemies.some((e) => e.lane === flare)).toBe(true);
    expect(replayRound(s.round).round).toEqual(s.round);
  });
  it("never praises a wall that was not built", () => {
    let s = startGame(freshGame(), "first", 42);
    s = command(s, { type: "start" });
    for (let i = 0; i < 100 && !s.round.paused; i++)
      s = pauseForLesson(advance(s, 0.1));
    expect(s.round.lessons).toEqual(["wall"]);
    expect(introduction(s.round).title).not.toContain("wall");
    expect(introduction(s.round).press.guard).toBe(0);
  });
  it("records the actual breach chain and unused emergency response", () => {
    let s = startGame(freshGame(), "first", 42);
    s = command(s, { type: "build", slot: "0-0", building: "wall" });
    s = command(s, { type: "start" });
    for (let i = 0; i < 1200 && s.round.phase === "night"; i++)
      s = advance(s, 0.1);
    expect(s.round.phase).toBe("lost");
    const result = defeatExplanation(s.round);
    expect(result.chain[0]).toContain("Timber wall fell on North road");
    expect(result.chain.at(-1)).toContain("reached the Hearth");
    expect(result.advice).toContain("3 flare charges");
  });
  it("points out a village that spread without ever improving", () => {
    let s = startGame({ ...freshGame(), wins: { first: 1 } }, "meadow", 5);
    s.round.glow = 999;
    for (const { id, index } of s.round.slots.slice(0, 8))
      s = command(s, {
        type: "build",
        slot: id,
        building: index === 1 ? "tower" : "wall",
      });
    expect(plainTower(s.round)).toBeNull();
    s.round.night = 3;
    s.round.slots.find((x) => x.id === "1-1").building.kills = 4;
    expect(plainTower(s.round).id).toBe("1-1");
    expect(defeatExplanation(s.round).habit).toContain("8 buildings");
    s = command(s, { type: "upgrade", slot: "1-1", branch: "pierce" });
    expect(plainTower(s.round)).toBeNull();
    s = command(s, { type: "upgrade", slot: "0-1", branch: "volley" });
    expect(defeatExplanation(s.round).habit).toMatch(/^\d+ Glow was still/);
    s.round.glow = 20;
    expect(defeatExplanation(s.round).habit).toBeNull();
  });
  it("a no-burst challenge is locked until victory, completable and replayable", () => {
    const fresh = freshGame();
    expect(startGame(fresh, "first", 42, false, "no-bursts")).toBe(fresh);
    fresh.wins.first = 1;
    let s = startGame(fresh, "first", 42, false, "no-bursts");
    s = finishCampaign(s);
    expect(s.round.phase).toBe("won");
    expect(s.round.stats.bursts).toBe(0);
    expect(s.round.blessings).not.toContain("reserves");
    expect(replayRound(s.round).round).toEqual(s.round);
  });
});

it("keeps input diagnostics local and optional, including rejected purchases", () => {
  let s = startGame(freshGame());
  const rejected = { type: "upgrade", slot: "0-0", branch: "stone" };
  expect(command(s, rejected)).toBe(s);
  s = command(s, { type: "setting", key: "recording", value: true });
  s = command(s, rejected, 1234);
  expect(s.playtestLog.at(-1)).toMatchObject({
    type: "upgrade",
    accepted: false,
    wallTime: 1234,
  });
  s = finishCampaign(s);
  const round = s.round;
  s = command(s, { type: "collect" });
  expect(s.lastPlaytestRound).toEqual(round);
  expect(s.playtestLog.at(-1)).toMatchObject({
    type: "collect",
    accepted: true,
  });
});

describe("tips for the night", () => {
  const night = () => {
    let s = startGame({ ...freshGame(), wins: { first: 1 } }, "meadow", 7);
    for (const slot of s.round.slots.filter((x) => x.index === 1))
      s = command(s, { type: "build", building: "tower", slot: slot.id });
    s = command(s, { type: "start" });
    return structuredClone(s);
  };
  it("stops once for a wisp, and leaves the vigil replayable", () => {
    let s = pauseForTip(night());
    expect(s.tip).toBeNull();
    for (let i = 0; i < 3000 && !s.tip && s.round.phase === "night"; i++)
      s = pauseForTip(advance(s, 0.1));
    expect(s.round.paused).toBe(true);
    expect(tipFor(s).text.length).toBeGreaterThan(40);
    expect(replayRound(s.round).round).toEqual(s.round);
    const [seen] = s.tips;
    s = pauseForTip(command(s, { type: "pause" }));
    expect(s.tip).toBeNull();
    for (let i = 0; i < 600 && s.round.phase === "night"; i++) {
      s = pauseForTip(advance(s, 0.1));
      expect(s.tip).not.toBe(seen);
      if (s.round.paused) s = command(s, { type: "pause" });
    }
  });
  it("sends the Warden to a traveller, by the road they are on", () => {
    const s = night();
    s.round.tonight.guest = {
      name: "Ilse",
      lane: 1,
      at: 0,
      progress: 0.1,
      fear: 0,
      state: "walking",
    };
    let told = pauseForTip(s);
    expect(told.tip).toBe("rally");
    expect(tipFor(told).title).toContain("Ilse is on");
    expect(tipFor(told).press).toEqual({ guard: 1 });
    told = pauseForTip(command(told, { type: "rally", lane: 1 }));
    expect(told.round.warden.lane).toBe(1);
  });
  it("points at the road that needs mending", () => {
    const s = night();
    s.round.glow = 50;
    const slot = s.round.slots.find((x) => x.building);
    slot.building.hp = 3;
    s.round.enemies = [{ lane: slot.lane, progress: 0.1 }];
    s.round.wisps = [];
    const told = pauseForTip(s);
    expect(told.tip).toBe("mend");
    expect(tipFor(told).press).toEqual({ mend: slot.lane });
  });
  it("says nothing in the first town, or with the guide off", () => {
    const s = night();
    s.round.wisps = [{ id: "w", x: 0.5, y: 0.5, ttl: 9 }];
    expect(pauseForTip(s).tip).toBe("fetch");
    const quiet = { ...s, settings: { ...s.settings, guide: false } };
    expect(pauseForTip(quiet)).toBe(quiet);
    const first = { ...s, round: { ...s.round, town: "first" } };
    expect(pauseForTip(first)).toBe(first);
  });
});
