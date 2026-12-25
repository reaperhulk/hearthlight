import { cloak, cloth } from "./cloak.js";
import { dusk } from "./dusk-creatures.js";
import {
  TAU,
  blob,
  circle,
  ellipse,
  line,
  path,
  radial,
  stamp,
} from "./shapes.js";

const INK = "#191a28";
const EYE = "#fff2c4";
// Frame 0..1 is one stride. Every creature faces right; the caller mirrors it.
const draw = {
  ...dusk,
  shade(ctx, f) {
    const sway = Math.sin(f * TAU),
      hem = Math.cos(f * TAU);
    blob(
      ctx,
      [
        [-20 - sway, 12],
        [-13, -4],
        [-8, 8],
        [-14 + hem, 19],
      ],
      "#6f66924d",
    );
    blob(
      ctx,
      [
        [-12, 17 + hem * 2],
        [-13, 0],
        [-9, -14],
        [2, -20],
        [11, -12],
        [12, 1],
        [13, 16 - hem * 2],
        [6, 12 + sway * 2],
        [1, 19 + hem],
        [-5, 12 - sway * 2],
      ],
      "#8d82b8",
      INK,
      1.8,
    );
    blob(
      ctx,
      [
        [-10, 14],
        [-11, 0],
        [-7, -12],
        [-1, -16],
        [-4, -4],
        [-5, 12],
      ],
      "#b0a5d3",
    );
    blob(
      ctx,
      [
        [-3, -3],
        [-2, -12],
        [5, -14],
        [10, -9],
        [9, -1],
        [3, 2],
      ],
      INK,
    );
    ellipse(ctx, 2, -7, 1.7, 2.3, EYE);
    ellipse(ctx, 7, -7, 1.6, 2.2, EYE);
    line(
      ctx,
      [
        [8, 3],
        [14, 5 + sway * 2],
        [17, 3 + sway * 2],
      ],
      "#8d82b8",
      3,
    );
  },
  runner(ctx, f) {
    const a = f * TAU;
    for (let i = 0; i < 3; i++)
      for (const s of [-1, 1]) {
        const k = Math.sin(a + i * 2.1 + (s > 0 ? Math.PI : 0)) * 4;
        const x = -8 + i * 7;
        line(
          ctx,
          [
            [x, 6],
            [x - 3 + k, 1 + s * 1.5],
            [x - 3 + k * 1.6, 14 + s * 1.5],
          ],
          s > 0 ? "#b98e58" : "#6f5136",
          2.2,
        );
      }
    line(
      ctx,
      [
        [-12, 3],
        [-20, -4 + Math.sin(a) * 2],
        [-25, -1 + Math.sin(a) * 3],
      ],
      "#b98e58",
      3,
    );
    blob(
      ctx,
      [
        [-15, 5],
        [-11, -5],
        [0, -8],
        [9, -5],
        [11, 4],
        [2, 9],
        [-9, 9],
      ],
      "#dcb978",
      INK,
      1.8,
    );
    for (let i = 0; i < 4; i++)
      path(
        ctx,
        [
          [-11 + i * 5, -4],
          [-12 + i * 5, -12 - (i % 2) * 2],
          [-6 + i * 5, -5],
        ],
        "#8a6140",
        INK,
        0.8,
      );
    blob(
      ctx,
      [
        [7, 3],
        [8, -6],
        [16, -7],
        [22, 0],
        [16, 5],
      ],
      "#e9cb8e",
      INK,
      1.6,
    );
    path(
      ctx,
      [
        [9, -5],
        [8, -14],
        [14, -7],
      ],
      "#dcb978",
      INK,
      1.2,
    );
    circle(ctx, 14.5, -2, 2, "#c43f35");
    circle(ctx, 15, -2.4, 0.8, EYE);
  },
  brute(ctx, f) {
    const s = Math.sin(f * TAU) * 3;
    path(
      ctx,
      [
        [-13, 8],
        [-4, 8],
        [-4 + s, 25],
        [-14 + s, 25],
      ],
      "#4c3f4a",
      INK,
      1.8,
    );
    path(
      ctx,
      [
        [3, 8],
        [13, 8],
        [15 - s, 25],
        [4 - s, 25],
      ],
      "#5a4a55",
      INK,
      1.8,
    );
    blob(
      ctx,
      [
        [-23, 9 - s],
        [-26, -8],
        [-17, -17],
        [-11, -6],
        [-15, 14 - s],
      ],
      "#6a5762",
      INK,
      1.8,
    );
    blob(
      ctx,
      [
        [-19, 10],
        [-21, -11],
        [-10, -23],
        [8, -24],
        [19, -13],
        [18, 9],
        [0, 15],
      ],
      "#7e6a74",
      INK,
      2,
    );
    blob(
      ctx,
      [
        [-15, 7],
        [-17, -10],
        [-8, -20],
        [2, -21],
        [-5, -8],
        [-6, 9],
      ],
      "#a08c91",
    );
    ctx.fillStyle = radial(ctx, 3, -1, 9, [
      [0, "#ffcf83"],
      [0.5, "#c95a37"],
      [1, "#381a22"],
    ]);
    ctx.beginPath();
    ctx.ellipse(3, -1, 7, 8.5, 0.1, 0, TAU);
    ctx.fill();
    for (const y of [-5, -1, 3])
      line(
        ctx,
        [
          [-3, y],
          [9, y + 1],
        ],
        "#3a1f28",
        1.6,
      );
    blob(
      ctx,
      [
        [2, -15],
        [3, -28],
        [15, -29],
        [19, -19],
        [12, -13],
      ],
      "#75616c",
      INK,
      1.8,
    );
    path(
      ctx,
      [
        [5, -26],
        [-2, -36],
        [10, -29],
      ],
      "#eadcc0",
      INK,
      1.3,
    );
    path(
      ctx,
      [
        [14, -28],
        [21, -37],
        [18, -24],
      ],
      "#eadcc0",
      INK,
      1.3,
    );
    circle(ctx, 9.5, -21, 1.9, EYE);
    circle(ctx, 15, -21, 1.8, EYE);
    blob(
      ctx,
      [
        [15, -12],
        [24, -9],
        [28, 7 + s],
        [22, 17 + s],
        [16, 8 + s],
      ],
      "#7e6a74",
      INK,
      1.8,
    );
    circle(ctx, 23, 13 + s, 5, "#5a4a55");
  },
  mist(ctx, f) {
    const s = Math.sin(f * TAU);
    for (let i = 0; i < 3; i++)
      ellipse(ctx, -9 + i * 9, 18 + (i % 2) * 2, 12, 4.5, "#bdeeee30");
    blob(
      ctx,
      [
        [-10, 20],
        [-9, 0],
        [-8, -16],
        [1, -27],
        [9, -17],
        [9, 0],
        [13, 20],
        [4, 16 + s],
        [-3, 20 - s],
      ],
      "#6fa2ab",
      INK,
      1.8,
    );
    blob(
      ctx,
      [
        [-8, 17],
        [-7, -4],
        [-5, -17],
        [0, -22],
        [-1, -5],
        [-3, 15],
      ],
      "#a7d5d6",
    );
    blob(
      ctx,
      [
        [-2, -9],
        [-1, -18],
        [4, -20],
        [8, -15],
        [7, -8],
      ],
      "#12232d",
    );
    ellipse(ctx, 2, -14, 1.4, 2, "#c9fff6");
    ellipse(ctx, 6, -14, 1.4, 2, "#c9fff6");
    line(
      ctx,
      [
        [7, -3],
        [16, -6 + s],
        [16, 1 + s],
      ],
      "#6fa2ab",
      3,
    );
    line(
      ctx,
      [
        [16, -5 + s],
        [16 + s, 6],
      ],
      "#d7c490",
      1.3,
    );
    circle(ctx, 16 + s, 10, 9, "#aef3ee38");
    path(
      ctx,
      [
        [12 + s, 7],
        [20 + s, 7],
        [18 + s, 14],
        [14 + s, 14],
      ],
      "#c7a766",
      INK,
      1.2,
    );
    circle(ctx, 16 + s, 7, 2.6, "#dcfff8");
  },
  king(ctx, f, rage = false) {
    const s = Math.sin(f * TAU) * 2;
    const glow = rage ? "#ff9a5e" : "#ffd98e";
    blob(
      ctx,
      [
        [-26, 26 + s],
        [-24, 2],
        [-15, -17],
        [2, -22],
        [17, -15],
        [22, 4],
        [24, 26 - s],
        [10, 21],
        [-4, 28],
        [-15, 21],
      ],
      rage ? "#5c3340" : "#4c4463",
      INK,
      2.2,
    );
    blob(
      ctx,
      [
        [-22, 23],
        [-20, 2],
        [-12, -14],
        [-3, -17],
        [-9, 2],
        [-11, 21],
      ],
      rage ? "#8d4f55" : "#75698f",
    );
    line(
      ctx,
      [
        [-14, -10],
        [0, -3],
        [15, -10],
      ],
      "#d3b06c",
      3,
    );
    circle(ctx, 0, -3, 3.4, glow);
    for (let i = 0; i < 4; i++)
      line(
        ctx,
        [
          [-13 + i * 9, 22],
          [-9 + i * 7, 6],
        ],
        "#1c1a2a66",
        1.6,
      );
    for (const d of [-1, 1]) {
      line(
        ctx,
        [
          [d * 5, -31],
          [d * 15, -42],
          [d * 28, -46],
          [d * 33, -57],
        ],
        "#dcc79a",
        4,
      );
      line(
        ctx,
        [
          [d * 15, -42],
          [d * 14, -55],
        ],
        "#dcc79a",
        3,
      );
      line(
        ctx,
        [
          [d * 23, -45],
          [d * 24, -58],
        ],
        "#dcc79a",
        2.6,
      );
      line(
        ctx,
        [
          [d * 28, -46],
          [d * 37, -46],
        ],
        "#dcc79a",
        2.4,
      );
    }
    blob(
      ctx,
      [
        [-9, -16],
        [-10, -31],
        [0, -37],
        [10, -31],
        [9, -16],
        [0, -9],
      ],
      "#e6dcc0",
      INK,
      2,
    );
    blob(
      ctx,
      [
        [-6, -23],
        [-5, -28],
        [-1, -26],
        [-2, -21],
      ],
      "#20141c",
    );
    blob(
      ctx,
      [
        [6, -23],
        [5, -28],
        [1, -26],
        [2, -21],
      ],
      "#20141c",
    );
    circle(ctx, -3.8, -24.5, 1.7, glow);
    circle(ctx, 3.8, -24.5, 1.7, glow);
    line(
      ctx,
      [
        [-1, -18],
        [0, -15.5],
        [1, -18],
      ],
      "#20141c",
      1.3,
    );
    line(
      ctx,
      [
        [20, -4],
        [28, 2 + s],
        [30, 24],
      ],
      "#3a3550",
      5,
    );
    line(
      ctx,
      [
        [30, -28 + s],
        [30, 27],
      ],
      "#7f6547",
      3,
    );
    circle(ctx, 30, -30 + s, 5, glow);
  },
};
export const CREATURES = Object.keys(draw);
export function drawCreature(
  ctx,
  type,
  x,
  y,
  scale = 1,
  frame = 0,
  rage = false,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  draw[type](ctx, frame, rage);
  ctx.restore();
}

const FRAMES = 8,
  HALF_W = 44,
  UP = 66,
  DOWN = 34;
const sprites = new Map();
// Sprites are cached at the size they are shown, so each one is a plain copy.
let RES = 2,
  cut = 2;
export function setSpriteScale(scale) {
  // Giving up a little sharpness must not cost a slow device every pose again.
  if (scale > cut || scale < cut * 0.6) {
    sprites.clear();
    cut = scale;
  }
  RES = scale;
}
export const spriteScale = () => RES;
// Cutting a pose out takes longer than drawing a frame can spare. One new pose
// may be cut per frame; meanwhile a creature holds a pose it already has.
let fresh = 1;
export function beginFrame() {
  fresh = 1;
}
const ready = (name, left) => sprites.has(left ? `${name}<` : name);
// Called while the browser is idle, before the creatures are needed.
export function warmPoses(types, more) {
  for (const type of types)
    for (let frame = 0; frame < FRAMES; frame++)
      for (const left of [false, true])
        if (!ready(`${type}${frame}`, left)) {
          if (!more()) return false;
          sprite(type, frame, false, left);
        }
  return true;
}
function sprite(type, frame, rage, left) {
  const mark = rage ? "r" : "";
  if (fresh <= 0 && !ready(`${type}${frame}${mark}`, left))
    for (let back = 1; back < FRAMES; back++) {
      const held = (frame + FRAMES - back) % FRAMES;
      if (ready(`${type}${held}${mark}`, left)) {
        frame = held;
        break;
      }
    }
  return cutout(`${type}${frame}${mark}`, left, (ctx) => {
    ellipse(ctx, 0, FOOT[type], FOOT[type] * 0.85, 5, "#050a1066");
    drawCreature(ctx, type, 0, 0, 1, frame / FRAMES, rage);
  });
}
function cutout(name, left, draw) {
  const key = left ? `${name}<` : name;
  let made = sprites.get(key);
  if (!made) {
    fresh--;
    const res = RES;
    const width = Math.ceil(HALF_W * 2 * res),
      height = Math.ceil((UP + DOWN) * res),
      x = Math.round(HALF_W * res),
      y = Math.round(UP * res);
    const sheet = document.createElement("canvas");
    sheet.width = width;
    sheet.height = height;
    const ctx = sheet.getContext("2d", { willReadFrequently: true });
    ctx.translate(x, y);
    ctx.scale(left ? -res : res, res);
    draw(ctx);
    // Most of the sheet is empty air, and empty pixels cost as much to copy.
    const box = bounds(ctx.getImageData(0, 0, width, height));
    const image = document.createElement("canvas");
    image.width = box.right - box.left + 1;
    image.height = box.bottom - box.top + 1;
    image.getContext("2d").drawImage(sheet, -box.left, -box.top);
    made = { image, ox: x - box.left, oy: y - box.top, res };
    sprites.set(key, made);
  }
  return made;
}
function bounds({ data, width, height }) {
  const box = { left: width - 1, right: 0, top: height - 1, bottom: 0 };
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (data[(y * width + x) * 4 + 3]) {
        box.left = Math.min(box.left, x);
        box.right = Math.max(box.right, x);
        box.top = Math.min(box.top, y);
        box.bottom = y;
      }
  return box.left <= box.right ? box : { left: 0, right: 0, top: 0, bottom: 0 };
}
const PACE = {
  shade: 1.1,
  runner: 2.6,
  brute: 0.75,
  mist: 0.6,
  king: 0.6,
  moth: 3.2,
  brood: 0.9,
  husk: 2.4,
  herald: 1.2,
  snuffer: 0.8,
  mother: 0.5,
  queen: 0.55,
  slag: 0.5,
  elder: 0.55,
};
const FOOT = {
  shade: 18,
  runner: 15,
  brute: 25,
  mist: 20,
  king: 27,
  moth: 22,
  brood: 20,
  husk: 13,
  herald: 23,
  snuffer: 25,
  mother: 28,
  queen: 29,
  slag: 27,
  elder: 28,
};
export function paintCreature(
  ctx,
  enemy,
  x,
  y,
  clock,
  { left, moving, fade = 1 },
) {
  const n = Number(String(enemy.id).split("-").at(-1)) || 0;
  const frame =
    moving || (enemy.type === "moth" && enemy.stun <= 0)
      ? Math.floor((clock * (PACE[enemy.type] || 1) + n * 0.37) * FRAMES) %
        FRAMES
      : 0;
  const { image, ox, oy, res } = sprite(
    enemy.type,
    frame,
    Boolean(enemy.enraged),
    left,
  );
  if (fade < 1) ctx.globalAlpha = fade;
  stamp(ctx, image, x, y, res, ox, oy);
  ctx.globalAlpha = 1;
}
export const HEAD = {
  shade: 24,
  runner: 18,
  brute: 41,
  mist: 32,
  king: 62,
  moth: 38,
  brood: 30,
  husk: 16,
  herald: 44,
  snuffer: 52,
  mother: 64,
  queen: 62,
  slag: 64,
  elder: 62,
};

// The Warden: a small hooded keeper whose staff carries the village's flame.
// Cloak, highlight, hood and belt for each rank earned during a vigil.
const OLD = 4;
export const WATCH = 5;
const CLOAKS = [
  ["#3f9284", "#79c9b5", "#4aa392", "#e2b765"],
  ["#2f7f95", "#74c3d6", "#3c93aa", "#f3cf80"],
  ["#4b5fa8", "#93a8e6", "#5a70bd", "#ffd98a"],
  ["#d9b45e", "#fff0bd", "#e8c878", "#ffffff"],
  // The two old wardens wear what the road has left them.
  ["#7d6a58", "#b39d83", "#8f7b66", "#d8c9a3"],
  // Watchfolk from the lodge, in wool caps.
  ["#8a4f3d", "#c98260", "#c6574a", "#e8c98a"],
  ["#4d6b45", "#8aab6d", "#c99a45", "#efe0b0"],
];
export function paintWarden(
  ctx,
  x,
  y,
  clock,
  { left, moving, strike = 0, rank = 0 },
) {
  const pose = moving ? Math.floor(((clock * 11) / TAU) * STRIDE) % STRIDE : -1;
  const swing = Math.round(strike * 6);
  // Only the player's own Warden dresses up.
  const wearing = rank < OLD ? cloak() : "wool";
  const { image, ox, oy, res } = cutout(
    `warden${rank}${wearing}:${pose}:${swing}`,
    left,
    (sheet) => drawWarden(sheet, pose, swing / 6, rank, wearing),
  );
  stamp(ctx, image, x, y, res, ox, oy);
}
const STRIDE = 12;
export function drawWarden(ctx, pose, strike, rank, wearing) {
  const a = (pose / STRIDE) * TAU;
  const step = pose < 0 ? 0 : Math.sin(a),
    lift = pose < 0 ? 0 : Math.abs(Math.cos(a)) * 1.8;
  const [plain, pale, cowl, trim] = CLOAKS[rank] || CLOAKS[0];
  const own = cloth(wearing);
  const [body, light, hood] = own?.cloth || [plain, pale, cowl];
  ellipse(ctx, 0, 15, 12, 4, "#050a1066");
  ctx.save();
  ctx.translate(0, -lift);
  if (rank >= WATCH) {
    ctx.translate(0, 2);
    ctx.scale(0.86, 0.86);
  }
  own?.behind?.(ctx);
  line(
    ctx,
    [
      [-3, 9],
      [-4 + step * 4, 15 + lift],
    ],
    "#3b3128",
    3.4,
  );
  line(
    ctx,
    [
      [3, 9],
      [4 - step * 4, 15 + lift],
    ],
    "#3b3128",
    3.4,
  );
  blob(
    ctx,
    [
      [-13 - step, 11],
      [-9, -4],
      [0, -11],
      [8, -5],
      [11, 11],
      [0, 14],
    ],
    body,
    INK,
    1.7,
  );
  blob(
    ctx,
    [
      [-10, 9],
      [-7, -4],
      [-1, -8],
      [-3, 10],
    ],
    light,
  );
  line(
    ctx,
    [
      [-7, 3],
      [8, 3],
    ],
    trim,
    2,
  );
  blob(
    ctx,
    [
      [-8, -7],
      [-8, -17],
      [1, -23],
      [9, -16],
      [8, -7],
      [0, -4],
    ],
    hood,
    INK,
    1.7,
  );
  blob(
    ctx,
    [
      [0, -8],
      [0, -15],
      [5, -17],
      [8, -13],
      [7, -8],
    ],
    "#f0c99a",
  );
  own?.detail?.(ctx);
  circle(ctx, 4.7, -12, 1, INK);
  const lean = strike * 0.75;
  ctx.translate(10, 4);
  ctx.rotate(lean);
  line(
    ctx,
    [
      [0, 11],
      [0, -24],
    ],
    INK,
    4.4,
  );
  line(
    ctx,
    [
      [0, 11],
      [0, -24],
    ],
    "#a17a4c",
    2.6,
  );
  if (rank >= WATCH) {
    path(
      ctx,
      [
        [-4, -22],
        [4, -22],
        [0, -34],
      ],
      "#dfe9e6",
      INK,
      1.4,
    );
    circle(ctx, 0, -1, 2.6, "#f0c99a");
    ctx.restore();
    return;
  }
  circle(ctx, 0, -27, 11, "#ffe6a22e");
  path(
    ctx,
    [
      [-4, -22],
      [4, -22],
      [3.4, -31],
      [-3.4, -31],
    ],
    "#ffe39a",
    INK,
    1.3,
  );
  ellipse(ctx, 0, -26, 1.7, 2.8, "#fffdf0");
  circle(ctx, 0, -1, 2.6, "#f0c99a");
  ctx.restore();
}

// Bramble: a rough brown mill dog in a red scarf. She sits, or she runs.
export function paintDog(ctx, x, y, clock, { left, moving, hold, hop = 0 }) {
  const pose = moving
    ? `r${Math.floor(clock * 2.6 * FRAMES) % FRAMES}`
    : `${hold ? "b" : "s"}${Math.floor(clock * (hold ? 5 : 2.4)) % 2}`;
  const { image, ox, oy, res } = cutout(`dog${pose}`, left, (sheet) =>
    drawDog(sheet, pose[0], Number(pose.slice(1))),
  );
  stamp(ctx, image, x, y - hop, res, ox, oy);
}
export function drawDog(ctx, act, n) {
  const COAT = "#a8693a",
    PALE = "#ecd2a4",
    DARK = "#6b3d24";
  ellipse(ctx, 0, 13, 13, 4, "#050a1066");
  const a = (n / FRAMES) * TAU,
    s = act === "r" ? Math.sin(a) : 0;
  ctx.save();
  if (act === "r") ctx.translate(0, -Math.abs(Math.cos(a)) * 2.4);
  const wag = act === "s" && n ? 5 : 0;
  if (act === "s") {
    line(
      ctx,
      [
        [-9, 9],
        [-15, 5 - wag],
        [-17, -1 - wag],
      ],
      INK,
      5.6,
    );
    line(
      ctx,
      [
        [-9, 9],
        [-15, 5 - wag],
        [-17, -1 - wag],
      ],
      COAT,
      3.4,
    );
    blob(
      ctx,
      [
        [-11, 12],
        [-10, 2],
        [-2, -6],
        [6, -5],
        [7, 12],
      ],
      COAT,
      INK,
      1.7,
    );
    blob(
      ctx,
      [
        [2, 11],
        [2, -2],
        [7, -3],
        [7, 11],
      ],
      PALE,
    );
    line(
      ctx,
      [
        [5, 3],
        [6, 13],
      ],
      DARK,
      2.6,
    );
    ctx.translate(-2, -6);
  } else {
    // Low at the front when she holds someone, stretched out when she runs.
    const low = act === "b" ? 4 : 0;
    line(
      ctx,
      [
        [-10, 0],
        [-17, -5 - s * 2],
        [-20, -10],
      ],
      INK,
      5.4,
    );
    line(
      ctx,
      [
        [-10, 0],
        [-17, -5 - s * 2],
        [-20, -10],
      ],
      COAT,
      3.2,
    );
    for (const [x, d, c] of [
      [-7, 1, DARK],
      [6, -1, DARK],
      [-9, -1, COAT],
      [8, 1, COAT],
    ])
      line(
        ctx,
        [
          [x, 3 + (x > 0 ? low : 0)],
          [x + s * d * 8, 13],
        ],
        c,
        3.4,
      );
    blob(
      ctx,
      [
        [-13, 5],
        [-13, -3],
        [-2, -5],
        [9, -5 + low],
        [12, 2 + low],
        [6, 7 + low / 2],
      ],
      COAT,
      INK,
      1.7,
    );
    blob(
      ctx,
      [
        [-8, 5],
        [2, 4],
        [8, 3 + low],
        [4, 6 + low / 2],
      ],
      PALE,
    );
    ctx.translate(4, -3 + low);
  }
  line(
    ctx,
    [
      [3, -1],
      [10, 2],
    ],
    "#d9493f",
    4.6,
  );
  const jaw = act === "b" && n ? 2.5 : 0;
  blob(
    ctx,
    [
      [1, -2],
      [0, -10],
      [6, -14],
      [12, -10],
      [19, -6],
      [19, -3],
      [10, 0],
    ],
    COAT,
    INK,
    1.7,
  );
  if (jaw)
    blob(
      ctx,
      [
        [11, -1],
        [18, -2],
        [17, 1 + jaw],
        [11, 1],
      ],
      "#7c2c2a",
      INK,
      1,
    );
  blob(
    ctx,
    [
      [10, -7],
      [18, -6],
      [18, -3],
      [11, -2],
    ],
    PALE,
  );
  blob(
    ctx,
    [
      [0, -11],
      [4, -14],
      [6, -8],
      [2, -1 + s],
      [-2, -4],
    ],
    DARK,
    INK,
    1.2,
  );
  circle(ctx, 9.4, -8.4, 1.3, INK);
  circle(ctx, 19, -5.6, 1.9, INK);
  ctx.restore();
}

// A small cloud of bees. Each keeps its own loop, so the cloud never pulses.
export function paintBees(ctx, x, y, clock, count) {
  for (let i = 0; i < count; i++) {
    const a = clock * (2.6 + (i % 5) * 0.55) * (i % 2 ? 1 : -1) + i * 2.4,
      far = 7 + ((i * 5) % 11);
    const bx = x + Math.cos(a) * far,
      by = y + Math.sin(a * 1.31 + i) * far * 0.72;
    ctx.fillStyle = "#e9f6ffb0";
    ctx.fillRect(bx - 2.4, by - 2.9, 4.8, 1.8);
    ctx.fillStyle = "#1b1712";
    ctx.fillRect(bx - 2.3, by - 1.5, 4.6, 3.2);
    ctx.fillStyle = "#ffc93f";
    ctx.fillRect(bx - 1.5, by - 1, 1.3, 2.2);
    ctx.fillRect(bx + 0.6, by - 1, 1.2, 2.2);
  }
}
