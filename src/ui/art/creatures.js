import { dusk } from "./dusk-creatures.js";
import { TAU, blob, circle, ellipse, line, path, radial } from "./shapes.js";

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
let RES = 2;
export function setSpriteScale(scale) {
  const next = Math.max(0.5, Math.round(scale * 8) / 8);
  if (next === RES) return;
  RES = next;
  sprites.clear();
}
function sprite(type, frame, rage) {
  const key = `${type}${frame}${rage ? "r" : ""}`;
  let canvas = sprites.get(key);
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.width = Math.ceil(HALF_W * 2 * RES);
    canvas.height = Math.ceil((UP + DOWN) * RES);
    const ctx = canvas.getContext("2d");
    ellipse(
      ctx,
      HALF_W * RES,
      (UP + FOOT[type]) * RES,
      FOOT[type] * 0.85 * RES,
      5 * RES,
      "#050a1066",
    );
    drawCreature(ctx, type, HALF_W * RES, UP * RES, RES, frame / FRAMES, rage);
    sprites.set(key, canvas);
  }
  return canvas;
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
  mother: 0.5,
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
  mother: 28,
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
  const image = sprite(enemy.type, frame, Boolean(enemy.enraged));
  if (fade < 1) ctx.globalAlpha = fade;
  if (left) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(-1, 1);
    ctx.drawImage(image, -HALF_W, -UP, HALF_W * 2, UP + DOWN);
    ctx.restore();
  } else ctx.drawImage(image, x - HALF_W, y - UP, HALF_W * 2, UP + DOWN);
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
  mother: 64,
};

// The Warden: a small hooded keeper whose staff carries the village's flame.
// Cloak, highlight, hood and belt for each rank earned during a vigil.
const CLOAKS = [
  ["#3f9284", "#79c9b5", "#4aa392", "#e2b765"],
  ["#2f7f95", "#74c3d6", "#3c93aa", "#f3cf80"],
  ["#4b5fa8", "#93a8e6", "#5a70bd", "#ffd98a"],
  ["#d9b45e", "#fff0bd", "#e8c878", "#ffffff"],
];
export function paintWarden(
  ctx,
  x,
  y,
  clock,
  { left, moving, strike = 0, rank = 0 },
) {
  const step = moving ? Math.sin(clock * 11) : 0,
    lift = moving ? Math.abs(Math.cos(clock * 11)) * 1.8 : 0;
  const [cloak, light, hood, trim] = CLOAKS[rank] || CLOAKS[0];
  ellipse(ctx, x, y + 15, 12, 4, "#050a1066");
  ctx.save();
  ctx.translate(x, y - lift);
  if (left) ctx.scale(-1, 1);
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
    cloak,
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
