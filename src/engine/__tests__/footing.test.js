import { describe, expect, it } from "vitest";
import {
  FOOTING,
  advance,
  command,
  freshGame,
  migrateGame,
  planted,
  running,
  startGame,
  wardenDamage,
} from "../campaign.js";

// One slow brute on the first road, and a Warden with a single lesson.
function night(lesson, skies) {
  let s = startGame(
    { ...freshGame(), wins: { first: 1 } },
    "meadow",
    4,
    false,
    "standard",
    0,
    skies,
  );
  s.round.blessings.push(lesson);
  s = command(s, { type: "start" });
  s.round.wave = s.round.wave.map((e, i) => ({
    ...e,
    type: "brute",
    lane: 0,
    at: i ? 500 : 1,
  }));
  return s;
}
const go = (s, lane, progress = 0.5) =>
  command(s, { type: "rally", lane, progress, mode: "hold" });
function run(state, seconds) {
  let s = state;
  for (let t = 0; t < seconds - 1e-9; t += 0.1) s = advance(s, 0.1);
  return s;
}

describe("the Warden's footing", () => {
  it("strikes harder once he has kept to one spot, until he moves", () => {
    let s = run(go(night("stand"), 0), 2);
    s = run(s, 4);
    expect(planted(s.round)).toBe(true);
    const set = wardenDamage(s.round);
    s = run(go(s, 1), 1);
    expect(planted(s.round)).toBe(false);
    expect(set).toBeCloseTo(wardenDamage(s.round) * FOOTING.stand);
  });
  it("lands one heavy blow after a run, and then ordinary ones", () => {
    let s = run(go(night("stride"), 1, 0.4), 4);
    expect(running(s.round)).toBe(true);
    const heavy = wardenDamage(s.round);
    s = go(s, 0, 0.3);
    const blows = [];
    let hp = null;
    for (let t = 0; t < 14; t += 0.1) {
      s = advance(s, 0.1);
      const foe = s.round.enemies[0];
      if (foe && hp !== null && foe.hp < hp) blows.push(hp - foe.hp);
      hp = foe?.hp ?? null;
    }
    expect(blows.length).toBeGreaterThan(2);
    expect(blows[0]).toBeCloseTo(heavy);
    expect(blows[1]).toBeCloseTo(heavy / FOOTING.stride);
    expect(s.round.events.filter((e) => e.type === "charge").length).toBe(1);
  });
  it("leaves vigils already begun as they were", () => {
    for (const lesson of ["stand", "stride"]) {
      const s = run(go(night(lesson, 15), 0), 6);
      expect(planted(s.round) || running(s.round)).toBe(false);
      expect(s.round.warden).not.toHaveProperty("still");
      expect(s.round.warden).not.toHaveProperty("run");
    }
  });
  it("survives a reload, and refuses nonsense", () => {
    const s = run(go(night("stand"), 0), 5);
    const back = migrateGame(JSON.parse(JSON.stringify(s)));
    expect(back.round.warden).toEqual(s.round.warden);
    const bad = JSON.parse(JSON.stringify(s));
    bad.round.warden.still = "long";
    expect(migrateGame(bad).round).toBeFalsy();
  });
});
