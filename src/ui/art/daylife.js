import { maxHp } from "../../engine/campaign.js";
import { routePoint } from "../../engine/content.js";
import { TAU, blob, circle, ellipse, glow, line, pt } from "./shapes.js";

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
/** Somebody on the road after dark, with a pack and a lamp of their own. */
export function paintTraveller(ctx, x, y, clock, { left, moving, fear, i }) {
  const side = left ? -1 : 1,
    shiver = fear > 0 ? Math.sin(clock * 40) * 1.1 : 0;
  glow(ctx, x + side * 9, y - 6, 34, "#ffd58a", 0.85);
  ctx.save();
  ctx.translate(x + shiver, y - 5);
  ctx.scale(1.5, 1.5);
  blob(
    ctx,
    [
      [-side * 3, -3],
      [-side * 9, -2],
      [-side * 9, 5],
      [-side * 3, 6],
    ],
    "#7a5a3a",
    "#2b2a28",
    1,
  );
  villager(ctx, 0, 0, i, { step: moving ? clock * 8 : null, left });
  line(
    ctx,
    [
      [side * 2, 0],
      [side * 7, -2],
    ],
    "#2b2a28",
    1.6,
  );
  circle(ctx, side * 7, 1, 2.6, "#ffe7ac");
  ctx.restore();
  if (fear > 0) {
    ctx.fillStyle = "#ffd0b8";
    ctx.fillRect(x - 1.8, y - 41, 3.6, 10);
    circle(ctx, x, y - 27, 2.1, "#ffd0b8");
  }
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
// Each place keeps its own company by day.
const loop = (clock, i, [x, y, rx, ry]) => {
  // A lazy figure of eight that stays well inside the edge of the ice.
  const a = clock * (0.42 + i * 0.07) + i * 2.4;
  return [x + Math.sin(a) * rx * 0.62, y + Math.sin(a * 2) * ry * 0.42];
};
function skaters(ctx, clock) {
  const lakes = [
    [588, 236, 92, 66],
    [588, 236, 92, 66],
    [140, 262, 74, 48],
  ];
  lakes.forEach((lake, i) => {
    const trail = Array.from({ length: 9 }, (_, j) =>
      loop(clock - j * 0.16, i, lake),
    );
    line(
      ctx,
      trail.map(([x, y]) => [x, y + 8]),
      "#ffffff70",
      1.2,
    );
    const [x, y] = trail[0];
    villager(ctx, x, y, i + 2, { left: trail[1][0] > x });
  });
}
function heron(ctx, clock) {
  const x = 178,
    y = 306,
    f = (clock % 9) / 9,
    dip = f > 0.8 ? Math.sin(((f - 0.8) / 0.2) * Math.PI) : 0;
  const head = [x + 11 + dip * 6, y - 21 + dip * 24];
  line(
    ctx,
    [
      [x, y],
      [x - 1, y + 14],
    ],
    "#4a4436",
    1.6,
  );
  ellipse(ctx, x - 2, y - 3, 10, 5.5, "#b9c6cc", -0.35);
  ellipse(ctx, x - 7, y - 1, 6, 3, "#6d7f8c", -0.5);
  line(
    ctx,
    [[x + 5, y - 6], [x + 5 + dip * 5, y - 14 + dip * 9], head],
    "#d6dfe0",
    2.8,
  );
  circle(ctx, ...head, 2.6, "#e6ebe8");
  line(ctx, [head, [head[0] + 8, head[1] + 1 + dip * 5]], "#d9a04e", 1.8);
  if (f > 0.9) {
    const spread = (f - 0.9) * 10;
    ctx.strokeStyle = `rgba(205,232,226,${(1 - spread) * 0.7})`;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(x + 20, y + 12, 4 + spread * 12, 2 + spread * 5, 0, 0, TAU);
    ctx.stroke();
  }
}
function grazers(ctx, clock, spots, coat, face) {
  spots.forEach(([x, y], i) => {
    // Each looks up now and then, and none at the same moment.
    const up = Math.sin(clock * 0.5 + i * 2.3) > 0.55 ? 1 : 0,
      left = i % 2 ? -1 : 1,
      chew = up ? 0 : Math.sin(clock * 5 + i) * 0.8;
    ellipse(ctx, x, y + 9, 12, 3, "#10201a50");
    for (const dx of [-6, -3, 4, 7])
      line(
        ctx,
        [
          [x + dx, y + 3],
          [x + dx, y + 9],
        ],
        face,
        1.8,
      );
    ellipse(ctx, x, y, 11, 7, coat);
    circle(ctx, x - 5, y - 4, 4, coat);
    circle(ctx, x + 3, y - 4.5, 4.5, coat);
    ellipse(ctx, x + left * 13, y + (up ? -5 : 4) + chew, 4, 3, face);
  });
}
function gulls(ctx, clock) {
  [
    [572, 214],
    [556, 236],
    [604, 452],
  ].forEach(([x, y], i) => {
    const hop = Math.max(0, Math.sin(clock * 1.1 + i * 2)) ** 12 * 5,
      left = i % 2 ? -1 : 1;
    ellipse(ctx, x, y + 5, 6, 2, "#10201a40");
    ellipse(ctx, x, y - hop, 6.5, 4, "#f3f1e6", -0.2 * left);
    ellipse(ctx, x - left * 3.5, y - 1 - hop, 5, 2.2, "#9aa7ae", -0.2 * left);
    circle(ctx, x + left * 5, y - 5 - hop, 2.7, "#f8f6ec");
    line(
      ctx,
      [
        [x + left * 7, y - 5 - hop],
        [x + left * 10.5, y - 4.3 - hop],
      ],
      "#e2a13f",
      1.7,
    );
  });
}
const COMPANY = {
  meadow: (ctx, clock) =>
    grazers(
      ctx,
      clock,
      [
        [236, 560],
        [268, 582],
        [212, 590],
      ],
      "#ece7d6",
      "#3c3733",
    ),
  ridge: (ctx, clock) =>
    grazers(
      ctx,
      clock,
      [
        [214, 178],
        [246, 196],
      ],
      "#c4b69c",
      "#594d43",
    ),
  marsh: heron,
  frost: skaters,
  shore: gulls,
};
export function paintDaylife(ctx, r, lanes, clock) {
  for (
    let i = 0;
    i < Math.min(4, 2 + r.completed) + Math.min(4, r.guests?.length || 0);
    i++
  ) {
    const a = clock * (i % 2 ? -0.16 : 0.13) + i * 1.9;
    villager(
      ctx,
      360 + Math.cos(a) * (62 + i * 5),
      366 + Math.sin(a) * (54 + i * 4),
      i,
      { step: clock * 6 + i, left: Math.sin(a) * (i % 2 ? -1 : 1) > 0 },
    );
  }
  COMPANY[r.town]?.(ctx, clock);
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
