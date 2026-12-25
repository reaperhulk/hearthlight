import { describe, expect, it } from "vitest";
import {
  advance,
  command,
  freshGame,
  migrateGame,
  replayRound,
  startGame,
  traveller,
} from "../campaign.js";
import { TOWNS, mapLanes, routePoint } from "../content.js";
import { newDeeds } from "../deeds.js";
import { WAYFARER, WAYFARERS } from "../wayfarers.js";

const wins = Object.fromEntries(Object.keys(TOWNS).map((id) => [id, 1]));
const vigil = (town, seed, skies) =>
  startGame({ ...freshGame(), wins }, town, seed, false, "standard", 0, skies);
// A second dusk with somebody due, and the wave as it was drawn.
function expected() {
  for (let seed = 1; ; seed++) {
    const s = vigil("meadow", seed);
    s.round.night = 2;
    if (traveller(s.round)) return s;
  }
}
const lone = (s, enemy) => {
  let n = command(s, { type: "start" });
  n.round.wave = [{ ...n.round.wave[0], id: "late", at: 500, spawned: false }];
  n.round.enemies = enemy ? [enemy] : [];
  return n;
};
const makeFoe = () => {
  let s = command(vigil("meadow", 1), { type: "start" });
  while (!s.round.enemies.length) s = advance(s, 0.1);
  return s.round.enemies[0];
};
const spot = (r, lane, progress) =>
  routePoint(mapLanes(r.town)[lane], progress, r.town, r.rules, r.layout);
const until = (s, state, seconds = 120) => {
  for (
    let i = 0;
    i < seconds * 10 && s.round.tonight.guest?.state !== state;
    i++
  )
    s = advance(s, 0.1);
  return s;
};

describe("somebody on the road", () => {
  it("is settled by the seed and night, and never on a first or last one", () => {
    let seen = 0;
    for (const town of Object.keys(TOWNS))
      for (let seed = 0; seed < 20; seed++) {
        const { round } = vigil(town, seed);
        expect(traveller(round)).toBeNull();
        expect(traveller({ ...round, night: TOWNS[town].nights })).toBeNull();
        const second = { ...round, night: 2 };
        const who = traveller(second);
        expect(traveller({ ...second, glow: 900, heart: 3 })).toEqual(who);
        if (who) {
          seen++;
          expect(second.wave.some((e) => e.lane === who.lane)).toBe(true);
        }
        expect(traveller({ ...second, skies: 18 })).toBeNull();
      }
    expect(traveller({ ...vigil("first", 1).round, night: 2 })).toBeNull();
    expect(seen).toBeGreaterThan(50);
  });
  it("walks to the fire on a clear road, and pays for the bed", () => {
    const s = lone(expected()),
      before = s.round.glow;
    const home = until(s, "home");
    expect(home.round.tonight.guest.state).toBe("home");
    expect(home.round.guests).toEqual([home.round.tonight.guest.name]);
    expect(home.round.glow).toBe(before + WAYFARER.glow);
    expect(home.round.phase).toBe("night");
  });
  it("signs the guest book when the vigil ends, whatever its end", () => {
    let s = until(lone(expected()), "home");
    const [name] = s.round.guests;
    s = command(command(s, { type: "retire" }), { type: "collect" });
    expect(s.round).toBeNull();
    expect(s.guestbook).toEqual({ [name]: 1 });
    expect(
      migrateGame({ ...s, guestbook: { [name]: 2, Nobody: 4 } }),
    ).toMatchObject({ guestbook: { [name]: 2 } });
    expect(migrateGame({ ...s, guestbook: { Nobody: 4 } }).guestbook).toEqual(
      {},
    );
  });
  it("gives a deed for the last empty line, and only then", () => {
    const names = WAYFARERS.map((w) => w.name);
    const r = {
      ...vigil("meadow", 1).round,
      phase: "lost",
      guests: [names[0]],
    };
    const signed = Object.fromEntries(names.slice(1).map((n) => [n, 1]));
    expect(newDeeds({ deeds: [], guestbook: signed }, r)).toContain("twelve");
    delete signed[names[5]];
    expect(newDeeds({ deeds: [], guestbook: signed }, r)).not.toContain(
      "twelve",
    );
  });
  it("is frightened off by an enemy, but not beside the Warden", () => {
    const meet = (escorted) => {
      let s = until(lone(expected()), "walking");
      const { lane } = s.round.tonight.guest;
      s.round.enemies = [
        { ...makeFoe(), lane, progress: 0.03, hp: 900, maxHp: 900 },
      ];
      for (let i = 0; i < 400; i++) {
        const g = s.round.tonight.guest;
        if (g.state !== "walking") break;
        s.round.enemies.forEach((e) => (e.progress = g.progress));
        if (escorted) {
          s = command(s, { type: "rally", lane, progress: g.progress });
          s.round.warden.x = s.round.warden.targetX;
          s.round.warden.y = s.round.warden.targetY;
        }
        s = advance(s, 0.1);
      }
      return s;
    };
    const alone = meet(false);
    expect(alone.round.tonight.guest.state).toBe("hidden");
    expect(alone.round.guests).toBeUndefined();
    expect(meet(true).round.tonight.guest.state).toBe("home");
  });
  it("keeps a guarding Warden beside them, unless the Hearth is close to harm", () => {
    const s = until(lone(expected()), "walking");
    const { lane } = s.round.tonight.guest;
    const foe = { ...makeFoe(), lane, progress: 0.5 };
    const heading = (state) => {
      const n = advance(command(state, { type: "rally", lane }), 0.1).round;
      const gap = (progress) =>
        Math.hypot(
          n.warden.targetX - spot(n, lane, progress).x,
          n.warden.targetY - spot(n, lane, progress).y,
        );
      return gap(n.tonight.guest.progress) < 0.02 ? "guest" : "enemy";
    };
    s.round.enemies = [foe];
    expect(heading(s)).toBe("guest");
    s.round.enemies = [{ ...foe, progress: 0.85 }];
    expect(heading(s)).toBe("enemy");
    s.round.enemies = [foe];
    s.round.skies = 19;
    expect(heading(s)).toBe("enemy");
  });
  it("survives a save and a replay", () => {
    let s = command(expected(), { type: "start" });
    s = until(s, "walking");
    expect(s.round.tonight.guest.state).toBe("walking");
    const { round } = migrateGame(JSON.parse(JSON.stringify(s)));
    expect(round.tonight.guest).toEqual(s.round.tonight.guest);
    const broken = JSON.parse(JSON.stringify(s));
    broken.round.tonight.guest.lane = 40;
    expect(migrateGame(broken).round).toBeNull();

    let t = vigil("meadow", 3);
    for (let i = 0; i < 6000 && t.round.night < 4; i++) {
      if (t.round.phase === "day") {
        if (t.round.offers.length)
          t = command(t, { type: "blessing", id: t.round.offers[0] });
        for (const x of t.round.slots)
          t = command(t, {
            type: "build",
            building: x.index ? "tower" : "wall",
            slot: x.id,
          });
        t = command(t, { type: "start" });
      } else t = advance(t, 0.1);
      if (t.round.phase === "lost") break;
    }
    expect(replayRound(t.round).round).toEqual(t.round);
  });
});
