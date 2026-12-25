import { createMap, mapLanes, routePoint } from "../engine/content.js";

// Road names sit beside their entrance, clear of plots, roads and each other.
// Sizes assume the narrowest phone, where a label covers the most ground.
const HALF_W = 0.105,
  HALF_H = 0.062;
const cache = new WeakMap(),
  authored = new Map();
export function roadLabels(town, rules = 5, layout = null) {
  if (layout && cache.has(layout)) return cache.get(layout);
  const key = `${town}:${rules}`;
  if (!layout && authored.has(key)) return authored.get(key);
  const { slots } = createMap(town, rules, layout);
  const lanes = mapLanes(town);
  const roads = lanes.map((lane) =>
    Array.from({ length: 34 }, (_, i) =>
      routePoint(lane, i / 33, town, rules, layout),
    ),
  );
  const chosen = [];
  for (const road of roads) {
    const entry = road[2];
    let best = null;
    for (let x = 0.12; x <= 0.881; x += 0.02)
      for (let y = 0.075; y <= 0.92; y += 0.02) {
        const away = Math.hypot(x - entry.x, y - entry.y);
        if (away > 0.36) continue;
        let cost = away;
        const covers = (p, padX, padY) =>
          Math.abs(p.x - x) < HALF_W + padX &&
          Math.abs(p.y - y) < HALF_H + padY;
        for (const slot of slots) {
          if (covers(slot, 0.036, 0.036)) cost += 5;
          // Towers rise above their plot.
          else if (covers({ x: slot.x, y: slot.y - 0.06 }, 0.03, 0.035))
            cost += 0.4;
        }
        for (const other of roads)
          for (const p of other) if (covers(p, 0.012, 0.012)) cost += 0.3;
        for (const label of chosen)
          if (
            Math.abs(label.x - x) < HALF_W * 2 &&
            Math.abs(label.y - y) < HALF_H * 2
          )
            cost += 5;
        // Nothing hides the lighthouse.
        if (town === "shore" && Math.abs(x - 0.825) < 0.15 && y < 0.27)
          cost += 5;
        // The night timeline sits along the bottom edge.
        if (Math.abs(x - 0.5) < 0.42 && y > 0.75) cost += 2;
        if (Math.hypot(x - 0.5, y - 0.5) < 0.2) cost += 1;
        if (!best || cost < best.cost) best = { x, y, cost };
      }
    chosen.push(best);
  }
  if (layout) cache.set(layout, chosen);
  else authored.set(key, chosen);
  return chosen;
}
