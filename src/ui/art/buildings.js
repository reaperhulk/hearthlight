import { TOWNS, mapLanes, routePoint } from "../../engine/content.js";
import { maxHp } from "../../engine/campaign.js";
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
} from "./shapes.js";
import { neighborsOf } from "../../engine/neighbors.js";
import { dressSquare, festival } from "./festival.js";

const INK = "#3a3026";
const HOMES = [
  [323, 385, "#a75c44"],
  [402, 374, "#8a6650"],
  [365, 412, "#b06f48"],
  [312, 419, "#7f6a58"],
  [418, 410, "#a5563f"],
  [341, 442, "#94704e"],
];

function cottage(ctx, x, y, roof, scale = 0.62) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ellipse(ctx, 3, 22, 31, 8, "#10201a55");
  path(
    ctx,
    [
      [-20, -6],
      [6, -6],
      [6, 22],
      [-20, 22],
    ],
    "#e3cf9f",
    INK,
    2,
  );
  path(
    ctx,
    [
      [6, -6],
      [21, -9],
      [21, 18],
      [6, 22],
    ],
    "#b99f74",
    INK,
    2,
  );
  ctx.fillStyle = "#6b5138";
  ctx.fillRect(-20, 6, 26, 2.5);
  path(
    ctx,
    [
      [-26, -4],
      [-8, -27],
      [9, -27],
      [6, -3],
    ],
    roof,
    INK,
    2,
  );
  path(
    ctx,
    [
      [9, -27],
      [27, -9],
      [21, -6],
      [6, -3],
    ],
    "#00000030",
  );
  path(
    ctx,
    [
      [9, -27],
      [27, -9],
      [6, -3],
    ],
    null,
    INK,
    2,
  );
  for (let i = 0; i < 3; i++)
    line(
      ctx,
      [
        [-21 + i * 5, -10 - i * 6],
        [6, -10 - i * 6],
      ],
      "#fff2c81f",
      1.5,
    );
  if (festival() === "midwinter")
    path(
      ctx,
      [
        [-26, -4],
        [-8, -27],
        [9, -27],
        [27, -9],
        [21, -11],
        [8, -20],
        [2, -14],
        [-6, -17],
        [-13, -9],
        [-19, -10],
      ],
      "#eef3f1",
    );
  ctx.fillStyle = "#7d7162";
  ctx.fillRect(-4, -36, 7, 12);
  path(
    ctx,
    [
      [-8, 22],
      [-8, 9],
      [0, 9],
      [0, 22],
    ],
    "#5b4130",
    INK,
    1.5,
  );
  ctx.fillStyle = "#ffdc8c";
  ctx.fillRect(-17, 9, 6, 7);
  ctx.fillRect(11, 1, 6, 7);
  ctx.restore();
}

function windmillBody(ctx, x, y) {
  ellipse(ctx, x + 2, y + 27, 18, 5, "#10201a55");
  path(
    ctx,
    [
      [x - 11, y + 26],
      [x - 7, y - 4],
      [x + 7, y - 4],
      [x + 11, y + 26],
    ],
    "#d8c49a",
    INK,
    1.8,
  );
  path(
    ctx,
    [
      [x + 1, y + 26],
      [x + 1, y - 4],
      [x + 7, y - 4],
      [x + 11, y + 26],
    ],
    "#00000024",
  );
  path(
    ctx,
    [
      [x - 10, y - 3],
      [x, y - 17],
      [x + 10, y - 3],
    ],
    "#8f523d",
    INK,
    1.8,
  );
  ctx.fillStyle = "#5b4130";
  ctx.fillRect(x - 3, y + 15, 6, 11);
}
// Only the turning sails are drawn per frame.
export const MILL = { x: 453, y: 402 };
export function paintSails(ctx, angle) {
  ctx.save();
  ctx.translate(MILL.x, MILL.y - 5);
  ctx.rotate(angle);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = "#6b5138";
    ctx.fillRect(-1, 0, 2, 24);
    ctx.fillStyle = "#f0e2bbe0";
    ctx.fillRect(1, 5, 6, 18);
  }
  circle(ctx, 0, 0, 2.6, INK);
  ctx.restore();
}

function farm(ctx, branch) {
  path(
    ctx,
    [
      [-27, -11],
      [22, -11],
      [27, 18],
      [-24, 18],
    ],
    "#4f3d2d",
    "#94845a",
    1.5,
  );
  for (let row = 0; row < 3; row++)
    line(
      ctx,
      [
        [-23 + row, -2 + row * 9],
        [22 + row * 1.5, -2 + row * 9],
      ],
      "#70563d",
      4,
    );
  const gold = branch === "harvest";
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 6; col++) {
      const x = -19 + col * 7.6 + row,
        y = -3 + row * 9;
      if (gold) {
        line(
          ctx,
          [
            [x, y + 2],
            [x + 0.5, y - 9],
          ],
          "#c8993f",
          1.8,
        );
        ellipse(ctx, x + 1, y - 9.5, 2.3, 4.4, "#f0cc6a", 0.25);
      } else {
        blob(
          ctx,
          [
            [x, y + 1],
            [x - 5, y - 4],
            [x - 1, y - 3],
            [x, y - 7],
            [x + 1.5, y - 3],
            [x + 5, y - 4.5],
          ],
          col % 2 ? "#a4c46c" : "#84ad5d",
        );
        if ((row + col) % 3 === 0) circle(ctx, x, y - 1, 2.1, "#e4885b");
      }
    }
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = "#a98a5e";
    ctx.fillRect(-28 + i * 10.6, 13, 2.6, 9);
  }
  line(
    ctx,
    [
      [-28, 16],
      [27, 16],
    ],
    "#a98a5e",
    1.8,
  );
  if (branch === "supplies") {
    path(
      ctx,
      [
        [8, 4],
        [24, 4],
        [24, 19],
        [8, 19],
      ],
      "#c9a771",
      INK,
      1.6,
    );
    line(
      ctx,
      [
        [8, 4],
        [24, 19],
      ],
      "#8a6b45",
      1.6,
    );
    blob(
      ctx,
      [
        [-22, 18],
        [-24, 8],
        [-17, 5],
        [-10, 8],
        [-12, 19],
      ],
      "#dfcd9d",
      INK,
      1.4,
    );
    line(
      ctx,
      [
        [-20, 8],
        [-14, 8],
      ],
      "#a5643f",
      1.8,
    );
  }
}
function wall(ctx, branch) {
  if (branch === "stone") {
    path(
      ctx,
      [
        [-30, 19],
        [-30, -9],
        [31, -9],
        [31, 19],
      ],
      "#858b84",
      "#3d423e",
      2,
    );
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 5; i++) {
        const x = -29 + i * 12.4 - (row % 2 ? 5 : 0);
        ctx.fillStyle = ["#a7ada3", "#979d94", "#b5b9ac"][(i + row) % 3];
        ctx.fillRect(Math.max(-29, x), -8 + row * 9, Math.min(11, 30 - x), 7.6);
      }
    for (let i = 0; i < 4; i++)
      path(
        ctx,
        [
          [-30 + i * 16.5, -9],
          [-30 + i * 16.5, -18],
          [-19 + i * 16.5, -18],
          [-19 + i * 16.5, -9],
        ],
        "#b2b7ab",
        "#3d423e",
        1.8,
      );
    ctx.fillStyle = "#1a1f1b2c";
    ctx.fillRect(-30, 13, 61, 6);
    return;
  }
  for (let i = 0; i < 7; i++) {
    const x = -30 + i * 8.7,
      top = -15 - (i % 2) * 3;
    path(
      ctx,
      [
        [x, 19],
        [x, top],
        [x + 4.2, top - 7],
        [x + 8.2, top],
        [x + 8.2, 19],
      ],
      i % 2 ? "#b58d5d" : "#a47e52",
      INK,
      1.4,
    );
    line(
      ctx,
      [
        [x + 2, top + 3],
        [x + 2, 15],
      ],
      "#ffe9b833",
      1.2,
    );
  }
  ctx.fillStyle = "#6d5136";
  ctx.fillRect(-32, -5, 64, 5);
  ctx.fillRect(-32, 9, 64, 5);
  for (const x of [-24, -7, 11, 27]) {
    circle(ctx, x, -2.5, 1.2, "#d9c49a");
    circle(ctx, x, 11.5, 1.2, "#d9c49a");
  }
  if (branch === "thorns") {
    line(
      ctx,
      [
        [-32, 6],
        [-18, 0],
        [-4, 8],
        [10, 0],
        [24, 7],
        [32, 2],
      ],
      "#4d6a3b",
      4,
    );
    for (let i = 0; i < 9; i++) {
      const x = -29 + i * 7.2,
        y = 4 + Math.sin(i * 1.7) * 4;
      path(
        ctx,
        [
          [x - 2.5, y + 2],
          [x - 1 + (i % 2 ? 4 : -4), y - 10],
          [x + 2.5, y + 2],
        ],
        "#e4e6bd",
        "#5d6f42",
        0.9,
      );
    }
    circle(ctx, -12, 3, 2.4, "#c4605a");
    circle(ctx, 17, 4, 2.4, "#c4605a");
  }
}
function tower(ctx, branch) {
  path(
    ctx,
    [
      [-16, 20],
      [-12, -20],
      [1, -20],
      [3, 20],
    ],
    "#d8c79b",
  );
  path(
    ctx,
    [
      [1, -20],
      [12, -20],
      [17, 20],
      [3, 20],
    ],
    "#a8966f",
  );
  path(
    ctx,
    [
      [-16, 20],
      [-12, -20],
      [12, -20],
      [17, 20],
    ],
    null,
    INK,
    2,
  );
  line(
    ctx,
    [
      [-14, 6],
      [15, 6],
    ],
    "#7c6a4c",
    3,
  );
  line(
    ctx,
    [
      [-13, -7],
      [13, -7],
    ],
    "#7c6a4c",
    2.4,
  );
  path(
    ctx,
    [
      [-4, 20],
      [-4, 11],
      [4, 11],
      [4, 20],
    ],
    "#5b4130",
    INK,
    1.3,
  );
  path(
    ctx,
    [
      [-19, -17],
      [-19, -25],
      [19, -25],
      [19, -17],
    ],
    "#8f6e49",
    INK,
    1.8,
  );
  ctx.fillStyle = "#23322e";
  ctx.fillRect(-14, -34, 28, 9);
  for (const x of [-15, -1, 13]) {
    ctx.fillStyle = "#7c5f40";
    ctx.fillRect(x, -35, 2.6, 11);
  }
  circle(ctx, 6, -29, 2.6, "#ffdf94");
  const roof =
    branch === "volley"
      ? "#4f8478"
      : branch === "pierce"
        ? "#d0a14c"
        : "#b2583e";
  path(
    ctx,
    [
      [-24, -33],
      [0, -52],
      [24, -33],
    ],
    roof,
    INK,
    2,
  );
  path(
    ctx,
    [
      [0, -52],
      [24, -33],
      [4, -33],
    ],
    "#0000002b",
  );
  if (branch === "pierce") {
    line(
      ctx,
      [
        [0, -51],
        [0, -66],
      ],
      "#ffe9a8",
      2.6,
    );
    path(
      ctx,
      [
        [-4, -62],
        [0, -72],
        [4, -62],
        [0, -57],
      ],
      "#fff3c4",
      "#c08c3a",
      1.2,
    );
  } else if (branch === "volley") {
    for (const s of [-1, 1]) {
      line(
        ctx,
        [
          [s * 14, -22],
          [s * 25, -28],
        ],
        "#e9d9aa",
        2.2,
      );
      path(
        ctx,
        [
          [s * 23, -31],
          [s * 30, -30.5],
          [s * 25, -25],
        ],
        "#e9d9aa",
      );
    }
    line(
      ctx,
      [
        [0, -52],
        [0, -61],
      ],
      "#6b5138",
      1.8,
    );
    path(
      ctx,
      [
        [0, -61],
        [12, -58],
        [0, -54],
      ],
      "#e6c06f",
    );
  } else {
    line(
      ctx,
      [
        [0, -52],
        [0, -61],
      ],
      "#6b5138",
      1.8,
    );
    path(
      ctx,
      [
        [0, -61],
        [11, -58],
        [0, -54],
      ],
      "#d97d5a",
    );
  }
}
function lantern(ctx, branch) {
  const cool = branch === "courage",
    far = branch === "reach";
  blob(
    ctx,
    [
      [-10, 21],
      [-9, 13],
      [0, 11],
      [10, 14],
      [10, 22],
    ],
    "#8b907d",
    INK,
    1.4,
  );
  const top = far ? -44 : -32;
  line(
    ctx,
    [
      [0, 16],
      [0, top],
    ],
    INK,
    6,
  );
  line(
    ctx,
    [
      [0, 16],
      [0, top],
    ],
    "#8a6742",
    3.6,
  );
  const sides = far ? [-1, 1] : [1];
  for (const s of sides) {
    line(
      ctx,
      [
        [0, top + 1],
        [s * 14, top + 1],
      ],
      "#8a6742",
      3,
    );
    const x = s * 14,
      y = top + 14;
    line(
      ctx,
      [
        [x, top + 1],
        [x, y - 8],
      ],
      INK,
      1.4,
    );
    circle(ctx, x, y, 14, cool ? "#9ff2dd30" : "#ffdf9430");
    path(
      ctx,
      [
        [x - 6, y - 6],
        [x + 6, y - 6],
        [x + 7.5, y + 5],
        [x - 7.5, y + 5],
      ],
      cool ? "#a9f0de" : "#ffdb85",
      INK,
      1.8,
    );
    path(
      ctx,
      [
        [x - 8, y - 6],
        [x, y - 13],
        [x + 8, y - 6],
      ],
      "#5d4a36",
      INK,
      1.2,
    );
    ellipse(ctx, x, y, 2.6, 4, "#fffbe0");
  }
  if (cool)
    path(
      ctx,
      [
        [-1, 2],
        [-9, -2],
        [-9, 9],
        [-1, 13],
      ],
      "#3f8c80",
      INK,
      1.2,
    );
}

// A small open belfry. The great bronze is heavier; the refuge has a warm porch.
function bell(ctx, branch) {
  const big = branch === "toll",
    refuge = branch === "refuge";
  for (const x of [-17, 13]) {
    ctx.fillStyle = INK;
    ctx.fillRect(x - 1.4, -30, 7, 51);
    ctx.fillStyle = "#87643f";
    ctx.fillRect(x, -29, 4.2, 49);
    ctx.fillStyle = "#b18a5a";
    ctx.fillRect(x, -29, 1.5, 49);
  }
  blob(
    ctx,
    [
      [-23, 22],
      [-21, 11],
      [0, 8],
      [21, 11],
      [23, 22],
    ],
    refuge ? "#b9a684" : "#8f9385",
    INK,
    1.6,
  );
  for (const [x, y] of [
    [-13, 16],
    [-3, 13],
    [7, 17],
    [15, 14],
  ])
    ellipse(ctx, x, y, 3.6, 2.2, "#ffffff2b");
  if (refuge) {
    path(
      ctx,
      [
        [-6, 22],
        [-6, 13],
        [0, 8],
        [6, 13],
        [6, 22],
      ],
      "#ffd487",
      INK,
      1.5,
    );
  }
  path(
    ctx,
    [
      [-26, -27],
      [0, -48],
      [26, -27],
      [21, -22],
      [-21, -22],
    ],
    big ? "#5d6f79" : "#a55b45",
    INK,
    1.9,
  );
  path(
    ctx,
    [
      [-21, -27],
      [0, -43],
      [3, -40],
      [-14, -26],
    ],
    big ? "#8399a3" : "#d08463",
  );
  line(
    ctx,
    [
      [0, -47],
      [0, -55],
    ],
    "#e2b765",
    2.2,
  );
  const s = big ? 1.22 : 1;
  const y = -8;
  line(
    ctx,
    [
      [0, -23],
      [0, y - 9 * s],
    ],
    INK,
    2.6,
  );
  path(
    ctx,
    [
      [-4 * s, y - 9 * s],
      [4 * s, y - 9 * s],
      [7 * s, y],
      [10 * s, y + 7 * s],
      [-10 * s, y + 7 * s],
      [-7 * s, y],
    ],
    big ? "#c98f4a" : "#e2b765",
    INK,
    1.7,
  );
  path(
    ctx,
    [
      [-3 * s, y - 7 * s],
      [0, y - 7 * s],
      [-3 * s, y + 5 * s],
      [-7 * s, y + 5 * s],
    ],
    "#fff0b8a0",
  );
  circle(ctx, 0, y + 9 * s, 2.6 * s, "#6b4b2a");
}

// A low log hall with its arms by the door. Spears stand in a rack; carpenters
// keep a sawhorse.
function lodge(ctx, branch) {
  blob(
    ctx,
    [
      [-29, 21],
      [-29, 1],
      [29, 1],
      [29, 21],
    ],
    "#7c5a3c",
    INK,
    1.9,
  );
  for (const y of [6, 11, 16])
    line(
      ctx,
      [
        [-28, y],
        [28, y],
      ],
      "#54391f80",
      1.4,
    );
  for (const x of [-29, 29])
    for (const y of [4, 9, 14, 19]) circle(ctx, x, y, 2.6, "#c49a68", INK);
  path(
    ctx,
    [
      [-36, 3],
      [-21, -23],
      [21, -23],
      [36, 3],
    ],
    "#8c4a3b",
    INK,
    2,
  );
  path(
    ctx,
    [
      [-31, 1],
      [-19, -20],
      [2, -20],
      [-6, 1],
    ],
    "#b76a50",
  );
  for (const y of [-14, -6])
    line(
      ctx,
      [
        [-22 + (y + 14) * -0.6, y],
        [22 + (y + 14) * 0.6, y],
      ],
      "#5d2c2470",
      1.3,
    );
  // A lit doorway, and a shield above it.
  path(
    ctx,
    [
      [-7, 21],
      [-7, 8],
      [0, 3],
      [7, 8],
      [7, 21],
    ],
    "#ffd487",
    INK,
    1.6,
  );
  circle(ctx, 0, -8, 8, INK);
  circle(ctx, 0, -8, 6.6, "#4f8f8a");
  line(
    ctx,
    [
      [0, -14],
      [0, -2],
    ],
    "#f2dba0",
    2,
  );
  line(
    ctx,
    [
      [-6, -8],
      [6, -8],
    ],
    "#f2dba0",
    2,
  );
  line(
    ctx,
    [
      [22, -20],
      [22, -45],
    ],
    INK,
    3,
  );
  path(
    ctx,
    [
      [22, -45],
      [38, -40],
      [22, -34],
    ],
    "#e2b765",
    INK,
    1.4,
  );
  if (branch === "spears")
    for (const x of [-24, -19, -14]) {
      line(
        ctx,
        [
          [x, 22],
          [x + 4, -8],
        ],
        INK,
        3.6,
      );
      line(
        ctx,
        [
          [x, 22],
          [x + 4, -8],
        ],
        "#b18a5a",
        2,
      );
      path(
        ctx,
        [
          [x + 1.4, -7],
          [x + 7, -7],
          [x + 5, -17],
        ],
        "#dbe6e4",
        INK,
        1.2,
      );
    }
  if (branch === "carpenters") {
    for (const d of [-1, 1])
      line(
        ctx,
        [
          [-18 + d * 7, 24],
          [-18 + d * 4, 13],
        ],
        "#6b4a2c",
        2.6,
      );
    blob(
      ctx,
      [
        [-31, 14],
        [-31, 9],
        [-6, 9],
        [-6, 14],
      ],
      "#d9b381",
      INK,
      1.5,
    );
  }
}

// Coiled straw on a plank stand, with lavender at its feet. The old queen's is
// taller and wears a cap; heavy combs run over, and somebody left a jar.
function skep(ctx, branch) {
  const queen = branch === "queen",
    honey = branch === "honey";
  for (const x of [-15, 15])
    line(
      ctx,
      [
        [x, 10],
        [x * 1.15, 22],
      ],
      INK,
      5,
    );
  for (const x of [-15, 15])
    line(
      ctx,
      [
        [x, 10],
        [x * 1.15, 21],
      ],
      "#7c5a3c",
      3,
    );
  blob(
    ctx,
    [
      [-24, 12],
      [-24, 6],
      [24, 6],
      [24, 12],
    ],
    "#a97c50",
    INK,
    1.8,
  );
  // Rings from the ground up, each a little narrower than the last.
  const rings = queen ? 6 : 5;
  for (let i = 0; i < rings; i++) {
    const w = 20 * Math.sqrt(1 - (i / (rings + 0.35)) ** 2);
    const y = 2 - i * 7.4;
    ellipse(ctx, 0, y, w + 1.6, 6.2, INK);
    ellipse(ctx, 0, y, w, 4.8, i % 2 ? "#d9a850" : "#e6bb66");
    ellipse(ctx, -w * 0.3, y - 1.4, w * 0.5, 1.7, "#f7dc9680");
  }
  const top = 2 - (rings - 1) * 7.4;
  if (queen) {
    path(
      ctx,
      [
        [-8, top - 3],
        [-9, top - 13],
        [-4, top - 8],
        [0, top - 15],
        [4, top - 8],
        [9, top - 13],
        [8, top - 3],
      ],
      "#ffd86f",
      INK,
      1.6,
    );
    circle(ctx, 0, top - 6, 1.8, "#c8574a");
  } else circle(ctx, 0, top - 5, 3, "#c18f3e");
  ellipse(ctx, 0, 1, 6.4, 5.6, INK);
  ellipse(ctx, 0, 1.6, 4.6, 4, "#3a2413");
  if (honey) {
    for (const [x, y, l] of [
      [-14, -7, 11],
      [-8, -15, 9],
      [11, -10, 15],
    ]) {
      line(
        ctx,
        [
          [x, y],
          [x, y + l],
        ],
        "#f59f2b",
        4.4,
      );
      circle(ctx, x, y + l, 3, "#f59f2b");
      circle(ctx, x - 0.8, y + l - 0.6, 0.9, "#fff0c0");
    }
    blob(
      ctx,
      [
        [17, 20],
        [17, 9],
        [29, 9],
        [29, 20],
      ],
      "#f2a83b",
      INK,
      1.6,
    );
    blob(
      ctx,
      [
        [16, 9],
        [16, 5.5],
        [30, 5.5],
        [30, 9],
      ],
      "#b9584a",
      INK,
      1.4,
    );
  }
  for (const [x, h] of [
    [-29, 13],
    [-25, 17],
    [-21, 11],
    ...(honey
      ? []
      : [
          [25, 14],
          [29, 10],
        ]),
  ]) {
    line(
      ctx,
      [
        [x, 23],
        [x + 1, 23 - h],
      ],
      "#5d8a56",
      1.6,
    );
    ellipse(ctx, x + 1, 21 - h, 2.1, 4.4, "#a98bd6");
  }
}

// Finished buildings are stamped from cached sprites when the town repaints.
const stamps = new Map();
function stampBuilding(ctx, type, x, y, branch) {
  const key = type + branch;
  let image = stamps.get(key);
  if (!image) {
    image = document.createElement("canvas");
    image.width = 180;
    image.height = 240;
    drawBuilding(image.getContext("2d"), type, 90, 170, 2.16, branch);
    stamps.set(key, image);
  }
  ctx.drawImage(image, x - 45, y - 85, 90, 120);
}
export function drawBuilding(ctx, type, x, y, scale = 1, branch = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ellipse(ctx, 4, 18, type === "lantern" ? 15 : 30, 8, "#0f1f1a66");
  ({ farm, wall, tower, lantern, bell, lodge, skep })[type](ctx, branch);
  ctx.restore();
}

function star(x, y, size) {
  return Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2,
      d = i % 2 ? size * 0.45 : size;
    return [x + Math.cos(a) * d, y + Math.sin(a) * d];
  });
}
// One candle for each night to hold; they light as dawns are earned.
export function candles(r) {
  const total = Math.max(TOWNS[r.town].nights, 1),
    lit = r.endless
      ? r.completed % total || (r.completed ? total : 0)
      : r.completed;
  return Array.from({ length: total }, (_, i) => {
    const a = -Math.PI / 2 + ((i + 0.5) * TAU) / total;
    return {
      x: 360 + Math.cos(a) * 45,
      y: 360 + Math.sin(a) * 45,
      lit: i < lit,
    };
  });
}
// A cord of small flags between two buildings that get on.
function garland(ctx, a, b) {
  const sag = 13,
    at = (f) => [
      a.x + (b.x - a.x) * f,
      a.y + (b.y - a.y) * f + 4 + 4 * sag * f * (1 - f),
    ];
  const cord = Array.from({ length: 13 }, (_, i) => at(i / 12));
  ctx.lineJoin = "round";
  for (const [width, color] of [
    [3, "#1c262080"],
    [1.4, "#f0d9a0"],
  ]) {
    ctx.beginPath();
    cord.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  const flags = Math.max(3, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 13));
  for (let i = 0; i < flags; i++) {
    const [x, y] = at((i + 0.5) / flags);
    path(
      ctx,
      [
        [x - 3.6, y],
        [x + 3.6, y],
        [x, y + 8],
      ],
      ["#e2836a", "#f2d58e", "#8fc4a8"][i % 3],
      INK,
      0.9,
    );
  }
}
export function paintBuildings(ctx, r, contrast = false) {
  if (r.town === "first" || r.town === "meadow")
    windmillBody(ctx, MILL.x, MILL.y);
  // The square fills with repaired roofs as the vigil progresses.
  HOMES.forEach(([x, y, roof], i) => {
    if (i < 2 + r.completed) return cottage(ctx, x, y, roof);
    ellipse(ctx, x + 1, y + 13, 16, 4, "#10201a40");
    path(
      ctx,
      [
        [x - 11, y + 13],
        [x - 11, y + 2],
        [x - 5, y + 5],
        [x - 4, y + 13],
      ],
      "#8a7f68",
      INK,
      1.2,
    );
    path(
      ctx,
      [
        [x + 4, y + 13],
        [x + 6, y - 3],
        [x + 11, y + 1],
        [x + 11, y + 13],
      ],
      "#8a7f68",
      INK,
      1.2,
    );
    line(
      ctx,
      [
        [x - 9, y + 12],
        [x + 3, y + 5],
      ],
      "#54422f",
      3,
    );
  });
  dressSquare(ctx, HOMES.slice(0, 2 + r.completed));
  if (r.completed >= 3 && !festival()) {
    ctx.strokeStyle = "#f0d295";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(310, 366);
    ctx.quadraticCurveTo(365, 412, 420, 357);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const f = (i + 0.5) / 8,
        x = 310 + 110 * f,
        y = (1 - f) ** 2 * 366 + 2 * f * (1 - f) * 412 + f * f * 357;
      path(
        ctx,
        [
          [x - 4, y],
          [x + 4, y],
          [x, y + 9],
        ],
        ["#d9775a", "#b6cfa0", "#f0d295", "#7fb0a6"][i % 4],
      );
    }
  }
  for (const ruin of r.ruins || []) {
    const slot = r.slots.find((s) => s.id === ruin.slot);
    if (!slot || slot.building) continue;
    const p = pt(slot);
    ellipse(ctx, p.x, p.y + 6, 25, 14, "#17140f70");
    for (let i = 0; i < 7; i++) {
      ctx.save();
      ctx.translate(p.x + (i - 3) * 6.5, p.y + 3 + hash(i) * 10);
      ctx.rotate(i * 0.8);
      ctx.fillStyle = ["#6f5a42", "#594632", "#85745c"][i % 3];
      ctx.fillRect(-8, -2.5, 16, 5);
      ctx.restore();
    }
    circle(ctx, p.x - 6, p.y + 6, 2, "#e08a4d");
    circle(ctx, p.x + 9, p.y + 9, 1.6, "#e08a4d");
  }
  for (const slot of r.slots)
    for (const { slot: other } of neighborsOf(r, slot))
      if (other.index > slot.index) garland(ctx, pt(slot), pt(other));
  // Farther roofs first: overlapping silhouettes keep their depth.
  for (const slot of [...r.slots].sort((a, b) => a.y - b.y)) {
    const b = slot.building;
    if (!b) continue;
    const p = pt(slot);
    if (b.type === "wall" && r.rules >= 4) {
      const road = pt(
        routePoint(
          mapLanes(r.town)[slot.lane],
          slot.progress,
          r.town,
          r.rules,
          r.layout,
        ),
      );
      if (Math.hypot(road.x - p.x, road.y - p.y) > 4) {
        const end = [
          road.x + (road.x - p.x) * 0.3,
          road.y + (road.y - p.y) * 0.3,
        ];
        line(
          ctx,
          [
            [p.x, p.y + 4],
            [end[0], end[1] + 4],
          ],
          INK,
          11,
        );
        line(
          ctx,
          [[p.x, p.y], end],
          b.branch === "stone" ? "#a9ada0" : "#b08657",
          8,
        );
      }
    }
    stampBuilding(ctx, b.type, p.x, p.y, b.branch);
    if (b.name) {
      // A named building flies the village's colours.
      line(
        ctx,
        [
          [p.x + 21, p.y + 26],
          [p.x + 21, p.y - 6],
        ],
        "#5f4527",
        2.4,
      );
      path(
        ctx,
        [
          [p.x + 22, p.y - 6],
          [p.x + 38, p.y - 1],
          [p.x + 22, p.y + 5],
        ],
        "#f0c868",
        INK,
        1.1,
      );
    }
    if (b.craft)
      for (let i = 0; i < b.craft; i++)
        path(
          ctx,
          star(p.x + (i - (b.craft - 1) / 2) * 9, p.y + 37, 5),
          "#ffe08a",
          INK,
          1,
        );
    const hp = b.hp / maxHp(b, r);
    if (contrast) {
      ctx.strokeStyle = "#fff4c9";
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x - 31, p.y - 30, 62, 55);
    }
    if (hp < 0.65) {
      line(
        ctx,
        [
          [p.x - 6, p.y - 16],
          [p.x + 1, p.y - 8],
          [p.x - 4, p.y],
          [p.x + 5, p.y + 13],
        ],
        "#1f1a16",
        2.6,
      );
      if (hp < 0.35)
        line(
          ctx,
          [
            [p.x + 14, p.y - 12],
            [p.x + 9, p.y - 3],
            [p.x + 16, p.y + 8],
          ],
          "#1f1a16",
          2.4,
        );
    }
    if (hp < 0.98) {
      ctx.fillStyle = "#101d19";
      ctx.fillRect(p.x - 21, p.y + 25, 42, 6);
      ctx.fillStyle = hp < 0.3 ? "#ee8a6c" : hp < 0.65 ? "#e6c06f" : "#a5cf97";
      ctx.fillRect(p.x - 20, p.y + 26, 40 * hp, 4);
    }
  }
  for (const { x, y, lit } of candles(r)) {
    circle(ctx, x, y, 4.8, "#c3bb99");
    if (!lit) circle(ctx, x, y, 2.4, "#3b3a30");
  }
}
