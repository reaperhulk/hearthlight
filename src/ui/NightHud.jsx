import { memo } from "react";
import {
  ENEMIES,
  SKIES,
  mapLanes,
  nameSky,
  routePoint,
} from "../engine/content.js";
import { TIDE, beamOf, skyOf, tideOf } from "../engine/campaign.js";

// The wave is copied every step, but its marks move only when a group enters
// or is called early, both of which change one of these numbers.
const Marks = memo(
  function Marks({ wave, end }) {
    return wave.map((e) => (
      <b
        key={e.id}
        className={`${ENEMIES[e.type].boss ? "crowned" : e.type} ${e.spawned ? "past" : ""}`}
        style={{
          left: `${(e.at / end) * 100}%`,
          background: ENEMIES[e.type].color,
        }}
      />
    ));
  },
  (a, b) =>
    a.end === b.end &&
    a.spawned === b.spawned &&
    a.wave.length === b.wave.length,
);
const waveEnd = (r) => Math.max(1, ...r.wave.map((e) => e.at)) + 2;
// Said once, as each crown walks in.
const ENTRANCES = {
  king: "It has come for the fire.",
  mother: "Every moth in the valley is hers.",
  queen: "The water walks in with her.",
  slag: "Part of the hill has stood up.",
  elder: "He lit the first of these fires.",
};
function bossState(boss) {
  if (boss.type === "king" && boss.enraged) return "The crown is broken";
  if (boss.dive > 0) return `Under the water · ${Math.ceil(boss.dive)}s`;
  if (boss.shell > 0) return `${ENEMIES[boss.type].name} · crust ${boss.shell}`;
  return ENEMIES[boss.type].name;
}
export function NightHud({ r }) {
  const end = waveEnd(r);
  const bosses = r.enemies.filter((e) => ENEMIES[e.type].boss);
  const now = Math.min(1, r.waveTime / end);
  const next = r.wave.find((e) => !e.spawned);
  const sky = r.rules >= 5 && nameSky(r.town, SKIES[skyOf(r)]);
  const lanes = mapLanes(r.town);
  const tide = tideOf(r);
  const beam = beamOf(r);
  // A crowned enemy at a southern gate would fight behind its own health bar.
  const gate = (boss) =>
    routePoint(lanes[boss.lane], 0.3, r.town, r.rules || 2, r.layout).y;
  const south = bosses.some((boss) => gate(boss) > 0.68);
  return (
    <>
      {bosses.map((boss) => (
        <div
          key={boss.id}
          className={`phase-card crowned ${gate(boss) < 0.45 ? "low" : ""}`}
          aria-hidden="true"
        >
          <strong>The {ENEMIES[boss.type].name}</strong>
          <span>{ENTRANCES[boss.type]}</span>
        </div>
      ))}
      <div className={`night-hud ${south ? "aloft" : ""}`}>
        {bosses.map((boss) => (
          <div
            key={boss.id}
            className={`boss-bar ${boss.type} ${boss.enraged ? "enraged" : ""}`}
          >
            <span>{bossState(boss)}</span>
            <div
              role="meter"
              aria-label={`${ENEMIES[boss.type].name} health`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.ceil((boss.hp / boss.maxHp) * 100)}
            >
              <i
                style={{
                  transform: `scaleX(${(boss.hp / boss.maxHp).toFixed(3)})`,
                }}
              />
            </div>
          </div>
        ))}
        <div className="wave-line" aria-hidden="true">
          <i style={{ transform: `scaleX(${now.toFixed(4)})` }} />
          {tide &&
            TIDE.at
              .filter((at) => at < end)
              .map((at) => (
                <s
                  key={at}
                  style={{
                    left: `${(at / end) * 100}%`,
                    width: `${(TIDE.lasts / end) * 100}%`,
                  }}
                />
              ))}
          <Marks
            wave={r.wave}
            end={end}
            spawned={r.wave.filter((e) => e.spawned).length}
          />
        </div>
        <small aria-hidden="true">
          {sky && (
            <em title={sky.detail}>
              {sky.icon} {sky.name}
            </em>
          )}
          {tide && (tide.up || tide.in <= 6) && (
            <em className="tide">
              {tide.up ? "≈ High tide" : `≈ Tide in ${Math.ceil(tide.in)}s`}
            </em>
          )}
          {beam && (
            <em className="beam">
              ☼ {lanes[beam.lane].name} · {Math.ceil(beam.left)}s →{" "}
              {lanes[beam.next].name}
            </em>
          )}
          {next
            ? `Next: ${ENEMIES[next.type].name} · ${lanes[next.lane].name}\u00a0·\u00a0${Math.max(0, Math.ceil(next.at - r.waveTime))}s`
            : r.enemies.length
              ? "The last of them are here. Hold on."
              : "The roads are quiet."}
        </small>
      </div>
    </>
  );
}
