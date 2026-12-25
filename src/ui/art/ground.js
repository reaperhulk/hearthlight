import { createMap, routePoint } from "../../engine/content.js";
import {
  SIZE,
  TAU,
  blob,
  circle,
  ellipse,
  hash,
  line,
  path,
  pt,
  radial,
} from "./shapes.js";

// Each town keeps its own weather, soil and trees.
export const THEMES = {
  first: {
    outer: "#29473a",
    middle: "#4c6d49",
    inner: "#7f9063",
    tuft: ["#5f8152", "#88a067", "#3f6145"],
    road: ["#34442f", "#a18d63", "#c0ab7c", "#d5c294"],
    trees: ["#38634a", "#446f4b", "#2f5643"],
    flowers: ["#f0dc9a", "#e9b49b", "#dfe6cf"],
    plot: ["#76845a", "#98a271"],
  },
  meadow: {
    outer: "#2b4836",
    middle: "#577446",
    inner: "#8d9660",
    tuft: ["#6b8a4d", "#98a861", "#486943"],
    road: ["#38442c", "#a38b5d", "#c3aa75", "#d8c38e"],
    trees: ["#3e6a43", "#567c46", "#33593e"],
    flowers: ["#f2d889", "#d98f7c", "#cbb5dc"],
    plot: ["#7d8752", "#a0a56a"],
  },
  marsh: {
    outer: "#1d3f42",
    middle: "#3a6359",
    inner: "#73856a",
    tuft: ["#4d7a66", "#78977a", "#2f584f"],
    road: ["#23403c", "#867a5a", "#a5956c", "#bfae82"],
    trees: ["#2c5a50", "#3d6b59", "#254b48"],
    flowers: ["#e8e3c1", "#a9d6c8", "#dcb0c4"],
    plot: ["#5f7a62", "#87997a"],
  },
  ridge: {
    outer: "#33332f",
    middle: "#5c5647",
    inner: "#8a7d61",
    tuft: ["#6f684f", "#8d8160", "#4a473b"],
    road: ["#2f2c28", "#8b775b", "#aa9370", "#c4ac85"],
    trees: ["#4b5444", "#5a5d49", "#3d463c"],
    flowers: ["#d9a066", "#c9c0a0", "#b46c50"],
    plot: ["#746a50", "#978a69"],
  },
  frost: {
    outer: "#5a7185",
    middle: "#8fa5b3",
    inner: "#c5cfcd",
    tuft: ["#a9b9b9", "#e6eeec", "#7c919b"],
    road: ["#5b6d78", "#9c9a92", "#b9b4a8", "#d6d2c6"],
    trees: ["#3c5f5f", "#46696a", "#32535a"],
    flowers: ["#b5414a", "#c95a55", "#e9f1f0"],
    plot: ["#8f9c99", "#aeb7ae"],
  },
  hollow: {
    outer: "#1e1a26",
    middle: "#3b3440",
    inner: "#6d6158",
    tuft: ["#544b52", "#766a63", "#332d3a"],
    road: ["#211d27", "#6b6058", "#867a6c", "#a3967f"],
    trees: ["#3a3540", "#443d47", "#2d2935"],
    flowers: ["#c7b8e0", "#8f7fb5", "#d9c9a0"],
    plot: ["#5d544e", "#7c7063"],
  },
  shore: {
    outer: "#4a5b45",
    middle: "#8d8f63",
    inner: "#c2b283",
    tuft: ["#8c9660", "#c0b777", "#66784f"],
    road: ["#5a5640", "#b9a77b", "#d2c294", "#e6d9b0"],
    trees: ["#4a6a50", "#5a7752", "#3e5c49"],
    flowers: ["#f0e6d0", "#d5a3b8", "#e9cf7e"],
    plot: ["#8f8b62", "#b0a878"],
  },
};
const themeOf = (town) => THEMES[town] || THEMES.meadow;

function pine(ctx, x, y, s, tone) {
  ellipse(ctx, x + s * 0.16, y + s * 0.62, s * 0.55, s * 0.16, "#10201a55");
  ctx.fillStyle = "#4a3b2d";
  ctx.fillRect(x - s * 0.07, y + s * 0.3, s * 0.14, s * 0.35);
  for (const [top, bottom, half] of [
    [-0.45, 0.42, 0.58],
    [-0.78, 0.08, 0.46],
    [-1.08, -0.3, 0.32],
  ]) {
    path(
      ctx,
      [
        [x, y + s * top],
        [x - s * half, y + s * bottom],
        [x, y + s * (bottom + 0.08)],
        [x + s * half, y + s * bottom],
      ],
      tone,
    );
    path(
      ctx,
      [
        [x, y + s * top],
        [x, y + s * (bottom + 0.08)],
        [x + s * half, y + s * bottom],
      ],
      "#0c1f1c4d",
    );
    line(
      ctx,
      [
        [x - s * half * 0.12, y + s * (top + 0.14)],
        [x - s * half * 0.78, y + s * (bottom - 0.05)],
      ],
      "#dfe6b322",
      1.4,
    );
  }
}
// Snow lies on the shoulders of each bough.
function snowPine(ctx, x, y, s, tone) {
  pine(ctx, x, y, s, tone);
  for (const [top, bottom, half] of [
    [-0.45, 0.42, 0.58],
    [-0.78, 0.08, 0.46],
    [-1.08, -0.3, 0.32],
  ])
    path(
      ctx,
      [
        [x, y + s * top],
        [x - s * half, y + s * bottom],
        [x - s * half * 0.5, y + s * (bottom - 0.14)],
        [x - s * half * 0.12, y + s * (bottom - 0.02)],
        [x + s * half * 0.32, y + s * (bottom - 0.22)],
      ],
      "#eef4f3",
    );
}
// What is left of a colonnade.
function column(ctx, x, y, s, i) {
  const h = s * (0.7 + hash(i + 44) * 1.1);
  ellipse(ctx, x + s * 0.25, y + s * 0.42, s * 0.6, s * 0.17, "#0a081066");
  ctx.fillStyle = "#6e6773";
  ctx.fillRect(x - s * 0.34, y + s * 0.2, s * 0.68, s * 0.22);
  ctx.fillStyle = "#8a828a";
  path(
    ctx,
    [
      [x - s * 0.24, y + s * 0.22],
      [x - s * 0.22, y - h],
      [x + s * 0.02, y - h - s * 0.14],
      [x + s * 0.22, y - h + s * 0.16],
      [x + s * 0.24, y + s * 0.22],
    ],
    "#8a828a",
  );
  path(
    ctx,
    [
      [x + s * 0.06, y + s * 0.22],
      [x + s * 0.06, y - h - s * 0.08],
      [x + s * 0.22, y - h + s * 0.16],
      [x + s * 0.24, y + s * 0.22],
    ],
    "#231d2c70",
  );
  line(
    ctx,
    [
      [x - s * 0.12, y + s * 0.18],
      [x - s * 0.11, y - h + s * 0.06],
    ],
    "#d6ccc440",
    1.5,
  );
}
function broadleaf(ctx, x, y, s, tone, fruit = null) {
  ellipse(ctx, x + s * 0.14, y + s * 0.6, s * 0.6, s * 0.17, "#10201a55");
  path(
    ctx,
    [
      [x - s * 0.1, y + s * 0.62],
      [x - s * 0.05, y],
      [x + s * 0.05, y],
      [x + s * 0.1, y + s * 0.62],
    ],
    "#594330",
  );
  for (const [dx, dy, r] of [
    [-0.3, 0, 0.36],
    [0.32, 0.02, 0.34],
    [0, -0.3, 0.44],
  ])
    circle(ctx, x + s * dx, y + s * dy, s * r, tone);
  circle(ctx, x + s * 0.2, y - s * 0.06, s * 0.36, "#0c1f1c30");
  circle(ctx, x - s * 0.16, y - s * 0.4, s * 0.2, "#eef0b61c");
  if (fruit)
    for (let i = 0; i < 6; i++)
      circle(
        ctx,
        x + (hash(x + i) - 0.5) * s * 0.9,
        y - s * 0.12 + (hash(y + i * 3) - 0.5) * s * 0.65,
        Math.max(1.6, s * 0.065),
        fruit,
      );
}
function willow(ctx, x, y, s, tone) {
  broadleaf(ctx, x, y - s * 0.1, s, tone);
  for (let i = 0; i < 7; i++) {
    const px = x - s * 0.6 + i * s * 0.2;
    line(
      ctx,
      [
        [px, y - s * 0.12],
        [px + (i - 3) * s * 0.03, y + s * (0.3 + hash(i + x) * 0.22)],
      ],
      tone,
      Math.max(1.5, s * 0.07),
    );
  }
}
function deadTree(ctx, x, y, s) {
  ellipse(ctx, x + s * 0.1, y + s * 0.6, s * 0.4, s * 0.12, "#10151255");
  const bark = "#2f2a27";
  line(
    ctx,
    [
      [x, y + s * 0.6],
      [x - s * 0.04, y - s * 0.2],
      [x + s * 0.1, y - s * 0.75],
    ],
    bark,
    s * 0.13,
  );
  line(
    ctx,
    [
      [x - s * 0.03, y - s * 0.05],
      [x - s * 0.35, y - s * 0.42],
      [x - s * 0.36, y - s * 0.68],
    ],
    bark,
    s * 0.075,
  );
  line(
    ctx,
    [
      [x, y - s * 0.25],
      [x + s * 0.34, y - s * 0.52],
    ],
    bark,
    s * 0.065,
  );
}
function boulder(ctx, x, y, s, tone = "#7a7565") {
  ellipse(ctx, x + s * 0.15, y + s * 0.45, s * 0.85, s * 0.28, "#10151255");
  blob(
    ctx,
    [
      [x - s * 0.8, y + s * 0.4],
      [x - s * 0.6, y - s * 0.35],
      [x, y - s * 0.65],
      [x + s * 0.7, y - s * 0.25],
      [x + s * 0.8, y + s * 0.45],
    ],
    tone,
  );
  blob(
    ctx,
    [
      [x + s * 0.05, y + s * 0.4],
      [x + s * 0.15, y - s * 0.45],
      [x + s * 0.65, y - s * 0.2],
      [x + s * 0.75, y + s * 0.4],
    ],
    "#1c1f1c40",
  );
  line(
    ctx,
    [
      [x - s * 0.45, y - s * 0.25],
      [x - s * 0.05, y - s * 0.48],
    ],
    "#fff3cc38",
    1.6,
  );
}
function reeds(ctx, x, y, s) {
  for (let i = 0; i < 5; i++) {
    const dx = (i - 2) * 3.2,
      h = s * (0.75 + hash(x + i) * 0.5);
    line(
      ctx,
      [
        [x + dx, y],
        [x + dx * 1.5, y - h],
      ],
      "#7c9662",
      1.6,
    );
    if (i % 2 === 0) ellipse(ctx, x + dx * 1.5, y - h, 1.8, 4.2, "#8a6242");
  }
}
function curve(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length - 1; i++)
    ctx.quadraticCurveTo(
      points[i].x,
      points[i].y,
      (points[i].x + points[i + 1].x) / 2,
      (points[i].y + points[i + 1].y) / 2,
    );
  const last = points.at(-1);
  ctx.lineTo(last.x, last.y);
}

function water(ctx, points, width) {
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  for (const [extra, color] of [
    [16, "#1d3a3060"],
    [8, "#a39a6f"],
    [0, "#2f6d70"],
    [-width * 0.45, "#3f8584"],
  ]) {
    curve(ctx, points);
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, width + extra);
    ctx.stroke();
  }
  for (let i = 1; i < points.length - 1; i++)
    for (let j = 0; j < 3; j++) {
      const x = points[i].x + (hash(i * 7 + j) - 0.5) * width * 0.6,
        y = points[i].y + (hash(i * 11 + j) - 0.5) * width * 0.6;
      line(
        ctx,
        [
          [x - 6, y],
          [x, y - 1.5],
          [x + 6, y],
        ],
        "#bfe0d055",
        1.2,
      );
    }
}
function frozenLake(ctx, ponds) {
  for (const [x, y, rx, ry, tilt] of [
    [588, 236, 92, 66, 0.15],
    [140, 262, 74, 48, -0.2],
    [905, 470, 170, 100, 0.1],
    [-170, 560, 160, 86, -0.1],
  ]) {
    ponds.push([x, y, rx, ry]);
    ellipse(ctx, x, y + 3, rx + 9, ry + 8, "#4a647b80", tilt);
    ellipse(ctx, x, y, rx + 6, ry + 5, "#f2f7f6", tilt);
    ellipse(ctx, x, y, rx, ry, "#8fb7c9", tilt);
    ellipse(ctx, x + 6, y + 5, rx * 0.74, ry * 0.68, "#76a3ba", tilt);
    for (let i = 0; i < 4; i++) {
      const a = hash(x + i * 3) * TAU,
        points = [[x + (hash(x + i) - 0.5) * rx, y + (hash(y + i) - 0.5) * ry]];
      for (let j = 0; j < 3; j++) {
        const [px, py] = points.at(-1),
          b = a + (hash(i * 7 + j + x) - 0.5) * 1.6;
        points.push([px + Math.cos(b) * rx * 0.2, py + Math.sin(b) * ry * 0.2]);
      }
      line(ctx, points, "#e8f5f8a0", 1.4);
    }
    line(
      ctx,
      [
        [x - rx * 0.6, y - ry * 0.35],
        [x - rx * 0.1, y - ry * 0.55],
      ],
      "#ffffff80",
      4,
    );
  }
}
function ribs(ctx, x, y, s, side) {
  ellipse(ctx, x, y + 3, s * 1.2, s * 0.35, "#0a081050");
  line(
    ctx,
    [
      [x - s, y + 2],
      [x + s, y],
    ],
    "#c9bfa8",
    2.6,
  );
  for (let i = 0; i < 4; i++) {
    const px = x - s * 0.7 + i * s * 0.45;
    ctx.beginPath();
    ctx.moveTo(px, y + 1);
    ctx.quadraticCurveTo(
      px + side * s * 0.4,
      y - s * 0.5,
      px + side * s * 0.1,
      y - s * (0.85 - i * 0.1),
    );
    ctx.strokeStyle = "#d8cfb8";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}
function planks(ctx, p, angle, length, width) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(angle);
  ctx.fillStyle = "#0c1d1a55";
  ctx.fillRect(-length / 2, -width / 2 + 4, length, width);
  for (let x = -length / 2; x < length / 2; x += 6) {
    ctx.fillStyle = hash(x + length) > 0.5 ? "#a58358" : "#b69365";
    ctx.fillRect(x, -width / 2, 5.2, width);
  }
  ctx.fillStyle = "#6c5239";
  ctx.fillRect(-length / 2 - 2, -width / 2 - 2, length + 4, 3.5);
  ctx.fillRect(-length / 2 - 2, width / 2 - 1.5, length + 4, 3.5);
  ctx.restore();
}

function laneInfo(town, rules, layout) {
  const { lanes, slots } = createMap(town, rules, layout);
  return {
    slots,
    lanes: lanes.map((lane) => {
      const points = Array.from({ length: 41 }, (_, i) =>
        pt(routePoint(lane, i / 40, town, rules, layout)),
      );
      // Continue the road past the playable square, away from its first bend.
      const a = points[0],
        b = points[4];
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const far = {
        x: a.x + ((a.x - b.x) / d) * 700,
        y: a.y + ((a.y - b.y) / d) * 700,
      };
      return { lane, points, far };
    }),
  };
}

// Where Farlight's land stops, for any height on the map.
const COAST = [
  [-40, 612],
  [60, 652],
  [150, 676],
  [250, 662],
  [330, 672],
  [430, 660],
  [510, 622],
  [600, 596],
  [680, 606],
  [780, 630],
];
export function coast(y) {
  const i = Math.max(
    1,
    COAST.findIndex(([at]) => at >= y),
  );
  const [a, from] = COAST[i - 1],
    [b, to] = COAST[i];
  const f = Math.max(0, Math.min(1, (y - a) / (b - a)));
  return from + (to - from) * f * f * (3 - 2 * f);
}
function sea(ctx, right) {
  const shape = (inset, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(right + 10, -10);
    for (let y = -10; y <= SIZE + 10; y += 10)
      ctx.lineTo(coast(y) + inset + Math.sin(y * 0.07 + inset) * 3, y);
    ctx.lineTo(right + 10, SIZE + 10);
    ctx.fill();
  };
  shape(-30, "#d9c99a66");
  shape(-16, "#dccfa3");
  shape(-3, "#a99a6d");
  shape(3, "#e6f1e4");
  shape(8, "#4f9a9a");
  shape(24, "#367f88");
  shape(58, "#28677a");
  shape(130, "#205468");
  for (let i = 0; i < 26 + (right - SIZE) / 9; i++) {
    const y = hash(i + 3100) * SIZE,
      x = coast(y) + 34 + hash(i + 3200) * (right - coast(y) - 30);
    line(
      ctx,
      [
        [x - 9, y],
        [x, y - 2],
        [x + 9, y],
      ],
      "#cfeee555",
      1.4,
    );
  }
}
// Tall enough to be seen from the Last Beacon.
export const LIGHTHOUSE = { x: 594, y: 128, lamp: 92 };
function lighthouse(ctx) {
  const { x, y, lamp } = LIGHTHOUSE;
  for (const [dx, dy, s] of [
    [-26, 12, 15],
    [27, 10, 17],
    [6, 18, 20],
  ])
    boulder(ctx, x + dx, y + dy, s, "#8b8876");
  ellipse(ctx, x + 6, y + 9, 34, 9, "#10201a55");
  const at = (h) => 15 - h * 0.075;
  const band = (from, to, fill) =>
    path(
      ctx,
      [
        [x - at(from), y + 6 - from],
        [x - at(to), y + 6 - to],
        [x + at(to), y + 6 - to],
        [x + at(from), y + 6 - from],
      ],
      fill,
    );
  band(0, 78, "#f1ead6");
  band(16, 32, "#b8503f");
  band(48, 64, "#b8503f");
  path(
    ctx,
    [
      [x + 3, y + 6],
      [x + 2, y - 72],
      [x + at(78), y - 72],
      [x + at(0), y + 6],
    ],
    "#1c2a3030",
  );
  ctx.fillStyle = "#3b3128";
  ctx.fillRect(x - 4, y - 8, 8, 14);
  ctx.fillStyle = "#2c3a40";
  ctx.fillRect(x - 13, y - 76, 26, 5);
  ctx.fillStyle = "#5c6d70";
  ctx.fillRect(x - 7, y - lamp - 8, 14, 24);
  ctx.fillStyle = "#e9e2c4";
  ctx.fillRect(x - 5, y - lamp - 5, 10, 16);
  path(
    ctx,
    [
      [x - 11, y - lamp - 8],
      [x, y - lamp - 21],
      [x + 11, y - lamp - 8],
    ],
    "#8d3b31",
  );
}
function duneGrass(ctx, x, y, s) {
  ellipse(ctx, x, y + 3, s * 0.95, s * 0.3, "#e3d5a566");
  for (let i = 0; i < 7; i++) {
    const lean = (i - 3) * 0.16 + 0.18;
    line(
      ctx,
      [
        [x + (i - 3) * s * 0.13, y + 2],
        [x + (i - 3) * s * 0.17 + lean * s * 0.5, y - s * 0.45],
        [
          x + (i - 3) * s * 0.2 + lean * s * 1.3,
          y - s * (0.75 + hash(x + i) * 0.3),
        ],
      ],
      i % 2 ? "#7f8f57" : "#a7ab6b",
      1.8,
    );
  }
}

// margin adds scenery to both sides of the playable square, in logical units.
export function paintGround(ctx, town, rules = 5, layout = null, margin = 0) {
  const theme = themeOf(town);
  const left = -margin,
    width = SIZE + margin * 2;
  ctx.clearRect(left, 0, width, SIZE);
  ctx.fillStyle = theme.outer;
  ctx.fillRect(left, 0, width, SIZE);
  ctx.fillStyle = radial(ctx, 360, 370, 420 + margin * 0.4, [
    [0, theme.inner],
    [0.5, theme.middle],
    [1, theme.outer],
  ]);
  ctx.fillRect(left, 0, width, SIZE);
  // Broad, soft variation keeps the ground from reading as a flat gradient.
  for (let i = 0; i < 46; i++)
    ellipse(
      ctx,
      left + hash(i + 900) * width,
      hash(i + 950) * SIZE,
      30 + hash(i + 970) * 70,
      14 + hash(i + 980) * 28,
      i % 2 ? "#f3eebc0b" : "#0a1c1a12",
      hash(i) * 0.6 - 0.3,
    );
  const { slots, lanes } = laneInfo(town, rules, layout);
  const clear = (x, y, road, plot) =>
    Math.hypot(x - 360, y - 360) > 96 &&
    !slots.some((s) => Math.hypot(x - s.x * SIZE, y - s.y * SIZE) < plot) &&
    !lanes.some(
      ({ points, far }) =>
        points.some((p) => Math.hypot(x - p.x, y - p.y) < road) ||
        distanceToSegment(x, y, points[0], far) < road,
    );

  // Nothing with roots grows in open water.
  const ponds = [];
  let stream = [];
  const wet = (x, y, pad = 0) =>
    (town === "shore" && x > coast(y) - 26 - pad) ||
    ponds.some(
      ([px, py, rx, ry]) =>
        ((x - px) / (rx + 12 + pad)) ** 2 + ((y - py) / (ry + 12 + pad)) ** 2 <
        1,
    ) ||
    stream.some(
      (p, i) => i && distanceToSegment(x, y, stream[i - 1], p) < 27 + pad,
    );
  const bridges = [];
  if (town === "marsh") {
    for (const [x, y, rx, ry, tilt] of [
      [125, 335, 105, 62, 0.25],
      [585, 545, 120, 66, -0.3],
      [560, 175, 88, 48, 0.2],
      [250, 610, 74, 32, 0.1],
      [-150, 520, 140, 80, 0.2],
      [880, 300, 150, 80, -0.2],
    ]) {
      ponds.push([x, y, rx, ry]);
      ellipse(ctx, x, y + 3, rx + 10, ry + 9, "#1b3a3570", tilt);
      ellipse(ctx, x, y, rx + 6, ry + 5, "#8e936a", tilt);
      ellipse(ctx, x, y, rx, ry, "#2c6367", tilt);
      ellipse(ctx, x + 5, y + 4, rx * 0.78, ry * 0.72, "#24555b", tilt);
      for (let i = 0; i < 6; i++) {
        const px = x + (hash(x + i) - 0.5) * rx * 1.3,
          py = y + (hash(y + i * 5) - 0.5) * ry * 1.2;
        if (i % 2)
          line(
            ctx,
            [
              [px - 9, py],
              [px, py - 1.6],
              [px + 9, py],
            ],
            "#b9ded066",
            1.3,
          );
        else {
          ctx.fillStyle = "#6f9b6c";
          ctx.beginPath();
          ctx.ellipse(px, py, 6.5, 4, 0, 0.35, TAU - 0.25);
          ctx.lineTo(px, py);
          ctx.fill();
          if (i === 2) circle(ctx, px + 1, py - 1.5, 2.2, "#f1d0d8");
        }
      }
    }
    for (const { points } of lanes)
      for (const i of [9, 16]) bridges.push([points[i], points[i + 1]]);
  } else if (town === "first" || town === "meadow") {
    // The stream that gives River road its name.
    const river = lanes[1];
    const p = river.points[3],
      n = river.points[4];
    const a = Math.atan2(n.y - p.y, n.x - p.x) + Math.PI / 2;
    const at = (d, wobble) => ({
      x: p.x + Math.cos(a) * d + Math.cos(a - Math.PI / 2) * wobble,
      y: p.y + Math.sin(a) * d + Math.sin(a - Math.PI / 2) * wobble,
    });
    stream = [
      at(-1500, -60),
      at(-900, 40),
      at(-620, -60),
      at(-420, -110),
      at(-260, -20),
      at(-130, -40),
      at(0, 0),
      at(110, 8),
      at(230, -40),
      at(420, 0),
      at(900, 30),
    ];
    water(ctx, stream, 26);
    bridges.push([p, n]);
  } else if (town === "frost") {
    frozenLake(ctx, ponds);
    for (let i = 0; i < 34; i++) {
      // Drifts, each with one lit edge.
      const x = left + hash(i + 2100) * width,
        y = hash(i + 2200) * SIZE,
        w = 26 + hash(i + 2300) * 46;
      if (!clear(x, y, 34, 44) || wet(x, y, 14)) continue;
      ellipse(ctx, x, y + 4, w, w * 0.24, "#4a647b40");
      ellipse(ctx, x, y, w, w * 0.22, "#dfe9ea");
      ellipse(ctx, x - w * 0.12, y - 2, w * 0.7, w * 0.12, "#fafdfb");
    }
  } else if (town === "shore") {
    sea(ctx, SIZE + margin);
  } else if (town === "hollow") {
    for (let i = 0; i < 9; i++) {
      // Old ring-stones and cold violet seams under the ash.
      const x = left + hash(i + 1700) * width,
        y = hash(i + 1800) * SIZE;
      if (!clear(x, y, 52, 60)) continue;
      ellipse(ctx, x, y, 40, 24, "#0f0b1766");
      ellipse(ctx, x, y, 30, 17, "#1a1326");
      ellipse(ctx, x, y + 1, 20, 10, "#4b3a72");
      ellipse(ctx, x, y + 2, 10, 5, "#8d74c4");
      for (let j = 0; j < 9; j++) {
        const a = (j / 9) * TAU + i;
        ellipse(
          ctx,
          x + Math.cos(a) * 34,
          y + Math.sin(a) * 20,
          5.5,
          4,
          j % 2 ? "#8a828a" : "#6e6773",
          a,
        );
      }
    }
    for (let i = 0; i < 14; i++) {
      const x = left + hash(i + 2500) * width,
        y = hash(i + 2600) * SIZE;
      if (!clear(x, y, 34, 44)) continue;
      ribs(ctx, x, y, 13 + hash(i + 2700) * 10, i % 2 ? 1 : -1);
    }
  } else if (town === "ridge") {
    for (let i = 0; i < 13 + Math.round(margin / 40); i++) {
      const x = left + hash(i + 1200) * width,
        y = hash(i + 1300) * SIZE;
      if (!clear(x, y, 46, 58)) continue;
      const points = [[x, y]];
      let angle = hash(i + 1400) * TAU;
      for (let j = 0; j < 5; j++) {
        angle += (hash(i * 9 + j) - 0.5) * 1.5;
        const [px, py] = points.at(-1);
        points.push([px + Math.cos(angle) * 12, py + Math.sin(angle) * 9]);
      }
      line(ctx, points, "#2a211d", 6);
      line(ctx, points, "#b4532e", 2.6);
      line(ctx, points.slice(1, 5), "#f3a552", 1.1);
    }
  }

  const count = Math.round((230 * width) / SIZE);
  for (let i = 0; i < count; i++) {
    const x = left + hash(i) * width,
      y = hash(i + 1000) * SIZE;
    if (!clear(x, y, 22, 27) || wet(x, y)) continue;
    const tone = theme.tuft[i % 3];
    if (i % 9 === 4) {
      const flower = theme.flowers[(i >> 2) % 3];
      for (let j = 0; j < 3; j++)
        circle(
          ctx,
          x + (hash(i + j * 40) - 0.5) * 12,
          y + (hash(i + j * 70) - 0.5) * 8,
          1.7,
          flower,
        );
    } else if (i % 13 === 5) {
      ellipse(ctx, x, y + 1.5, 4.5, 2.2, "#10201a40");
      ellipse(
        ctx,
        x,
        y,
        4,
        2.6,
        ["ridge", "hollow"].includes(town) ? "#77705e" : "#8a907c",
      );
    } else {
      const h = 3 + hash(i + 77) * 4;
      line(
        ctx,
        [
          [x - 3, y - h * 0.8],
          [x, y],
          [x + 0.4, y - h],
        ],
        tone,
        1.3,
      );
      line(
        ctx,
        [
          [x, y],
          [x + 3.4, y - h * 0.7],
        ],
        tone,
        1.2,
      );
    }
  }

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const [w, color] of [
    [38, `${theme.road[0]}90`],
    [31, theme.road[0]],
    [27, theme.road[1]],
    [20, theme.road[2]],
  ])
    for (const { points, far } of lanes) {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      curve(ctx, [far, ...points]);
      ctx.stroke();
    }
  for (const { lane, points, far } of lanes) {
    const all = [far, ...points];
    for (let i = 1; i < all.length - 3; i++) {
      const p = all[i],
        q = all[i + 1];
      const a = Math.atan2(q.y - p.y, q.x - p.x);
      const seed = i + lane.id * 80;
      const off = (hash(seed) - 0.5) * 17;
      const x = p.x + Math.cos(a + Math.PI / 2) * off,
        y = p.y + Math.sin(a + Math.PI / 2) * off;
      if (i % 3 === 0)
        ellipse(
          ctx,
          x,
          y,
          3.2,
          2,
          hash(seed + 5) > 0.5 ? theme.road[3] : `${theme.road[0]}77`,
        );
      // Wheel ruts.
      if (i % 2)
        for (const side of [-5, 5])
          line(
            ctx,
            [
              [
                p.x + Math.cos(a + Math.PI / 2) * side,
                p.y + Math.sin(a + Math.PI / 2) * side,
              ],
              [
                p.x + Math.cos(a) * 6 + Math.cos(a + Math.PI / 2) * side,
                p.y + Math.sin(a) * 6 + Math.sin(a + Math.PI / 2) * side,
              ],
            ],
            `${theme.road[0]}38`,
            1.8,
          );
    }
  }
  for (const [p, q] of bridges)
    planks(
      ctx,
      p,
      Math.atan2(q.y - p.y, q.x - p.x),
      town === "marsh" ? 34 : 50,
      32,
    );

  if (town === "shore") {
    // The Slipway runs out over the water and does not come back.
    const y = lanes[1].points[0].y;
    for (let x = coast(y) + 8; x < SIZE + margin + 40; x += 48)
      planks(ctx, { x, y }, 0, 48, 34);
  }

  // A worn gate stands where each road leaves the village's care.
  for (const { points } of lanes) {
    const p = points[1],
      q = points[3];
    const a = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2;
    for (const side of [-21, 21]) {
      const x = p.x + Math.cos(a) * side,
        y = p.y + Math.sin(a) * side;
      ellipse(ctx, x + 2, y + 6, 6, 2.5, "#10201a66");
      ctx.fillStyle = "#6b563f";
      ctx.fillRect(x - 2.6, y - 13, 5.2, 19);
      path(
        ctx,
        [
          [x - 4, y - 12],
          [x, y - 18],
          [x + 4, y - 12],
        ],
        "#8c6f4c",
      );
    }
  }

  // Woods crowd the edge of the light, sorted so nearer trees overlap.
  const trees = [];
  for (let i = 0; i < 150 + Math.round(margin * 0.62); i++) {
    const x = left - 14 + hash(i + 300) * (width + 28),
      y = -6 + hash(i + 400) * (SIZE + 26);
    const edge = Math.hypot((x - 360) / 1, y - 360);
    if (edge < 268 + hash(i + 600) * 60 || !clear(x, y, 44, 54)) continue;
    if (wet(x, y + 12, 10) && !(town === "marsh" && i % 4 === 0)) continue;
    trees.push([x, y, 18 + hash(i + 500) * 17, i]);
  }
  trees.sort((a, b) => a[1] - b[1]);
  for (const [x, y, s, i] of trees) {
    const tone = theme.trees[i % 3];
    if (town === "shore") {
      if (Math.hypot(x - LIGHTHOUSE.x, y - LIGHTHOUSE.y + 30) < 78) continue;
      if (i % 5 < 3) duneGrass(ctx, x, y, s * 0.9);
      else if (i % 5 === 3) boulder(ctx, x, y, s * 0.55, "#97927c");
      else pine(ctx, x, y, s * 0.95, tone);
    } else if (town === "frost") {
      if (i % 7 === 3) boulder(ctx, x, y, s * 0.6, "#8d9aa2");
      else if (i % 7 === 5) deadTree(ctx, x, y, s * 1.05);
      else snowPine(ctx, x, y, s * 1.06, tone);
    } else if (town === "hollow") {
      if (i % 4 === 0) column(ctx, x, y, s, i);
      else if (i % 4 === 1) boulder(ctx, x, y, s * 0.6, "#5f5764");
      else deadTree(ctx, x, y, s * 1.25);
    } else if (town === "ridge") {
      if (i % 5 < 2) boulder(ctx, x, y, s * 0.72);
      else if (i % 5 === 2) pine(ctx, x, y, s, tone);
      else deadTree(ctx, x, y, s * 1.1);
    } else if (town === "marsh") {
      if (i % 4 === 0) reeds(ctx, x, y, s);
      else if (i % 4 === 1) willow(ctx, x, y, s * 1.15, tone);
      else pine(ctx, x, y, s, tone);
    } else {
      const orchard = town === "meadow" && x < 250 && y > 380;
      if (orchard) broadleaf(ctx, x, y, s * 0.9, tone, "#d8674f");
      else if (i % 3 === 0) broadleaf(ctx, x, y, s, tone);
      else pine(ctx, x, y, s, tone);
    }
  }

  for (const slot of slots) {
    const p = pt(slot);
    ellipse(ctx, p.x, p.y + 4, 27, 24, "#10241d66");
    circle(ctx, p.x, p.y, 24, theme.plot[0]);
    circle(ctx, p.x, p.y - 1, 21, theme.plot[1]);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * TAU + slot.index;
      ellipse(
        ctx,
        p.x + Math.cos(a) * 22.5,
        p.y + Math.sin(a) * 22.5,
        3.6,
        2.8,
        i % 2 ? "#c6c19c" : "#aaa886",
        a,
      );
    }
  }
  square(ctx, theme);
  landmark(ctx, town);
}

function distanceToSegment(x, y, a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const t = Math.max(
    0,
    Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)),
  );
  return Math.hypot(x - a.x - dx * t, y - a.y - dy * t);
}

// The village green: rings of cobble around the Hearth's stone kerb.
function square(ctx, theme) {
  circle(ctx, 360, 364, 60, "#10241d55");
  circle(ctx, 360, 360, 58, theme.road[1]);
  circle(ctx, 360, 360, 52, "#8f8a6c");
  for (const [radius, n] of [
    [47, 26],
    [38, 21],
    [29, 16],
  ])
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + radius;
      ellipse(
        ctx,
        360 + Math.cos(a) * radius,
        360 + Math.sin(a) * radius,
        4.6,
        3.5,
        ["#a8a283", "#b7b091", "#9a9577"][(i + n) % 3],
        a,
      );
    }
}

function landmark(ctx, town) {
  if (town === "marsh") {
    // A moored punt beside the crossing.
    ellipse(ctx, 566, 541, 27, 8, "#0c262950", -0.3);
    blob(
      ctx,
      [
        [540, 548],
        [552, 533],
        [588, 522],
        [592, 531],
        [566, 548],
      ],
      "#8d6a47",
      "#4b3828",
      2,
    );
    line(
      ctx,
      [
        [552, 541],
        [580, 530],
      ],
      "#d1b07d",
      2,
    );
  } else if (town === "shore") {
    lighthouse(ctx);
    // Somebody's boat, turned over for a winter that never ended.
    ellipse(ctx, 440, 440, 30, 8, "#10201a55");
    blob(
      ctx,
      [
        [410, 438],
        [418, 424],
        [440, 417],
        [462, 424],
        [471, 438],
        [440, 443],
      ],
      "#7d97a0",
      "#33434a",
      2,
    );
    line(
      ctx,
      [
        [413, 433],
        [440, 427],
        [468, 433],
      ],
      "#b8503f",
      3,
    );
    line(
      ctx,
      [
        [424, 422],
        [440, 418],
        [457, 422],
      ],
      "#dfe8e2",
      2,
    );
  } else if (town === "frost") {
    // A woodpile and a sledge, both under snow.
    ellipse(ctx, 437, 436, 25, 7, "#4a647b70");
    for (const [x, y] of [
      [424, 430],
      [436, 430],
      [448, 430],
      [430, 421],
      [442, 421],
      [436, 412],
    ]) {
      circle(ctx, x, y, 6.2, "#5f4430");
      circle(ctx, x, y, 4.2, "#c79b67");
      circle(ctx, x, y, 1.6, "#8a6340");
    }
    line(
      ctx,
      [
        [424, 416],
        [436, 405],
        [449, 416],
      ],
      "#f4f8f6",
      5,
    );
  } else if (town === "hollow") {
    // The broken crown of the first beacon.
    ellipse(ctx, 440, 432, 27, 9, "#0a081077");
    for (const [x, h] of [
      [420, 30],
      [431, 44],
      [444, 38],
      [456, 22],
    ]) {
      ctx.fillStyle = "#6e6773";
      ctx.fillRect(x - 5, 430 - h, 10, h);
      ctx.fillStyle = "#978d92";
      ctx.fillRect(x - 5, 430 - h, 4, h);
    }
    ellipse(ctx, 438, 426, 13, 4, "#8d74c4");
    ellipse(ctx, 438, 425, 7, 2.2, "#d9c9ff");
  } else if (town === "ridge") {
    for (const [x, y, s] of [
      [285, 311, 15],
      [271, 423, 13],
    ])
      boulder(ctx, x, y, s, "#968c75");
    // The ridge shrine: two old standing stones and a lintel.
    ellipse(ctx, 437, 432, 22, 7, "#10151255");
    ctx.fillStyle = "#a39a82";
    ctx.fillRect(421, 404, 9, 28);
    ctx.fillRect(443, 404, 9, 28);
    ctx.fillStyle = "#b9ae93";
    ctx.fillRect(415, 397, 43, 9);
  }
}
