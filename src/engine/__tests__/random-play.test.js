import { describe, expect, it } from "vitest";
import {
  advance,
  command,
  freshGame,
  maxHp,
  migrateGame,
  replayRound,
  startGame,
} from "../campaign.js";
import {
  BUILDINGS,
  KEEPSAKES,
  KITS,
  OATHS,
  TOWNS,
  VISITORS,
} from "../content.js";
import { nightAction, planDay } from "../../../scripts/campaign-balance.js";

// Half a sensible keeper, half a cat on the keyboard. Whatever they do, the
// vigil stays whole, reloads as it was, and replays to the same dawn.
function sequence(seed) {
  let x = seed >>> 0;
  const next = () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 2 ** 32;
  };
  return { next, pick: (list) => list[Math.floor(next() * list.length)] };
}
const every = (value) =>
  Object.fromEntries(Object.keys(TOWNS).map((id) => [id, value]));

function daytime(r, { next, pick }) {
  if (r.offers.length) return { type: "blessing", id: pick(r.offers) };
  if (r.visitor && next() < 0.5)
    return {
      type: "visitor",
      id: pick(Object.keys(VISITORS[r.visitor].options)),
    };
  const slot = pick(r.slots);
  return pick([
    { type: "build", slot: slot.id, building: pick(Object.keys(BUILDINGS)) },
    { type: "build", slot: slot.id, building: pick(Object.keys(BUILDINGS)) },
    { type: "repair", slot: slot.id },
    {
      type: "upgrade",
      slot: slot.id,
      branch: pick(
        Object.keys(BUILDINGS[slot.building?.type || "wall"].branches),
      ),
    },
    { type: "craft", slot: slot.id },
    { type: "move", slot: slot.id, to: pick(r.slots).id },
    { type: "sell", slot: slot.id },
    { type: "tend" },
    { type: "undo" },
    { type: "start" },
  ]);
}
function nighttime(r, { next, pick }) {
  const lane = Math.floor(next() * 4);
  return pick([
    { type: "rally", lane, mode: "guard" },
    { type: "rally", lane, mode: "hold", progress: next() },
    { type: "burst", lane },
    { type: "mend", lane },
    { type: "beckon" },
    { type: "fetch", id: pick(r.wisps)?.id },
  ]);
}

describe("random play", () => {
  it.each(Object.keys(TOWNS).flatMap((town) => [1, 2].map((n) => [town, n])))(
    "keeps %s whole, seed %i",
    (town, seed) => {
      const chance = sequence(seed * 7919 + town.length);
      const { next, pick } = chance;
      const oath = pick(["standard", ...Object.keys(OATHS)]);
      let s = startGame(
        {
          ...freshGame(),
          wins: every(1),
          tiers: every(4),
          keepsakes: Object.keys(KEEPSAKES),
          shelf: [pick(Object.keys(KEEPSAKES))],
          unlocked: Object.keys(KITS),
          kit: pick(Object.keys(KITS)),
        },
        town,
        seed * 104729,
        oath === "standard" && next() < 0.3,
        oath,
        Math.floor(next() * 3),
      );
      for (
        let i = 0;
        i < 2000 && ["day", "night"].includes(s.round.phase);
        i++
      ) {
        if (s.round.phase === "day")
          s = next() < 0.25 ? planDay(s) : command(s, daytime(s.round, chance));
        else {
          if (s.round.paused) s = command(s, { type: "pause" });
          s =
            next() < 0.7
              ? nightAction(s)
              : command(s, nighttime(s.round, chance));
          s = advance(s, 1);
        }
        const r = s.round;
        expect(r.heart >= 0 && r.heart <= 100 && r.glow >= 0).toBe(true);
        for (const { building } of r.slots)
          if (building) {
            expect(building.hp).toBeGreaterThan(0);
            expect(building.hp).toBeLessThanOrEqual(maxHp(building, r) + 1e-6);
          }
        for (const e of r.enemies)
          expect(e.progress >= 0 && e.progress <= 1).toBe(true);
        if (i % 40 === 0) {
          const back = migrateGame(JSON.parse(JSON.stringify(s))).round;
          expect(back).toMatchObject({ glow: r.glow, offers: r.offers });
        }
      }
      if (!s.round.replayTruncated)
        expect({ ...replayRound(s.round).round, undo: null }).toEqual({
          ...s.round,
          undo: null,
        });
    },
  );
});
