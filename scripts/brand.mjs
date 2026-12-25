// Draws the home-screen icons and the picture shown with shared links from the
// game's own art. Run it after changing public/icon.svg or the title scene;
// the results are committed because the build machine has no fonts to rely on.
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { readFileSync, writeFileSync } from "node:fs";
import { HERO, paintHero, paintHeroFire } from "../src/ui/art/hero.js";
import { drawCreature } from "../src/ui/art/creatures.js";

globalThis.document = { createElement: () => createCanvas(60, 72) };
const out = new URL("../public/", import.meta.url);
const svg = readFileSync(new URL("icon.svg", out), "utf8");
// Phones cut their own corners, so these are painted to the edge.
const square = svg.replaceAll(/ rx="104"/g, "");
async function icon(name, size, zoom = 1) {
  const canvas = createCanvas(size, size),
    ctx = canvas.getContext("2d"),
    draw = async (source, by) => {
      const s = Math.round(size * by);
      const image = await loadImage(
        Buffer.from(
          source.replace("<svg ", `<svg width="${s}" height="${s}" `),
        ),
      );
      ctx.drawImage(image, (size - s) / 2, (size - s) / 2);
    };
  await draw(square, 1);
  if (zoom !== 1) {
    // A maskable icon keeps its drawing inside the middle four fifths.
    const night = ctx.createLinearGradient(0, 0, 0, size);
    night.addColorStop(0, "#0b1a22");
    night.addColorStop(0.62, "#1c4442");
    night.addColorStop(1, "#14231f");
    ctx.fillStyle = night;
    ctx.fillRect(0, 0, size, size);
    await draw(
      square.replace(/<rect id="b"[^>]*>/, "").replace('r="240"', 'r="205"'),
      zoom,
    );
  }
  writeFileSync(new URL(name, out), canvas.toBuffer("image/png"));
}
await icon("icon-180.png", 180);
await icon("icon-512.png", 512);
await icon("icon-maskable.png", 512, 0.8);

const width = 1200,
  height = 630,
  scale = height / HERO.height;
const canvas = createCanvas(width, height),
  ctx = canvas.getContext("2d");
ctx.save();
ctx.translate(width / 2 - HERO.fire.x * scale, 0);
ctx.scale(scale, scale);
paintHero(ctx, 6);
const fire = createCanvas(480, 520),
  flame = fire.getContext("2d");
flame.scale(2, 2);
paintHeroFire(flame, 1);
ctx.drawImage(fire, HERO.fire.x - 72, HERO.fire.y - 138, 144, 156);
// What the fire is for.
for (const [type, x, y, size, frame] of [
  ["mother", 372, 470, 1.15, 0.1],
  ["shade", 440, 500, 0.8, 0.4],
  ["brute", 318, 508, 0.9, 0.7],
  ["king", 1186, 468, 1.15, 0.2],
  ["runner", 1112, 500, 0.8, 0.6],
  ["queen", 1268, 500, 0.95, 0.5],
])
  drawCreature(ctx, type, x, y, size, frame);
ctx.restore();
ctx.textAlign = "center";
ctx.shadowColor = "#06100f";
ctx.shadowBlur = 24;
ctx.fillStyle = "#ffe9bd";
ctx.font = '118px "Liberation Serif", Georgia, serif';
ctx.fillText("Hearthlight", width / 2, 178);
ctx.fillStyle = "#dfe6cf";
ctx.font = '34px "Liberation Serif", Georgia, serif';
ctx.fillText("Build by day. Hold the roads by night.", width / 2, 236);
writeFileSync(new URL("share.jpg", out), canvas.toBuffer("image/jpeg", 86));
console.log("Icons and share picture written to public/");
