import { circle, ellipse, glow, hash, line, path } from "./shapes.js";

// Three times a year the village dresses up. Only paint: the calendar never
// reaches a wave, a price or a caller.
export const FESTIVALS = {
  midwinter: {
    from: 1220,
    to: 102,
    says: "MIDWINTER · THE LAMPS ARE STRUNG",
    lamps: ["#ff8f6b", "#ffd27a", "#8fe0b0", "#8fc7ff"],
  },
  midsummer: {
    from: 619,
    to: 625,
    says: "MIDSUMMER · FLOWERS ON EVERY DOOR",
    lamps: ["#ffe08a", "#f7a9c0", "#fff6e0", "#c9b2ff"],
  },
  hallows: {
    from: 1027,
    to: 1101,
    says: "ALL HALLOWS · FACES IN THE WINDOWS",
    lamps: ["#ff9d45", "#ffb866"],
  },
};
export function festivalOn(now) {
  const day = (now.getMonth() + 1) * 100 + now.getDate();
  return (
    Object.keys(FESTIVALS).find((id) => {
      const { from, to } = FESTIVALS[id];
      // Midwinter runs over the end of the year.
      return from <= to ? day >= from && day <= to : day >= from || day <= to;
    }) || null
  );
}
let kept = festivalOn(new Date());
export const festival = () => kept;
/** For pictures and tests; the game itself only reads the calendar. */
export function keepFestival(id) {
  kept = id;
}

/** Little lamps, or flowers, on a line that sags between two points. */
export function strung(ctx, [ax, ay], [bx, by], sag, count, size) {
  const { lamps } = FESTIVALS[kept];
  const at = (f) => [
    ax + (bx - ax) * f,
    ay + (by - ay) * f + Math.sin(f * Math.PI) * sag,
  ];
  line(
    ctx,
    Array.from({ length: 13 }, (_, i) => at(i / 12)),
    "#2a2118",
    size * 0.4,
  );
  for (let i = 0; i < count; i++) {
    const [x, y] = at((i + 0.5) / count),
      color = lamps[i % lamps.length];
    if (kept === "midsummer")
      for (let p = 0; p < 5; p++)
        circle(
          ctx,
          x + Math.cos(p * 1.257) * size * 0.8,
          y + Math.sin(p * 1.257) * size * 0.8,
          size * 0.65,
          color,
        );
    else glow(ctx, x, y + size, size * 4.5, color, 0.5);
    circle(ctx, x, y + (kept === "midsummer" ? 0 : size), size * 0.8, color);
  }
}

/** A turnip with a candle in it. */
export function carved(ctx, x, y, s) {
  glow(ctx, x, y - s * 0.6, s * 3, "#ff9d45", 0.55);
  ellipse(ctx, x, y, s * 1.1, s * 0.3, "#0006");
  ellipse(ctx, x, y - s * 0.7, s, s * 0.8, "#d9772f");
  ellipse(ctx, x, y - s * 0.7, s * 0.45, s * 0.8, "#e88d40");
  line(
    ctx,
    [
      [x, y - s * 1.4],
      [x + s * 0.2, y - s * 1.9],
    ],
    "#5d7040",
    s * 0.3,
  );
  for (const side of [-1, 1])
    path(
      ctx,
      [
        [x + side * s * 0.6, y - s * 0.75],
        [x + side * s * 0.15, y - s * 0.75],
        [x + side * s * 0.38, y - s * 1.15],
      ],
      "#fff0a8",
    );
  path(
    ctx,
    [
      [x - s * 0.6, y - s * 0.5],
      [x - s * 0.2, y - s * 0.38],
      [x, y - s * 0.5],
      [x + s * 0.2, y - s * 0.38],
      [x + s * 0.6, y - s * 0.5],
      [x, y - s * 0.12],
    ],
    "#fff0a8",
  );
}

/** What the title village puts out: roofs are [x, y] ridge ends. */
export function dressHero(ctx, houses) {
  if (!kept) return;
  const ridges = houses.map(([x, y, w, h]) => [x - w * 0.1, y - h * 1.95]);
  for (const [a, b] of [
    [0, 1],
    [1, 2],
    [3, 4],
    [4, 5],
  ])
    strung(ctx, ridges[a], ridges[b], 24, 8, 2.6);
  if (kept === "hallows")
    for (const [x, y, w] of houses) carved(ctx, x + w * 0.42, y + 6, 8);
  if (kept === "midsummer")
    for (let i = 0; i < 26; i++) {
      const x = 460 + hash(i + 11) * 700,
        y = 380 + hash(i + 31) * 110;
      glow(ctx, x, y, 7, "#eaffa0", 0.8);
      circle(ctx, x, y, 1.3, "#fbffd8");
    }
  if (kept === "midwinter") {
    const x = 1206,
      y = 470;
    for (const [top, bottom, half] of [
      [-64, 0, 40],
      [-94, -34, 30],
      [-122, -66, 20],
    ]) {
      path(
        ctx,
        [
          [x, y + top],
          [x - half, y + bottom],
          [x + half, y + bottom],
        ],
        "#1c4234",
      );
      line(
        ctx,
        [
          [x - half, y + bottom],
          [x - half * 0.4, y + bottom + 3],
          [x + half * 0.4, y + bottom + 3],
          [x + half, y + bottom],
        ],
        "#dfe9ea",
        3,
      );
    }
    strung(ctx, [x - 14, y - 84], [x + 20, y - 66], 5, 4, 2.6);
    strung(ctx, [x - 22, y - 52], [x + 28, y - 36], 7, 5, 2.6);
    strung(ctx, [x - 31, y - 20], [x + 35, y - 6], 7, 6, 2.6);
    glow(ctx, x, y - 124, 24, "#fff0b0", 0.9);
    circle(ctx, x, y - 124, 4, "#fffbe0");
  }
}

/** The square on the map: `homes` are the roofs standing so far. */
export function dressSquare(ctx, homes) {
  if (!kept) return;
  const ridge = ([x, y]) => [x, y - 17];
  const lines = homes.length > 2 ? homes.length : homes.length - 1;
  // Round the fire from roof to roof, in the order the eye finds them.
  const round = [...homes].sort(
    (a, b) =>
      Math.atan2(a[1] - 400, a[0] - 365) - Math.atan2(b[1] - 400, b[0] - 365),
  );
  for (let i = 0; i < lines; i++)
    strung(
      ctx,
      ridge(round[i]),
      ridge(round[(i + 1) % round.length]),
      7,
      5,
      1.5,
    );
  if (kept === "hallows")
    for (const [x, y] of homes) carved(ctx, x + 15, y + 15, 4.5);
}
