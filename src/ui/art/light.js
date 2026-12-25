import { buildingRange, skyOf } from "../../engine/campaign.js";
import { SIZE, pt, radial, TAU } from "./shapes.js";

const NIGHT = {
  first: ["#0d1f33a8", "#0b1a2ebf", "#07111fdc"],
  frost: ["#14294da0", "#0f2145b8", "#0a1532d6"],
  shore: ["#10304590", "#0c2740b0", "#071a30d8"],
  hollow: ["#1d1530b4", "#170f28cc", "#0d0818e8"],
};
const MOONLIT = ["#24406690", "#1c345ca0", "#122447bd"];
// Night is one static layer with pools of light cut out of it. It repaints
// only when the village changes, never per frame.
export function paintLight(ctx, r, margin = 0) {
  const left = -margin,
    width = SIZE + margin * 2;
  const lost = r.phase === "lost";
  const warmth = lost ? 0.12 : 0.55 + 0.45 * (r.heart / 100);
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(left, 0, width, SIZE);
  const sky = r.rules >= 5 ? skyOf(r) : null;
  const [near, mid, far] =
    sky === "moon" ? MOONLIT : NIGHT[r.town] || NIGHT.first;
  ctx.fillStyle = radial(ctx, 360, 360, 560 + margin * 0.5, [
    [0, near],
    [0.55, mid],
    [1, far],
  ]);
  ctx.fillRect(left, 0, width, SIZE);
  const pools = [
    {
      x: 360,
      y: 350,
      r: (170 + r.completed * 9) * warmth,
      cut: 0.95,
      warm: 0.22,
    },
  ];
  for (const slot of r.slots)
    if (slot.building && !r.tonight?.dark?.includes(slot.id)) {
      const p = pt(slot);
      const lantern = slot.building.type === "lantern";
      pools.push(
        lantern
          ? {
              ...p,
              r: buildingRange(slot.building, r) * SIZE,
              cut: 0.78,
              warm: 0.13,
              cool: slot.building.branch === "courage",
            }
          : {
              x: p.x,
              y: p.y - 6,
              r: ["tower", "bell"].includes(slot.building.type) ? 74 : 54,
              cut: 0.55,
              warm: 0.1,
            },
      );
    }
  ctx.globalCompositeOperation = "destination-out";
  for (const p of pools)
    disc(ctx, p, [
      [0, `rgba(0,0,0,${p.cut})`],
      [0.55, `rgba(0,0,0,${p.cut * 0.62})`],
      [1, "rgba(0,0,0,0)"],
    ]);
  ctx.globalCompositeOperation = "source-over";
  for (const p of pools) {
    const tint = p.cool ? "120,226,204" : "255,190,104";
    disc(ctx, p, [
      [0, `rgba(${tint},${p.warm})`],
      [0.5, `rgba(${tint},${p.warm * 0.4})`],
      [1, `rgba(${tint},0)`],
    ]);
  }
}
function disc(ctx, p, stops) {
  ctx.fillStyle = radial(ctx, p.x, p.y, Math.max(1, p.r), stops);
  ctx.beginPath();
  ctx.arc(p.x, p.y, Math.max(1, p.r), 0, TAU);
  ctx.fill();
}
