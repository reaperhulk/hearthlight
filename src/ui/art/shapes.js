// Shared drawing helpers. All art is authored in a 720-unit logical square.
export const SIZE = 720;
export const TAU = Math.PI * 2;
// Stable decoration noise: the same scenery appears on every visit.
export const hash = (n) => {
  const v = Math.sin(n * 73.13 + 17.2) * 4327.2;
  return v - Math.floor(v);
};
export const pt = (p) => ({ x: p.x * SIZE, y: p.y * SIZE });
export function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0, r), 0, TAU);
  ctx.fill();
}
export function ellipse(ctx, x, y, rx, ry, fill, tilt = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), tilt, 0, TAU);
  ctx.fill();
}
export function path(ctx, points, fill, stroke, width = 1, closed = true) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (closed) ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}
export function line(ctx, points, stroke, width = 1) {
  ctx.lineCap = "round";
  path(ctx, points, null, stroke, width, false);
}
// A closed or open curve through midpoints, for organic silhouettes.
export function blob(ctx, points, fill, stroke, width = 1) {
  ctx.beginPath();
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const n = points.length;
  ctx.moveTo(...mid(points[n - 1], points[0]));
  for (let i = 0; i < n; i++)
    ctx.quadraticCurveTo(...points[i], ...mid(points[i], points[(i + 1) % n]));
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}
// A cached picture drawn at the size it was made for, on whole pixels, is a
// plain copy. Any other size or a half pixel costs several times as much.
export function stamp(ctx, image, x, y, res, ox, oy) {
  const m = ctx.getTransform();
  // Canvas keeps its transform in single precision, so allow for the rounding.
  if (Math.abs(m.a - res) + Math.abs(m.d - res) + m.b ** 2 + m.c ** 2 < 1e-4) {
    ctx.setTransform(
      1,
      0,
      0,
      1,
      Math.round(m.e + x * res) - ox,
      Math.round(m.f + y * res) - oy,
    );
    ctx.drawImage(image, 0, 0);
    ctx.setTransform(m);
  } else
    ctx.drawImage(
      image,
      x - ox / res,
      y - oy / res,
      image.width / res,
      image.height / res,
    );
}
// Soft light is rendered once and then blitted. Building gradients every
// frame dominated paint time in crowded battles.
const glows = new Map();
export function glow(ctx, x, y, r, color, alpha = 1, edge = 0) {
  const key = `${color}:${edge}`;
  let image = glows.get(key);
  if (!image) {
    image = document.createElement("canvas");
    image.width = image.height = 64;
    const g = image.getContext("2d");
    g.fillStyle = radial(
      g,
      32,
      32,
      32,
      edge
        ? [
            [0, `${color}ff`],
            [edge, `${color}99`],
            [1, `${color}00`],
          ]
        : [
            [0, `${color}ff`],
            [0.5, `${color}5a`],
            [1, `${color}00`],
          ],
    );
    g.fillRect(0, 0, 64, 64);
    glows.set(key, image);
  }
  ctx.globalAlpha = alpha;
  ctx.drawImage(image, x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}
export function radial(ctx, x, y, r, stops) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}
