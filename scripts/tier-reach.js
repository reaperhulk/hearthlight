import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import {
  advance,
  command,
  freshGame,
  maxHp,
  startGame,
} from "../src/engine/campaign.js";
import { TIERS, TOWNS } from "../src/engine/content.js";
import { nightAction, SEEDS } from "./campaign-balance.js";

// Reachability proof for the hardest tier: a practised, late-unlock player
// who swaps old farms for bells. It says nothing about how the tier feels.
const PRIORITY = {
  chain: 9,
  watch: 8,
  steady: 8,
  gleaning: 7,
  reserves: 6,
  sear: 6,
  shelter: 5,
  mortar: 5,
  kindle: 4,
  thrift: 4,
  mend: 4,
  reach: 3,
  salvage: 3,
  last: 3,
  bright: 8,
  fed: 7,
  echo: 6,
  muster: 6,
  orchard: 6,
  pyre: 3,
  stride: 6,
  arc: 9,
  stand: 8,
  lamp: 7,
};
const GREETING = {
  mason: "trade",
  travellers: "shelter",
  chandler: "wick",
  fletcher: "arrows",
  crow: "wager",
  drummer: "drill",
  beekeeper: "hives",
  lamplighter: "ladder",
  twins: "stand",
  child: "home",
  tinker: "polish",
  smith: "temper",
  mapmaker: "detour",
  goat: "butt",
  pedlar: "box",
};
export function veteranDay(state) {
  let s = state;
  const act = (action) => {
    s = command(s, action);
  };
  const at = (slot) => s.round.slots.find((x) => x.id === slot).building;
  const last = TOWNS[s.round.town].nights;
  if (s.round.offers.length)
    act({
      type: "blessing",
      id: [...s.round.offers].sort((a, b) => PRIORITY[b] - PRIORITY[a])[0],
    });
  if (s.round.visitor) act({ type: "visitor", id: GREETING[s.round.visitor] });
  const load = {};
  for (const e of s.round.wave) load[e.lane] = (load[e.lane] || 0) + 1;
  const lanes = Object.keys(load).sort((a, b) => load[b] - load[a]);
  const all = [...new Set(s.round.slots.map((x) => x.lane))];
  for (const slot of s.round.slots)
    if (slot.building && slot.building.hp < maxHp(slot.building, s.round) * 0.6)
      act({ type: "repair", slot: slot.id });
  if (s.round.night === 1)
    for (const lane of lanes.slice(0, 1))
      act({ type: "build", slot: `${lane}-1`, building: "tower" });
  if (s.round.night <= 3)
    for (const lane of all)
      act({ type: "build", slot: `${lane}-2`, building: "farm" });
  for (const lane of lanes) {
    act({ type: "build", slot: `${lane}-1`, building: "tower" });
    act({ type: "build", slot: `${lane}-0`, building: "wall" });
  }
  if (s.round.night <= 3)
    for (const lane of all)
      act({ type: "upgrade", slot: `${lane}-2`, branch: "harvest" });
  if (s.round.night >= last - 1)
    for (const lane of lanes) {
      if (at(`${lane}-2`)?.type === "farm" && s.round.glow >= 17)
        act({ type: "sell", slot: `${lane}-2` });
      act({ type: "build", slot: `${lane}-2`, building: "bell" });
      act({ type: "upgrade", slot: `${lane}-2`, branch: "toll" });
    }
  for (const lane of lanes)
    act({ type: "build", slot: `${lane}-3`, building: "lantern" });
  for (const lane of lanes) {
    act({ type: "upgrade", slot: `${lane}-1`, branch: "volley" });
    act({ type: "upgrade", slot: `${lane}-3`, branch: "courage" });
    act({ type: "upgrade", slot: `${lane}-0`, branch: "stone" });
  }
  return command(s, { type: "start" });
}
export function playTier(town, tier, seed, kit = "ranger") {
  const all = (n) =>
    Object.fromEntries(Object.keys(TOWNS).map((id) => [id, n]));
  let s = {
    ...freshGame(),
    wins: all(1),
    tiers: all(TIERS.length),
    kit,
    shelf: ["spyglass", "wick"],
  };
  s = startGame(s, town, seed, false, "standard", tier);
  for (let i = 0; i < 12000 && ["day", "night"].includes(s.round.phase); i++) {
    if (s.round.phase === "day") s = veteranDay(s);
    if (i % 5 === 0) s = nightAction(s);
    s = advance(s, 0.1);
  }
  return s;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const top = TIERS.length - 1;
  for (const town of Object.keys(TOWNS)) {
    const runs = SEEDS.map((seed) => playTier(town, top, seed).round);
    const won = runs.filter((r) => r.phase === "won").length;
    console.log(
      `${town.padEnd(7)} ${TIERS[top].name}: ${won}/${runs.length} won; nights ${runs.map((r) => r.completed).join(" ")}; Hearth ${runs.map((r) => Math.round(r.heart)).join(" ")}`,
    );
    assert.ok(won > 0, `${town} cannot be finished on its hardest tier`);
  }
}
