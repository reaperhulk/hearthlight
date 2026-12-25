import { blob, circle, line, path } from "./shapes.js";

const INK = "#191a28";
// What the Warden wears when the player has picked something from the peg.
// Rank still shows in the belt. Each is [cloak, highlight, hood].
const CLOTH = {
  poppy: { cloth: ["#b23a3a", "#e4726a", "#c84b46"] },
  fir: {
    cloth: ["#2c5a43", "#5c9672", "#3a7053"],
    detail(ctx) {
      for (const [x, y] of [
        [-12, 11],
        [-7, 13],
        [-1, 14],
        [5, 13],
        [10, 11],
      ])
        circle(ctx, x, y, 2.8, "#f3f7f4");
      for (const [x, y] of [
        [-6, -6],
        [0, -4.5],
        [6, -6],
      ])
        circle(ctx, x, y, 2.4, "#f3f7f4");
      circle(ctx, 1, -23, 2.6, "#f3f7f4");
    },
  },
  patch: {
    cloth: ["#93634a", "#c0926a", "#76567c"],
    detail(ctx) {
      for (const [x, y, w, fill] of [
        [-9, -3, 5, "#4f8f8a"],
        [-1, -5, 5, "#e2b765"],
        [-5, 5, 5, "#b9584a"],
        [3, 5, 5, "#6f86bd"],
        [-6, -17, 4, "#e2b765"],
      ]) {
        ctx.fillStyle = fill;
        ctx.fillRect(x, y, w, w);
        ctx.strokeStyle = "#fff3d680";
        ctx.lineWidth = 0.7;
        ctx.setLineDash([1, 1]);
        ctx.strokeRect(x + 0.5, y + 0.5, w - 1, w - 1);
        ctx.setLineDash([]);
      }
    },
  },
  night: {
    cloth: ["#262a57", "#3f4688", "#2f3469"],
    detail(ctx) {
      for (const [x, y, r] of [
        [-8, 6, 0.9],
        [-5, -2, 1.2],
        [-1, 8, 1.1],
        [3, -1, 0.8],
        [6, 6, 1.3],
        [-3, -14, 0.9],
        [2, -20, 1],
        [-6, -10, 0.7],
      ])
        circle(ctx, x, y, r, "#fff4c4");
    },
  },
  fox: {
    cloth: ["#c4652b", "#efa35a", "#d67834"],
    behind(ctx) {
      blob(
        ctx,
        [
          [-8, 10],
          [-19, 9],
          [-24, 0],
          [-21, -4],
          [-15, 2],
          [-7, 4],
        ],
        "#c4652b",
        INK,
        1.6,
      );
      blob(
        ctx,
        [
          [-24, 0],
          [-21, -4],
          [-18.6, -0.6],
          [-21.4, 3.4],
        ],
        "#fff1dc",
      );
    },
    detail(ctx) {
      for (const x of [-4, 5])
        path(
          ctx,
          [
            [x - 3.4, -19],
            [x - 0.6, -28],
            [x + 3.4, -20],
          ],
          "#d67834",
          INK,
          1.4,
        );
      line(
        ctx,
        [
          [-7, -5],
          [0, -3],
          [7, -5],
        ],
        "#fff1dc",
        3.6,
      );
    },
  },
};
let worn = "wool";
export const cloak = () => worn;
export const cloth = (id) => CLOTH[id];
export function wear(id) {
  worn = CLOTH[id] ? id : "wool";
}
