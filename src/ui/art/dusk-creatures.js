import { TAU, blob, circle, ellipse, line, path, radial } from "./shapes.js";

const INK = "#191a28";
// The later towns' creatures. Same contract as creatures.js: frame is 0..1.
export const dusk = {
  moth(ctx, f) {
    const flap = Math.sin(f * TAU),
      lift = Math.cos(f * TAU) * 1.5 - 8;
    ctx.translate(-1, lift);
    ctx.scale(1.22, 1.22);
    // Far wing, body, near wing: the beat reads as a fold rather than a spin.
    for (const [side, tone, inner] of [
      [-1, "#7a6a9c", "#a08dc4"],
      [1, "#a996cf", "#d9cbef"],
    ]) {
      const open = 0.35 + 0.65 * Math.abs(flap + (side < 0 ? 0.25 : 0)) || 0.4;
      const reach = side < 0 ? 17 : 22;
      ctx.save();
      if (side < 0) ctx.transform(-0.5, 0, 0, 1, 0, -1);
      blob(
        ctx,
        [
          [-1, -1],
          [-8 - reach * 0.2, -reach * open - 6],
          [-reach * 0.75, -reach * open],
          [-reach * 0.95, -4 * open],
          [-9, 6],
        ],
        tone,
        INK,
        1.5,
      );
      blob(
        ctx,
        [
          [-2, 2],
          [-13, 3 + 5 * open],
          [-12, 11 + 6 * open],
          [-5, 12],
        ],
        tone,
        INK,
        1.3,
      );
      circle(ctx, -reach * 0.58, -reach * open * 0.62, 3.6, inner);
      circle(ctx, -reach * 0.58, -reach * open * 0.62, 1.7, "#2b2138");
      ctx.restore();
    }
    blob(
      ctx,
      [
        [-7, 10],
        [-5, 0],
        [2, -5],
        [8, -3],
        [7, 4],
        [0, 9],
      ],
      "#e6dcc6",
      INK,
      1.6,
    );
    for (const x of [-4, -1, 2])
      line(
        ctx,
        [
          [x - 1, 8 - x * 0.5],
          [x + 1, 0 - x * 0.6],
        ],
        "#9a8b74",
        1.3,
      );
    circle(ctx, 6.5, -1.5, 2.3, "#ffb45c");
    circle(ctx, 7.1, -2.1, 0.9, "#fff7da");
    for (const d of [0, 4])
      line(
        ctx,
        [
          [6 + d * 0.4, -5],
          [10 + d, -12],
          [14 + d, -12 + d],
        ],
        "#e6dcc6",
        1.4,
      );
  },
  brood(ctx, f) {
    const s = Math.sin(f * TAU) * 1.6;
    for (const x of [-11, -3, 6, 13])
      line(
        ctx,
        [
          [x, 10],
          [x + (x > 0 ? 3 : -3) + s, 20],
        ],
        "#4a3c33",
        3,
      );
    blob(
      ctx,
      [
        [-20, 10],
        [-22, -6],
        [-13, -21],
        [2, -25 - s * 0.6],
        [15, -18],
        [20, -3],
        [16, 12],
        [0, 16],
      ],
      "#b9a37a",
      INK,
      2,
    );
    blob(
      ctx,
      [
        [-16, 6],
        [-17, -7],
        [-9, -18],
        [1, -20],
        [-6, -6],
        [-8, 8],
      ],
      "#ddc99b",
    );
    // Split seams, with the pieces already looking out.
    for (const seam of [
      [
        [-9, -22],
        [-5, -10],
        [-10, 2],
        [-6, 14],
      ],
      [
        [6, -24],
        [4, -12],
        [9, -2],
        [6, 14],
      ],
    ])
      line(ctx, seam, "#3a2c26", 2.4);
    for (const [x, y] of [
      [-13, -3],
      [-1, -7],
      [13, -4],
    ]) {
      ellipse(ctx, x, y, 4.4, 5, "#2b1f1c");
      circle(ctx, x - 1.3 + s * 0.3, y, 1.2, "#ffd98a");
      circle(ctx, x + 1.7 + s * 0.3, y, 1.2, "#ffd98a");
    }
  },
  husk(ctx, f) {
    const s = Math.sin(f * TAU) * 2.4;
    for (const [x, d] of [
      [-4, s],
      [4, -s],
    ])
      line(
        ctx,
        [
          [x, 6],
          [x + d, 13],
        ],
        "#4a3c33",
        2.4,
      );
    blob(
      ctx,
      [
        [-9, 6],
        [-9, -4],
        [-2, -11],
        [7, -8],
        [9, 2],
        [3, 9],
      ],
      "#d0bb8d",
      INK,
      1.6,
    );
    line(
      ctx,
      [
        [-6, -6],
        [-2, -1],
        [-5, 5],
      ],
      "#7c684a",
      1.5,
    );
    ellipse(ctx, 4, -2, 4, 4.2, "#2b1f1c");
    circle(ctx, 3, -2, 1.2, "#ffd98a");
    circle(ctx, 6, -2, 1.2, "#ffd98a");
  },
  herald(ctx, f) {
    const s = Math.sin(f * TAU) * 2.5,
      beat = Math.max(0, Math.sin(f * TAU * 2));
    for (const [x, d] of [
      [-5, s],
      [4, -s],
    ])
      path(
        ctx,
        [
          [x - 3, 9],
          [x + 3, 9],
          [x + 3 + d, 23],
          [x - 3 + d, 23],
        ],
        "#3d2f36",
        INK,
        1.4,
      );
    // Banner pole behind the shoulder.
    line(
      ctx,
      [
        [-10, 12],
        [-15, -40],
      ],
      "#6a4d36",
      2.8,
    );
    path(
      ctx,
      [
        [-15, -40],
        [-31 - s, -36],
        [-26, -29],
        [-32 - s, -20],
        [-14, -24],
      ],
      "#b2503f",
      INK,
      1.4,
    );
    blob(
      ctx,
      [
        [-13, 14],
        [-12, -5],
        [-5, -14],
        [6, -13],
        [11, -3],
        [12, 14],
        [0, 11],
      ],
      "#8c4a43",
      INK,
      1.8,
    );
    blob(
      ctx,
      [
        [-10, 11],
        [-9, -4],
        [-4, -11],
        [0, -11],
        [-4, 9],
      ],
      "#b96b5b",
    );
    blob(
      ctx,
      [
        [-6, -12],
        [-7, -23],
        [1, -28],
        [9, -23],
        [8, -12],
      ],
      "#cfc2a4",
      INK,
      1.7,
    );
    circle(ctx, 1, -19, 1.8, "#381a22");
    circle(ctx, 6, -19, 1.7, "#381a22");
    line(
      ctx,
      [
        [-7, -24],
        [-12, -32],
      ],
      "#eadcc0",
      2.6,
    );
    line(
      ctx,
      [
        [8, -24],
        [13, -31],
      ],
      "#eadcc0",
      2.6,
    );
    // The drum.
    ellipse(ctx, 13, 7, 10, 11, "#5b3527");
    ellipse(ctx, 15, 7, 8, 10, INK);
    ellipse(ctx, 15.5, 7, 6.6, 8.6, "#e8d3a4");
    line(
      ctx,
      [
        [3, -4],
        [12 + beat * 3, -9 + beat * 11],
      ],
      "#d9c08c",
      2.6,
    );
    circle(ctx, 12 + beat * 3, -9 + beat * 11, 2.6, "#fff0cf");
  },
  snuffer(ctx, f) {
    const s = Math.sin(f * TAU) * 1.8,
      dip = Math.max(0, Math.sin(f * TAU)) * 4;
    // A long coat that does not quite touch the ground.
    blob(
      ctx,
      [
        [-12 - s, 24],
        [-10, 4],
        [-9, -18],
        [0, -26],
        [9, -18],
        [10, 4],
        [13 - s, 24],
        [6, 20 + s],
        [0, 25],
        [-6, 20 - s],
      ],
      "#3a3f5a",
      INK,
      1.8,
    );
    blob(
      ctx,
      [
        [-9 - s, 20],
        [-7, 2],
        [-6, -16],
        [-1, -21],
        [-3, 18],
      ],
      "#5a6085",
    );
    // A tall, folded hat over a face with nothing much in it.
    ellipse(ctx, 1, -27, 9, 8, "#c4c3cf");
    ellipse(ctx, 3, -26, 6, 5.5, "#e2e0e6");
    circle(ctx, 1, -27, 1.7, "#23253a");
    circle(ctx, 7, -27, 1.6, "#23253a");
    path(
      ctx,
      [
        [-10, -30],
        [-5, -48],
        [-13 - s, -55],
        [4, -52],
        [12, -31],
      ],
      "#2a2e44",
      INK,
      1.6,
    );
    // The snuffer: a long pole with a bell-mouthed cone.
    line(
      ctx,
      [
        [8, 8],
        [27, -30 + dip],
      ],
      "#6a4d36",
      2.6,
    );
    path(
      ctx,
      [
        [25, -34 + dip],
        [30, -32 + dip],
        [35, -18 + dip],
        [22, -20 + dip],
      ],
      "#c9a45c",
      INK,
      1.4,
    );
    circle(ctx, 9, 5, 3, "#c4c3cf");
  },
  queen(ctx, f) {
    const s = Math.sin(f * TAU) * 2,
      c = Math.cos(f * TAU) * 1.6;
    // She stands in water that came with her.
    ellipse(ctx, 0, 26, 33, 8, "#1c4a50");
    ellipse(ctx, 0, 25, 27 + c, 5.6, "#3f8d8b");
    blob(
      ctx,
      [
        [-23 - s, 26],
        [-17, 6],
        [-13, -17],
        [0, -25],
        [13, -17],
        [16, 6],
        [24 - s, 26],
        [11, 22 + c],
        [0, 27],
        [-12, 22 - c],
      ],
      "#2f6f6c",
      INK,
      2.1,
    );
    blob(
      ctx,
      [
        [-15 - s, 22],
        [-11, 0],
        [-6, -17],
        [1, -20],
        [-2, 4],
        [-5, 21],
      ],
      "#59a598",
    );
    for (const x of [-9, 2, 11])
      line(
        ctx,
        [
          [x * 0.5, -2],
          [x * 0.9 + s * 0.4, 9],
          [x * 1.3, 20],
        ],
        "#1d4f5080",
        1.8,
      );
    // One hand trails, the other carries a drowned lantern.
    line(
      ctx,
      [
        [-11, -12],
        [-23, -2 + s],
        [-27, 9 + s],
      ],
      "#9fc7b4",
      4.6,
    );
    line(
      ctx,
      [
        [11, -12],
        [23, -8 - s * 0.6],
        [29, -14 - s * 0.6],
      ],
      "#9fc7b4",
      4.6,
    );
    line(
      ctx,
      [
        [29, -14 - s * 0.6],
        [29, -5 - s * 0.6],
      ],
      INK,
      1.6,
    );
    path(
      ctx,
      [
        [24.5, -5 - s * 0.6],
        [33.5, -5 - s * 0.6],
        [32, 6 - s * 0.6],
        [26, 6 - s * 0.6],
      ],
      "#7cf0d8",
      INK,
      1.5,
    );
    // Long wet hair on both sides of a tired face.
    blob(
      ctx,
      [
        [-14, -8],
        [-16, -28],
        [-9, -44],
        [8, -45],
        [16, -29],
        [15, -6],
        [9, 2 + s],
        [8, -20],
        [-7, -20],
        [-9, 4 - s],
      ],
      "#173c40",
      INK,
      1.8,
    );
    blob(
      ctx,
      [
        [-7, -21],
        [-8, -33],
        [0, -39],
        [8, -33],
        [7, -21],
        [0, -16],
      ],
      "#c4dcc9",
      INK,
      1.5,
    );
    for (const d of [-1, 1]) {
      ellipse(ctx, d * 3.4, -28, 1.7, 2.3, "#123133");
      circle(ctx, d * 3.4, -28.4, 0.8, "#9ffbe4");
      line(
        ctx,
        [
          [d * 3.4, -25],
          [d * 3.6, -21],
        ],
        "#6fb7a8",
        1.2,
      );
    }
    // A crown of reeds and bulrushes.
    line(
      ctx,
      [
        [-10, -39],
        [0, -42],
        [10, -39],
      ],
      "#b59a5b",
      4,
    );
    for (const [x, h] of [
      [-9, 11],
      [-4.5, 16],
      [0, 20],
      [4.5, 16],
      [9, 11],
    ]) {
      const tip = [x * 1.35 + s * 0.3, -41 - h];
      line(ctx, [[x, -40], tip], "#7f9a58", 1.8);
      line(
        ctx,
        [
          [tip[0], tip[1] + 6],
          [tip[0], tip[1]],
        ],
        "#7a4f33",
        3.6,
      );
    }
  },
  // `broken` once the crust has split.
  slag(ctx, f, broken) {
    const step = Math.sin(f * TAU) * 3,
      heave = Math.abs(Math.cos(f * TAU)) * 1.6;
    const rock = broken ? "#8f3d28" : "#4b4244",
      face = broken ? "#d9693a" : "#6d6162",
      seam = broken ? "#ffe29a" : "#ff9350";
    for (const d of [-1, 1])
      blob(
        ctx,
        [
          [d * 7, 8],
          [d * 20, 8],
          [d * 21 + step * d, 27],
          [d * 6 + step * d, 28],
        ],
        rock,
        INK,
        2,
      );
    // Arms like two boulders on a chain of stones.
    for (const d of [-1, 1]) {
      const swing = step * d;
      blob(
        ctx,
        [
          [d * 18, -26 - heave],
          [d * 32, -20],
          [d * 34, 0 + swing],
          [d * 25, 3 + swing],
          [d * 20, -10],
        ],
        rock,
        INK,
        2,
      );
      blob(
        ctx,
        [
          [d * 23, 0 + swing],
          [d * 36, -1 + swing],
          [d * 39, 11 + swing],
          [d * 30, 18 + swing],
          [d * 21, 11 + swing],
        ],
        face,
        INK,
        2,
      );
    }
    blob(
      ctx,
      [
        [-22, 12],
        [-29, -10 - heave],
        [-22, -33 - heave],
        [-6, -40 - heave],
        [9, -39 - heave],
        [24, -31 - heave],
        [28, -8 - heave],
        [21, 13],
        [0, 17],
      ],
      rock,
      INK,
      2.4,
    );
    blob(
      ctx,
      [
        [-18, 6],
        [-24, -10 - heave],
        [-18, -29 - heave],
        [-4, -35 - heave],
        [-8, -14],
        [-6, 6],
      ],
      face,
    );
    // Heat in the seams, and a furnace where a mouth would be.
    for (const seamline of [
      [
        [-20, -16],
        [-11, -9],
        [-13, 3],
        [-4, 10],
      ],
      [
        [21, -20],
        [13, -11],
        [16, 0],
        [8, 9],
      ],
      [
        [-11, -9],
        [0, -4],
        [13, -11],
      ],
    ])
      line(
        ctx,
        seamline.map(([x, y]) => [x, y - heave * 0.5]),
        seam,
        broken ? 3.6 : 1.9,
      );
    blob(
      ctx,
      [
        [-13, -30 - heave],
        [-9, -47 - heave],
        [2, -52 - heave],
        [12, -46 - heave],
        [15, -29 - heave],
        [1, -23 - heave],
      ],
      rock,
      INK,
      2,
    );
    path(
      ctx,
      [
        [-7, -33 - heave],
        [9, -33 - heave],
        [6, -26.5 - heave],
        [-4, -26.5 - heave],
      ],
      seam,
      INK,
      1.4,
    );
    for (const x of [-4, 6])
      path(
        ctx,
        [
          [x - 3.2, -41 - heave],
          [x + 3.2, -39.5 - heave],
          [x, -36.5 - heave],
        ],
        "#ffdf9a",
      );
    // A crown of cooled spikes.
    for (const [x, h, lean] of [
      [-9, 8, -4],
      [-3, 12, -1],
      [4, 13, 2],
      [10, 8, 5],
    ])
      path(
        ctx,
        [
          [x - 3.4, -46 - heave],
          [x + 3.4, -46 - heave],
          [x + lean, -48 - h - heave],
        ],
        face,
        INK,
        1.5,
      );
  },
  mother(ctx, f, rage) {
    const s = Math.sin(f * TAU) * 2.2;
    const eye = rage ? "#ff9a5e" : "#bfe6ff";
    // A long pale gown, drifting rather than walking.
    blob(
      ctx,
      [
        [-27 - s, 28],
        [-19, 4],
        [-12, -20],
        [0, -28],
        [12, -20],
        [18, 4],
        [28 - s, 28],
        [15, 22 + s],
        [4, 29],
        [-9, 22 - s],
      ],
      "#aeb8c9",
      INK,
      2.1,
    );
    blob(
      ctx,
      [
        [-20 - s, 23],
        [-14, 2],
        [-8, -17],
        [0, -23],
        [-3, 0],
        [-6, 20],
      ],
      "#e7ecf4",
    );
    for (const x of [-10, 1, 11])
      line(
        ctx,
        [
          [x * 0.4, -4],
          [x * 1.35, 21],
        ],
        "#7a859b80",
        1.7,
      );
    // Wide sleeves, dark inside, where the moths sleep.
    for (const d of [-1, 1]) {
      blob(
        ctx,
        [
          [d * 9, -17],
          [d * 24, -12 + s * d],
          [d * 33, 4 + s * d],
          [d * 25, 13 + s * d],
          [d * 15, 0],
        ],
        d < 0 ? "#cbd4e2" : "#b9c4d5",
        INK,
        1.8,
      );
      ellipse(ctx, d * 27.5, 8 + s * d, 5.5, 4, "#1b1a2c", -d * 0.6);
      circle(ctx, d * 27, 8 + s * d, 1.2, "#ffcf83");
    }
    // Hair and veil fall around a smooth mask.
    blob(
      ctx,
      [
        [-13, -14],
        [-15, -33],
        [-8, -47],
        [7, -48],
        [15, -34],
        [13, -14],
        [7, -22],
        [-7, -22],
      ],
      "#4b4a63",
      INK,
      1.9,
    );
    blob(
      ctx,
      [
        [-7, -23],
        [-8, -36],
        [0, -42],
        [8, -36],
        [7, -23],
        [0, -17],
      ],
      "#f4f0e6",
      INK,
      1.6,
    );
    line(
      ctx,
      [
        [-5.5, -30],
        [-1.5, -29],
      ],
      "#2b2738",
      1.9,
    );
    line(
      ctx,
      [
        [1.5, -29],
        [5.5, -30],
      ],
      "#2b2738",
      1.9,
    );
    line(
      ctx,
      [
        [-3.5, -28],
        [-4, -22],
      ],
      eye,
      1.3,
    );
    line(
      ctx,
      [
        [3.5, -28],
        [4, -22],
      ],
      eye,
      1.3,
    );
    // A crown of broken candles.
    for (const [x, h] of [
      [-10, 7],
      [-5, 11],
      [0, 13],
      [5, 10],
      [10, 7],
    ]) {
      line(
        ctx,
        [
          [x, -44],
          [x, -44 - h],
        ],
        "#e9dfc6",
        2.6,
      );
      ellipse(ctx, x, -47 - h, 1.5, 2.8, eye);
    }
    ctx.fillStyle = radial(ctx, 0, -52, 24, [
      [0, rage ? "#ff9a5e44" : "#bfe6ff40"],
      [1, "#bfe6ff00"],
    ]);
    ctx.fillRect(-24, -76, 48, 48);
  },
  // The Warden's own shape, grown long and grey, with a lamp gone cold.
  elder(ctx, f) {
    const s = Math.sin(f * TAU) * 1.8;
    blob(
      ctx,
      [
        [-24 - s, 28],
        [-20, 6],
        [-15, -16],
        [0, -26],
        [14, -16],
        [18, 6],
        [22 - s, 28],
        [13, 23 + s],
        [6, 29],
        [-4, 23 - s],
        [-14, 29],
      ],
      "#5c6b70",
      INK,
      2.2,
    );
    blob(
      ctx,
      [
        [-18 - s, 23],
        [-15, 4],
        [-10, -14],
        [-2, -21],
        [-6, 2],
        [-9, 22],
      ],
      "#8d9da0",
    );
    line(
      ctx,
      [
        [-14, 4],
        [15, 4],
      ],
      "#c9b98a",
      2.4,
    );
    for (const x of [-7, 4, 12])
      line(
        ctx,
        [
          [x, 9],
          [x * 1.25, 21 + s * 0.6],
        ],
        "#36444a80",
        1.7,
      );
    // A deep hood, and only a beard and two lights inside it.
    blob(
      ctx,
      [
        [-14, -16],
        [-15, -36],
        [-4, -52],
        [9, -49],
        [16, -34],
        [13, -16],
        [0, -10],
      ],
      "#6f8085",
      INK,
      2.1,
    );
    blob(
      ctx,
      [
        [-6, -20],
        [-6, -36],
        [4, -42],
        [12, -34],
        [11, -20],
        [3, -16],
      ],
      "#141a22",
    );
    blob(
      ctx,
      [
        [-5, -25],
        [3, -28],
        [11, -25],
        [9, -10],
        [4, -1 + s * 0.5],
        [-1, -10],
      ],
      "#dfe3da",
      INK,
      1.4,
    );
    circle(ctx, 0.5, -31, 1.9, "#bff3ff");
    circle(ctx, 7.5, -31, 1.9, "#bff3ff");
    // His staff still holds a lamp.
    line(
      ctx,
      [
        [24, 28],
        [24, -44],
        [33, -50],
      ],
      INK,
      6,
    );
    line(
      ctx,
      [
        [24, 28],
        [24, -44],
        [33, -50],
      ],
      "#80694c",
      3.6,
    );
    blob(
      ctx,
      [
        [13, -8],
        [22, -12],
        [27, -5],
        [22, 1],
        [13, 0],
      ],
      "#5c6b70",
      INK,
      1.8,
    );
    circle(ctx, 24, -6, 3.4, "#d9b88f");
    ctx.fillStyle = radial(ctx, 33, -38, 22, [
      [0, "#9fefff70"],
      [1, "#9fefff00"],
    ]);
    ctx.fillRect(11, -60, 33, 44);
    path(
      ctx,
      [
        [28, -46],
        [38, -46],
        [40, -31],
        [26, -31],
      ],
      "#bdf4ff",
      INK,
      1.8,
    );
    ellipse(ctx, 33, -38, 2.2, 4, "#ffffff");
  },
};
