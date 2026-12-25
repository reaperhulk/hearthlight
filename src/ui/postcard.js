import { maxHeart } from "../engine/campaign.js";
import { OATHS, TIERS, TOWNS } from "../engine/content.js";
import { paintGuests } from "./art/guests.js";
import {
  SIZE,
  paintBuildings,
  paintGround,
  paintLight,
  paintLiving,
} from "./village-draw.js";

export const CARD = { width: 1600, height: 1120, edge: 44, picture: 860 };
const INK = "#3b3226";

export const listed = (names) =>
  names.length > 1
    ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`
    : names.join("");
export function postcardLines(r) {
  const nights = `${r.completed} ${r.completed === 1 ? "night" : "nights"}`;
  const named = r.slots.map((s) => s.building?.name).filter(Boolean);
  const guests = [...new Set(r.guests)].slice(-4);
  return {
    title: TOWNS[r.town].name,
    detail: [
      r.phase === "won" ? `Held for ${nights}` : `${nights} against the dark`,
      r.tier > 0 && TIERS[r.tier].name,
      r.phase === "won" && OATHS[r.challenge]?.name,
      r.phase === "won" && `Hearth ${Math.ceil(r.heart)} of ${maxHeart(r)}`,
    ]
      .filter(Boolean)
      .join(" · "),
    named: [
      named.length &&
        `${listed(named.slice(0, 4))} still ${named.length > 1 ? "stand" : "stands"}`,
      guests.length && `${listed(guests)} came in from the dark`,
    ]
      .filter(Boolean)
      .join(". "),
  };
}

// The village exactly as it stands, on a card worth keeping.
export function paintPostcard(canvas, r) {
  const { width, height, edge, picture } = CARD;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#f3e9d0";
  ctx.fillRect(0, 0, width, height);
  const inner = width - edge * 2,
    scale = picture / SIZE,
    margin = Math.ceil((inner / scale - SIZE) / 2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(edge, edge, inner, picture);
  ctx.clip();
  ctx.translate(edge + margin * scale, edge);
  ctx.scale(scale, scale);
  // Each layer clears its own frame first, so light needs a sheet to itself.
  paintGround(ctx, r.town, r.rules, r.layout, margin);
  paintBuildings(ctx, r, false, false);
  const sheet = document.createElement("canvas");
  sheet.width = Math.round((SIZE + margin * 2) * scale);
  sheet.height = picture;
  const layer = sheet.getContext("2d");
  layer.setTransform(scale, 0, 0, scale, margin * scale, 0);
  paintLight(layer, r, margin);
  ctx.globalAlpha = r.phase === "won" ? 0.22 : 1;
  ctx.drawImage(sheet, -margin, 0, SIZE + margin * 2, SIZE);
  ctx.globalAlpha = 1;
  // The fire, the Warden and the morning.
  paintLiving(layer, { ...r, events: [] }, r, 1, { motion: false, clock: 2 });
  ctx.drawImage(sheet, -margin, 0, SIZE + margin * 2, SIZE);
  if (r.phase === "won") paintGuests(ctx, [...new Set(r.guests)], 0);
  ctx.restore();
  ctx.strokeStyle = "#3b322655";
  ctx.lineWidth = 2;
  ctx.strokeRect(edge, edge, inner, picture);

  const { title, detail, named } = postcardLines(r);
  const top = edge + picture;
  ctx.fillStyle = INK;
  ctx.textBaseline = "alphabetic";
  ctx.font = "italic 62px Georgia, serif";
  ctx.fillText(title, edge + 8, top + 82);
  ctx.font = "27px Georgia, serif";
  ctx.fillStyle = "#6b5c44";
  ctx.fillText(detail, edge + 10, top + 130);
  if (named) {
    ctx.font = "italic 25px Georgia, serif";
    ctx.fillText(named, edge + 10, top + 172, inner - 320);
  }
  postmark(ctx, width - edge - 150, top + 100, r);
}
function postmark(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.14);
  ctx.strokeStyle = ctx.fillStyle = "#a3522f";
  ctx.globalAlpha = 0.85;
  for (const [radius, line] of [
    [86, 4],
    [58, 2],
  ]) {
    ctx.lineWidth = line;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "600 17px Georgia, serif";
  const word = "HEARTHLIGHT · HEARTHLIGHT · ";
  [...word].forEach((letter, i) => {
    ctx.save();
    ctx.rotate((i / word.length) * Math.PI * 2);
    ctx.fillText(letter, 0, -72);
    ctx.restore();
  });
  ctx.font = "22px Georgia, serif";
  ctx.fillText(r.phase === "won" ? "DAWN" : "DUSK", 0, -16);
  ctx.font = "46px Georgia, serif";
  ctx.fillText(String(r.completed), 0, 20);
  ctx.restore();
}

export async function keepPostcard(r) {
  const canvas = document.createElement("canvas");
  paintPostcard(canvas, r);
  const blob = await new Promise((done) => canvas.toBlob(done, "image/png"));
  if (!blob) throw new Error("No picture");
  const name = `hearthlight-${r.town}-${r.completed}.png`;
  const file = new File([blob], name, { type: "image/png" });
  // A phone's share sheet is how pictures are saved there.
  if (
    matchMedia("(pointer: coarse)").matches &&
    navigator.canShare?.({ files: [file] })
  ) {
    await navigator.share({ files: [file] });
    return;
  }
  download(blob, name);
}
export function download(blob, name) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
