import { maxHp } from "../../engine/campaign.js";
import { routePoint } from "../../engine/content.js";
import { TAU, blob, circle, ellipse, line, pt } from "./shapes.js";

// What the village does while the player plans. Only paint, and only by day.
const TONES = ["#7e9f94", "#c48f6a", "#a58bb0", "#8ba35e", "#b98a4e"];
const HATS = ["#c9a25c", "#6b4a32", "#a8584c"];

// tool swings from 0 (raised) to 1 (down).
function villager(ctx, x, y, i, { step = null, left = false, tool = null }) {
  const bob = step === null ? 0 : Math.abs(Math.sin(step)) * 1.6,
    side = left ? -1 : 1,
    lean = tool === null ? 0 : tool * 1.8 * side;
  ellipse(ctx, x, y + 8, 6, 2.2, "#10201a55");
  if (tool !== null) {
    const a = -1.9 + tool * 1.7;
    line(
      ctx,
      [
        [x + lean + side * 2, y + 1],
        [x + lean + side * (3 + Math.cos(a) * 11), y + 1 + Math.sin(a) * 11],
      ],
      "#6b4a2c",
      1.8,
    );
  }
  blob(
    ctx,
    [
      [x - 5, y + 7 - bob],
      [x - 3 + lean, y - 3 - bob],
      [x + 3 + lean, y - 3 - bob],
      [x + 5, y + 7 - bob],
    ],
    TONES[i % TONES.length],
    "#2b2a28",
    1,
  );
  circle(ctx, x + lean * 1.5, y - 6 - bob, 3, "#edc79a");
  ctx.fillStyle = HATS[i % HATS.length];
  ctx.fillRect(x + lean * 1.5 - 3.5, y - 10 - bob, 7, 3);
}
// Up slowly, down fast, and a breath between strokes.
const stroke = (clock, pace) => {
  const f = (clock * pace) % 1;
  return f < 0.55 ? 1 - f / 0.55 : f < 0.7 ? (f - 0.55) / 0.15 : 1;
};
const there = (f) => 1 - Math.abs((f % 2) - 1);

function walker(ctx, r, lane, clock, i) {
  // Nobody goes farther out than the last building that is standing.
  const out = Math.min(
    ...r.slots
      .filter((s) => s.lane === lane.id && s.building)
      .map((s) => s.progress),
  );
  if (!Number.isFinite(out)) return;
  const near = 0.93,
    pace = 0.055 / Math.max(0.12, near - out),
    f = clock * pace + i * 0.7;
  const at = (g) =>
    pt(
      routePoint(
        lane,
        near - (near - out - 0.02) * there(g),
        r.town,
        r.rules || 2,
        r.layout,
      ),
    );
  const here = at(f),
    next = at(f + 0.01);
  villager(ctx, here.x, here.y - 5, i + 1, {
    step: clock * 7 + i,
    left: next.x < here.x,
  });
}
function flock(ctx, clock) {
  const every = 23,
    turn = Math.floor(clock / every),
    f = (clock % every) / 9;
  if (f > 1) return;
  const across = turn % 2 ? 1 - f : f,
    high = 90 + ((turn * 173) % 420);
  for (let i = 0; i < 5; i++) {
    const row = Math.ceil(i / 2) * (i % 2 ? 1 : -1),
      x = -60 + across * 840 - Math.abs(row) * 15 * (turn % 2 ? -1 : 1),
      y = high + row * 12 + Math.sin(clock * 1.3) * 6 - f * 40,
      wing = Math.sin(clock * 9 + i * 1.7) * 4;
    ellipse(ctx, x + 14, y + 44, 5, 1.8, "#0f1f1a30");
    line(
      ctx,
      [
        [x - 6, y - wing],
        [x, y],
        [x + 6, y - wing],
      ],
      "#f3efe0",
      2.1,
    );
  }
}
export function paintDaylife(ctx, r, lanes, clock) {
  for (let i = 0; i < Math.min(4, 2 + r.completed); i++) {
    const a = clock * (i % 2 ? -0.16 : 0.13) + i * 1.9;
    villager(
      ctx,
      360 + Math.cos(a) * (62 + i * 5),
      366 + Math.sin(a) * (54 + i * 4),
      i,
      { step: clock * 6 + i, left: Math.sin(a) * (i % 2 ? -1 : 1) > 0 },
    );
  }
  lanes.forEach((lane, i) => walker(ctx, r, lane, clock, i));
  const worst = r.slots
    .filter((s) => s.building && s.building.hp < maxHp(s.building, r) * 0.75)
    .sort((a, b) => a.building.hp - b.building.hp)[0];
  r.slots
    .filter((s) => s.building?.type === "farm")
    .forEach((slot, i) => {
      const { x, y } = pt(slot);
      villager(ctx, x + (i % 2 ? 23 : -23), y + 10, i, {
        left: Boolean(i % 2),
        tool: stroke(clock + i * 0.8, 0.45),
      });
    });
  if (worst) {
    const { x, y } = pt(worst),
      down = stroke(clock, 1.1);
    villager(ctx, x + 27, y + 11, 4, { left: true, tool: down });
    if (down > 0.9)
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i - 1) * 0.7;
        circle(
          ctx,
          x + 14 + (Math.cos(a) * 8 * TAU) / 6,
          y + 6 + Math.sin(a) * 8,
          1.3,
          "#f5deb0",
        );
      }
  }
  flock(ctx, clock);
}
