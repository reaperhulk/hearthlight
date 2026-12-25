import { TAU, blob, circle, ellipse, glow, line, path } from "./shapes.js";

// The twelve who come in from the dark. Each is told apart by a coat, a hat
// and the one thing they would not leave behind.
const INK = "#2b2a28";
const hats = {
  cap: (ctx, c) => {
    blob(
      ctx,
      [
        [-4.2, -8],
        [-3, -12.4],
        [3, -12.4],
        [4.2, -8],
      ],
      c,
      INK,
      0.7,
    );
    line(
      ctx,
      [
        [2.4, -8.4],
        [6, -8],
      ],
      c,
      1.5,
    );
  },
  brim: (ctx, c) => {
    blob(
      ctx,
      [
        [-3.4, -9],
        [-2.6, -13.6],
        [2.6, -13.6],
        [3.4, -9],
      ],
      c,
      INK,
      0.7,
    );
    line(
      ctx,
      [
        [-6.4, -9],
        [6.4, -9],
      ],
      c,
      1.9,
    );
  },
  hood: (ctx, c) =>
    blob(
      ctx,
      [
        [-5, -3],
        [-5, -11.6],
        [1, -13.6],
        [4.4, -9.6],
        [0, -9.8],
        [-1.6, -4],
      ],
      c,
      INK,
      0.8,
    ),
  scarf: (ctx, c) => {
    blob(
      ctx,
      [
        [-4.6, -5],
        [-4.4, -11.8],
        [2, -12],
        [3.6, -9],
        [-1.4, -8],
      ],
      c,
      INK,
      0.7,
    );
    line(
      ctx,
      [
        [-4, -5],
        [-7, -1.6],
      ],
      c,
      1.6,
    );
  },
  bun: (ctx, c) => {
    circle(ctx, -3.4, -11.4, 2.3, c);
    blob(
      ctx,
      [
        [-4.2, -6],
        [-4, -11.4],
        [2.6, -11.8],
        [3.4, -8.8],
        [-1.4, -8],
      ],
      c,
    );
  },
  bald: (ctx, c) =>
    line(
      ctx,
      [
        [-3.8, -5.4],
        [-3.6, -7.4],
      ],
      c,
      2,
    ),
};
const PROPS = {
  kettle: (ctx) => {
    circle(ctx, -8, 1, 3.4, "#b9c3bd");
    line(
      ctx,
      [
        [-10.6, 0],
        [-13, -2],
      ],
      "#b9c3bd",
      1.5,
    );
    line(
      ctx,
      [
        [-10, -2.6],
        [-8, -5],
        [-6, -2.6],
      ],
      INK,
      0.9,
    );
  },
  crook: (ctx) => {
    line(
      ctx,
      [
        [-7, 8],
        [-7, -11],
      ],
      "#8d6a43",
      1.6,
    );
    ctx.beginPath();
    ctx.arc(-9.2, -11, 2.2, 0, Math.PI, true);
    ctx.stroke();
  },
  basket: (ctx) => {
    path(
      ctx,
      [
        [-11.5, 0],
        [-4.5, 0],
        [-5.5, 4.4],
        [-10.5, 4.4],
      ],
      "#c19a5b",
      INK,
      0.7,
    );
    line(
      ctx,
      [
        [-11, 0],
        [-8, -4],
        [-5, 0],
      ],
      "#8d6a43",
      1,
    );
    circle(ctx, -8, -0.8, 1.7, "#f1ead8");
  },
  fiddle: (ctx) => {
    line(
      ctx,
      [
        [-8, -1],
        [-12, -9],
      ],
      "#4b3022",
      1.4,
    );
    ellipse(ctx, -7.4, 0.6, 2.6, 3.8, "#b5652f", -0.45);
    ellipse(ctx, -7.4, 0.8, 0.7, 1.3, "#4b3022", -0.45);
  },
  clock: (ctx) => {
    path(
      ctx,
      [
        [-12, -5],
        [-8, -8.4],
        [-4, -5],
        [-4, 4],
        [-12, 4],
      ],
      "#7a4f33",
      INK,
      0.7,
    );
    circle(ctx, -8, -2, 2.7, "#f4ecd2");
    line(
      ctx,
      [
        [-8, -3.8],
        [-8, -2],
        [-6.8, -1.4],
      ],
      INK,
      0.7,
    );
  },
  sacks: (ctx) => {
    blob(
      ctx,
      [
        [-12, 6],
        [-11.6, 0],
        [-7.4, -3],
        [-3.6, 0],
        [-3.6, 6],
      ],
      "#cdbb94",
      INK,
      0.7,
    );
    line(
      ctx,
      [
        [-9, -1.6],
        [-6, -1.6],
      ],
      "#8d6a43",
      1.1,
    );
  },
  goose: (ctx) => {
    ellipse(ctx, -9.5, 4, 4, 2.6, "#f6f3ea");
    line(
      ctx,
      [
        [-6.6, 3],
        [-5.8, -2],
      ],
      "#f6f3ea",
      1.9,
    );
    circle(ctx, -5.6, -2.6, 1.4, "#f6f3ea");
    line(
      ctx,
      [
        [-4.4, -2.4],
        [-2.8, -2],
      ],
      "#e79a3c",
      1.2,
    );
    line(
      ctx,
      [
        [-9.5, 6.4],
        [-9.5, 8],
      ],
      "#e79a3c",
      1,
    );
  },
  map: (ctx) => {
    line(
      ctx,
      [
        [-10, 4],
        [-6, -9],
      ],
      "#efe2bd",
      3.2,
    );
    line(
      ctx,
      [
        [-8.4, -1.2],
        [-7.6, -3.8],
      ],
      "#a5443a",
      3.3,
    );
  },
  oar: (ctx) => {
    line(
      ctx,
      [
        [-7.5, 8],
        [-7.5, -8],
      ],
      "#a87c4c",
      1.5,
    );
    ellipse(ctx, -7.5, -11, 1.9, 4, "#c99b62");
  },
  loom: (ctx) => {
    for (const [i, c] of ["#c8574b", "#e0b25a", "#5f93a5"].entries())
      line(
        ctx,
        [
          [-11, 1 + i * 2.2],
          [-4.6, 1 + i * 2.2],
        ],
        c,
        2.3,
      );
  },
  bell: (ctx) => {
    path(
      ctx,
      [
        [-10, -3],
        [-6, -3],
        [-4.4, 3.4],
        [-11.6, 3.4],
      ],
      "#d9a94a",
      INK,
      0.7,
    );
    circle(ctx, -8, 4.4, 1.2, INK);
  },
  pole: (ctx) => {
    line(
      ctx,
      [
        [-7, 8],
        [-7, -13],
      ],
      "#5d4a39",
      1.4,
    );
    line(
      ctx,
      [
        [-7, -13],
        [-9.6, -14.4],
      ],
      "#5d4a39",
      1.4,
    );
    circle(ctx, -7, -14, 1.5, "#ffe7ac");
  },
};
// coat, hat, hat colour, skin, prop
const LOOKS = {
  Ilse: ["#a5674a", "scarf", "#e0b25a", "#edc79a", "kettle"],
  Bram: ["#6f7f52", "brim", "#6b4a32", "#d9a577", "crook"],
  "Old Wen": ["#7f8fa8", "bun", "#e6e3dc", "#f0cfae", "basket"],
  Tamsin: ["#a4477a", "cap", "#3f5d57", "#a8714c", "fiddle"],
  Corvin: ["#4d5b78", "bald", "#cfcfc9", "#edc79a", "clock"],
  Marta: ["#c08b46", "scarf", "#f0e7d2", "#8a5a3c", "sacks"],
  Pell: ["#5f93a5", "cap", "#a5443a", "#f0cfae", "goose"],
  Oda: ["#6a8f7d", "brim", "#c9a25c", "#c48f63", "map"],
  Joss: ["#3f6f86", "cap", "#e6e3dc", "#b07a52", "oar"],
  Hanne: ["#b9594d", "hood", "#8d3f45", "#edc79a", "loom"],
  Rufus: ["#7a5a44", "bald", "#b5562f", "#e2b48c", "bell"],
  "Sister Ann": ["#53627a", "hood", "#e9e4d6", "#d9a577", "pole"],
};
/** Drawn about the waist, 16 units from the ground to the shoulders. */
export function drawGuest(ctx, name, { step = null, left = false, lamp }) {
  const [coat, hat, tint, skin, prop] = LOOKS[name] || LOOKS.Ilse;
  const bob = step === null ? 0 : Math.abs(Math.sin(step)) * 1.4,
    tall = name === "Pell" ? 0.84 : 1;
  ctx.save();
  if (left) ctx.scale(-1, 1);
  ellipse(ctx, 0, 8, 7, 2.3, "#10201a66");
  ctx.translate(0, 8 - 8 * tall - bob);
  ctx.scale(tall, tall);
  ctx.strokeStyle = "#8d6a43";
  ctx.lineWidth = 1.6;
  PROPS[prop](ctx);
  blob(
    ctx,
    [
      [-5.4, 8],
      [-4, -3.4],
      [4, -3.4],
      [5.4, 8],
    ],
    coat,
    INK,
    0.9,
  );
  if (hat !== "hood") circle(ctx, 0.4, -6.6, 3.5, skin);
  else circle(ctx, 1, -7, 3.2, skin);
  circle(ctx, 2.4, -6.8, 0.6, INK);
  hats[hat](ctx, tint);
  line(
    ctx,
    [
      [-1.6, -0.6],
      [-5.4, 1],
    ],
    coat,
    2,
  );
  if (lamp) {
    line(
      ctx,
      [
        [1.6, -0.6],
        [7, -1.8],
      ],
      coat,
      2,
    );
    line(
      ctx,
      [
        [7, -1.8],
        [7, 0.4],
      ],
      INK,
      0.8,
    );
    circle(ctx, 7, 2.2, 2.3, "#ffe7ac");
  }
  ctx.restore();
}
/** Somebody on the road after dark. */
export function paintTraveller(ctx, name, x, y, clock, { left, moving, fear }) {
  const shiver = fear > 0 ? Math.sin(clock * 40) * 1.1 : 0;
  glow(ctx, x + (left ? -11 : 11), y - 3, 34, "#ffd58a", 0.85);
  ctx.save();
  ctx.translate(x + shiver, y - 6);
  ctx.scale(1.6, 1.6);
  drawGuest(ctx, name, { step: moving ? clock * 8 : null, left, lamp: true });
  ctx.restore();
  if (fear > 0) {
    ctx.fillStyle = "#ffd0b8";
    ctx.fillRect(x - 1.8, y - 45, 3.6, 10);
    circle(ctx, x, y - 31, 2.1, "#ffd0b8");
  }
}
/** By day the ones who stayed take a turn about the green. */
export function paintGuests(ctx, names, clock) {
  names.slice(-4).forEach((name, i) => {
    const a = clock * (i % 2 ? 0.1 : -0.12) + (i * TAU) / 4 + 0.8,
      way = i % 2 ? 1 : -1;
    ctx.save();
    ctx.translate(360 + Math.cos(a) * (84 + i * 4), 366 + Math.sin(a) * 74);
    ctx.scale(1.15, 1.15);
    drawGuest(ctx, name, { step: clock * 6 + i, left: Math.sin(a) * way > 0 });
    ctx.restore();
  });
}
