import { maxHeart } from "../engine/campaign.js";
import { TIERS, TOWNS } from "../engine/content.js";
import { LEGS, nightsOf } from "../engine/road.js";

// One entry per night: how the Hearth stood when the sun came up.
export function nightMarks(r) {
  const full = maxHeart(r);
  const marks = r.waveHistory.map(({ night, heart }) => ({
    night,
    heart: Math.ceil(heart),
    share: heart / full,
  }));
  if (r.phase === "lost") marks.push({ night: r.night, heart: 0, share: 0 });
  return marks;
}
const flame = (share) =>
  share >= 1 ? "🟩" : share >= 0.6 ? "🟨" : share > 0 ? "🟧" : "⬛";
export function shareText(r, daily = null) {
  const title = `${TOWNS[r.town].name}${r.tier ? ` · ${TIERS[r.tier].name}` : ""}${r.road ? ` · The long road, town ${r.road.leg + 1} of ${LEGS}` : ""}`;
  const nights = r.endless ? r.completed : nightsOf(r);
  const outcome =
    r.phase === "won"
      ? `Beacon lit, Hearth ${Math.ceil(r.heart)}`
      : `${r.completed}${r.endless ? "" : ` of ${nights}`} ${r.endless && r.completed === 1 ? "night" : "nights"} held`;
  return [
    `♨ Hearthlight${daily ? ` · Vigil of ${daily}` : ""}`,
    title,
    nightMarks(r)
      .slice(-24)
      .map((m) => flame(m.share))
      .join(""),
    outcome + (r.again ? ", at the second try" : ""),
  ].join("\n");
}
