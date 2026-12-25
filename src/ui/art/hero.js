import { cloth } from "./cloak.js";
import { drawDog } from "./creatures.js";
import { drawGuest } from "./guests.js";
import {
  TAU,
  circle,
  ellipse,
  glow,
  hash,
  line,
  path,
  radial,
} from "./shapes.js";
import { flame } from "./fire.js";
import { dressHero, festival, FESTIVALS } from "./festival.js";

// The title horizon: one painted night, one small animated fire.
export const HERO = { width: 1600, height: 560, fire: { x: 800, y: 452 } };
const HOUSES = [
  [496, 450, 62, 34, 0],
  [585, 444, 74, 42, 1],
  [672, 440, 60, 34, 1],
  [935, 440, 68, 38, 1],
  [1022, 445, 76, 44, 1],
  [1112, 452, 60, 32, 0],
];
function ridge(ctx, base, height, step, seed, color) {
  const points = [[-20, HERO.height + 10]];
  for (let x = -20; x <= HERO.width + step; x += step) {
    const n = x / step;
    points.push([
      x,
      base -
        height *
          (0.5 +
            0.3 * Math.sin(n * 0.9 + seed) +
            0.2 * Math.sin(n * 2.3 + seed * 2.1)),
    ]);
  }
  points.push([HERO.width + 40, HERO.height + 10]);
  path(ctx, points, color);
}
function pine(ctx, x, y, s, color) {
  for (const [top, bottom, half] of [
    [-1.9, -0.9, 0.3],
    [-1.4, -0.45, 0.42],
    [-0.9, 0, 0.54],
  ])
    path(
      ctx,
      [
        [x, y + s * top],
        [x - s * half, y + s * bottom],
        [x + s * half, y + s * bottom],
      ],
      color,
    );
}
function house(ctx, x, y, w, h, lit) {
  const wall = "#1a2620",
    roof = "#101a18";
  path(
    ctx,
    [
      [x - w / 2, y],
      [x - w / 2, y - h],
      [x + w / 2, y - h],
      [x + w / 2, y],
    ],
    wall,
  );
  path(
    ctx,
    [
      [x - w * 0.64, y - h],
      [x - w * 0.18, y - h * 1.95],
      [x + w * 0.24, y - h * 1.95],
      [x + w * 0.64, y - h],
    ],
    roof,
  );
  if (festival() === "midwinter")
    path(
      ctx,
      [
        [x - w * 0.6, y - h * 1.08],
        [x - w * 0.18, y - h * 2.02],
        [x + w * 0.24, y - h * 2.02],
        [x + w * 0.6, y - h * 1.08],
        [x + w * 0.2, y - h * 1.6],
        [x - w * 0.16, y - h * 1.62],
      ],
      "#c9d8da",
    );
  ctx.fillStyle = roof;
  ctx.fillRect(x + w * 0.05, y - h * 2.35, w * 0.13, h * 0.6);
  // The side nearest the fire catches its light.
  const side = x < HERO.fire.x ? 1 : -1;
  line(
    ctx,
    [
      [x + (side * w) / 2, y],
      [x + (side * w) / 2, y - h],
      [x + side * w * 0.64, y - h],
    ],
    "#e79a5480",
    2.4,
  );
  for (const [i, dx] of [-0.24, 0.2].entries()) {
    if (!lit && i) continue;
    glow(ctx, x + dx * w, y - h * 0.5, w * 0.38, "#ffc067", 0.5);
    ctx.fillStyle = "#ffd587";
    ctx.fillRect(x + dx * w - w * 0.07, y - h * 0.68, w * 0.14, h * 0.36);
  }
}
// Places about the fire, the best of them first: how far off, and how far down.
const PLACES = [
  [-112, 0],
  [146, 6],
  [-166, 4],
  [196, 2],
  [-140, 27],
  [172, 29],
  [-218, 0],
  [246, 4],
  [-194, 30],
  [222, 31],
  [-268, 10],
  [294, 12],
];
/** Everyone who ever came in from the dark, with the fire on their faces. */
function company(ctx, guests, middle) {
  const size = 84,
    sheet = document.createElement("canvas");
  sheet.width = sheet.height = size * 2;
  const one = sheet.getContext("2d");
  const seated = guests
    .slice(0, PLACES.length)
    .map((name, i) => [name, ...PLACES[i]])
    // Those in front stand in front.
    .sort((a, b) => a[2] - b[2]);
  for (const [name, away, down] of seated) {
    const left = away > 0;
    one.setTransform(1, 0, 0, 1, 0, 0);
    one.globalCompositeOperation = "source-over";
    one.clearRect(0, 0, size * 2, size * 2);
    one.setTransform(4, 0, 0, 4, size, size + 30);
    drawGuest(one, name, { left });
    one.setTransform(1, 0, 0, 1, 0, 0);
    one.globalCompositeOperation = "source-atop";
    const shade = one.createLinearGradient(
      left ? size * 0.55 : size * 1.45,
      0,
      left ? size * 1.5 : size * 0.5,
      0,
    );
    shade.addColorStop(0, "#7a441c30");
    shade.addColorStop(0.45, "#12201f80");
    shade.addColorStop(1, "#0c181ac8");
    one.fillStyle = shade;
    one.fillRect(0, 0, size * 2, size * 2);
    ctx.drawImage(sheet, middle + away - size / 2, 426 + down, size, size);
  }
}
// `spread` draws the beacons in toward the fire where a phone shows less sky.
export function paintHero(
  ctx,
  saved = 0,
  spread = 1,
  guests = [],
  dog = false,
  cloak = null,
) {
  const { width, height, fire } = HERO;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#0a161d");
  sky.addColorStop(0.45, "#14302f");
  sky.addColorStop(0.75, "#335047");
  sky.addColorStop(1, "#16251f");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < 170; i++) {
    const y = hash(i + 40) ** 1.4 * 330;
    circle(
      ctx,
      hash(i) * width,
      y,
      0.5 + hash(i + 80) * 1.1,
      `rgba(255,247,214,${(0.2 + hash(i + 120) * 0.6) * (1 - y / 420)})`,
    );
  }
  glow(ctx, 1290, 96, 94, "#dfe9cf", 0.2);
  circle(ctx, 1290, 96, 25, "#e6e6c8");
  circle(ctx, 1300, 90, 23, "#132a2b");
  ridge(ctx, 372, 150, 90, 1.2, "#1b3a38");
  ridge(ctx, 410, 110, 64, 3.4, "#163030");
  // A beacon burns on the hills for every town already saved.
  for (let i = 0; i < Math.min(6, saved); i++) {
    const x = 800 + ([330, 1130, 560, 1420, 120, 980][i] - 800) * spread,
      y = [322, 330, 346, 340, 336, 352][i];
    glow(ctx, x, y, 40, "#ffb35c", 0.75);
    path(
      ctx,
      [
        [x - 4, y + 4],
        [x, y - 9],
        [x + 4, y + 4],
      ],
      "#ffe0a0",
    );
  }
  // The seventh is a lighthouse, and it reaches a good deal further.
  if (saved > 6) {
    const x = 800 + 640 * spread,
      y = 300;
    for (const [dx, dy, spill] of [
      [-420, -46, 40],
      [300, -30, 28],
    ]) {
      const beam = ctx.createLinearGradient(x, y, x + dx, y + dy);
      beam.addColorStop(0, "#fff3c270");
      beam.addColorStop(1, "#fff3c200");
      path(
        ctx,
        [
          [x, y - 2],
          [x + dx, y + dy - spill],
          [x + dx, y + dy + spill],
          [x, y + 2],
        ],
        beam,
      );
    }
    path(
      ctx,
      [
        [x - 8, y + 66],
        [x - 5, y + 4],
        [x + 5, y + 4],
        [x + 8, y + 66],
      ],
      "#0e2224",
    );
    glow(ctx, x, y, 44, "#fff0bd", 0.9);
    circle(ctx, x, y, 4, "#fffbe8");
  }
  for (let i = 0; i < 90; i++) {
    const x = hash(i + 700) * width;
    pine(
      ctx,
      x,
      432 + hash(i + 800) * 16 - Math.abs(x - 800) * 0.012,
      15 + hash(i + 900) * 13,
      "#112826",
    );
  }
  ctx.fillStyle = radial(ctx, fire.x, fire.y - 10, 440, [
    [0, "#ffb35c66"],
    [0.35, "#e08a3f33"],
    [1, "#e08a3f00"],
  ]);
  ctx.fillRect(0, 0, width, height);
  const ground = ctx.createRadialGradient(
    fire.x,
    fire.y + 20,
    20,
    fire.x,
    fire.y + 60,
    620,
  );
  ground.addColorStop(0, "#8d7a4c");
  ground.addColorStop(0.35, "#3d4c35");
  ground.addColorStop(1, "#101c1c");
  ctx.fillStyle = ground;
  ctx.beginPath();
  ctx.moveTo(-10, 474);
  ctx.quadraticCurveTo(800, 398, width + 10, 474);
  ctx.lineTo(width + 10, height);
  ctx.lineTo(-10, height);
  ctx.fill();
  if (festival() === "midwinter") {
    ctx.fillStyle = "#cfe0e63d";
    ctx.fill();
  }
  for (const [x, y, w, h, lit] of HOUSES) house(ctx, x, y, w, h, lit);
  dressHero(ctx, HOUSES);
  for (let i = 0; i < 34; i++) {
    const edge = i % 2 ? hash(i + 60) * 470 : width - hash(i + 60) * 470;
    pine(ctx, edge, 492 + hash(i + 61) * 56, 36 + hash(i + 62) * 40, "#0b1717");
  }
  // The Warden watches the dark, lantern raised.
  const x = 880,
    y = 474;
  ellipse(ctx, x, y + 2, 17, 4, "#0008");
  const outline = [
    [x - 13, y],
    [x - 7, y - 30],
    [x - 6, y - 43],
    [x, y - 50],
    [x + 7, y - 42],
    [x + 7, y - 30],
    [x + 14, y],
  ];
  const worn = cloth(cloak)?.cloth;
  path(ctx, outline, worn ? worn[0] : "#17332f");
  if (worn) path(ctx, outline, "#0b1a1c90");
  line(
    ctx,
    [
      [x - 13, y],
      [x - 7, y - 30],
      [x - 6, y - 43],
      [x, y - 50],
    ],
    "#e79a54",
    2.2,
  );
  line(
    ctx,
    [
      [x + 18, y],
      [x + 18, y - 64],
    ],
    "#241c16",
    3.5,
  );
  glow(ctx, x + 18, y - 68, 34, "#ffd98e", 0.8);
  circle(ctx, x + 18, y - 68, 5, "#fff0c0");
  // Whoever kept the fire first has come back to sit beside it.
  if (saved > 6) {
    const x = 716,
      y = 476;
    ellipse(ctx, x, y + 2, 22, 4, "#0008");
    path(
      ctx,
      [
        [x - 19, y],
        [x - 14, y - 20],
        [x - 7, y - 32],
        [x - 5, y - 42],
        [x + 3, y - 45],
        [x + 9, y - 36],
        [x + 9, y - 25],
        [x + 20, y - 8],
        [x + 23, y],
      ],
      "#2c3b3e",
    );
    line(
      ctx,
      [
        [x + 3, y - 45],
        [x + 9, y - 36],
        [x + 9, y - 25],
        [x + 20, y - 8],
      ],
      "#e79a54",
      2.2,
    );
    path(
      ctx,
      [
        [x + 3, y - 34],
        [x + 10, y - 33],
        [x + 11, y - 17],
        [x + 5, y - 20],
      ],
      "#cfd4c8",
    );
  }
  company(ctx, guests, fire.x);
  // Bramble comes too, once her mill is safe, and sits nearest the warmth.
  if (dog) {
    ctx.save();
    ctx.translate(fire.x - 62, 478);
    ctx.scale(1.08, 1.08);
    drawDog(ctx, "s", 0);
    ctx.restore();
  }
  // Fade into the page.
  const fade = ctx.createLinearGradient(0, height - 90, 0, height);
  fade.addColorStop(0, "#101c1c00");
  fade.addColorStop(1, "#101c1c");
  ctx.fillStyle = fade;
  ctx.fillRect(0, height - 90, width, 90);
}

// Draws the fire in a 240 × 260 canvas whose base sits at (120, 230).
/** How high a stoked fire stands, so many seconds after the poker. */
export const stoked = (since) =>
  since >= 0 && since < 2 ? Math.min(1, since * 9) * (1 - since / 2) ** 2 : 0;
export function paintHeroFire(ctx, clock, since = Infinity) {
  const stoke = stoked(since);
  ctx.clearRect(0, 0, 240, 260);
  const { halo, tongues, sparks } = flame();
  glow(
    ctx,
    120,
    178,
    100 + Math.sin(clock * 6) * 3 + stoke * 18,
    halo,
    0.5 + stoke * 0.3,
  );
  for (const a of [0.3, -0.3]) {
    ctx.save();
    ctx.translate(120, 226);
    ctx.rotate(a);
    ctx.fillStyle = "#3a291d";
    ctx.fillRect(-36, -6, 72, 12);
    ctx.fillStyle = "#7a5030";
    ctx.fillRect(-36, -6, 72, 3.5);
    ctx.restore();
  }
  for (const [w, h, color, speed, offset] of [
    [34, 122, tongues[0], 4.3, 0],
    [27, 98, tongues[1], 5.7, 1.6],
    [18, 70, tongues[2], 7.1, 3.1],
    [9, 38, tongues[3], 8.3, 4.4],
  ]) {
    const sway = Math.sin(clock * speed + offset) * w * 0.3,
      tall =
        h * (1 + Math.sin(clock * speed * 1.37 + offset) * 0.07 + stoke * 0.42);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(120, 230);
    ctx.bezierCurveTo(
      120 - w * 1.7,
      227,
      120 - w,
      230 - tall * 0.55,
      120 + sway,
      230 - tall,
    );
    ctx.bezierCurveTo(
      120 + w * 0.7,
      230 - tall * 0.6,
      120 + w * 1.8,
      225,
      120,
      230,
    );
    ctx.fill();
  }
  for (let i = 0; i < 16; i++) {
    const f = (clock * (0.22 + hash(i) * 0.16) + hash(i + 9)) % 1;
    ctx.globalAlpha = Math.sin(f * Math.PI) * 0.9;
    circle(
      ctx,
      120 + Math.sin(f * 6 + i * TAU * 0.3) * (12 + f * 40),
      206 - f * 200,
      1.7,
      sparks[i % 2],
    );
  }
  // A shower of its own, thrown wide and gone in two seconds. On a feast day
  // somebody has put the festival's colors in the logs.
  const thrown = FESTIVALS[festival()]?.lamps || sparks;
  for (let i = 0; since >= 0 && since < 2 && i < 26; i++) {
    const f = since / (1.1 + hash(i + 40) * 0.9);
    if (f >= 1) continue;
    const out = (hash(i + 71) - 0.5) * 190;
    ctx.globalAlpha = 1 - f * f;
    circle(
      ctx,
      120 + out * Math.sqrt(f),
      198 - (90 + hash(i + 23) * 95) * Math.sin(Math.min(1, f * 1.15) * 1.7),
      2.4 - f * 1.4,
      thrown[i % thrown.length],
    );
  }
  ctx.globalAlpha = 1;
}
