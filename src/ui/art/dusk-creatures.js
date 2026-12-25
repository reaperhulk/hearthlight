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
};
