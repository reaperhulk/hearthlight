import { ENEMIES, mapLanes } from "../engine/content.js";

const waveEnd = (r) => Math.max(1, ...r.wave.map((e) => e.at)) + 2;
export function NightHud({ r }) {
  const end = waveEnd(r);
  const king = r.enemies.find((e) => e.type === "king");
  const now = Math.min(1, r.waveTime / end);
  const next = r.wave.find((e) => !e.spawned);
  const lanes = mapLanes(r.town);
  return (
    <div className="night-hud">
      {king && (
        <div className={`boss-bar ${king.enraged ? "enraged" : ""}`}>
          <span>
            {king.enraged ? "The crown is broken" : ENEMIES.king.name}
          </span>
          <div
            role="meter"
            aria-label={`${ENEMIES.king.name} health`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.ceil((king.hp / king.maxHp) * 100)}
          >
            <i style={{ width: `${(king.hp / king.maxHp) * 100}%` }} />
          </div>
        </div>
      )}
      <div className="wave-line" aria-hidden="true">
        <i style={{ width: `${now * 100}%` }} />
        {r.wave.map((e) => (
          <b
            key={e.id}
            className={`${e.type} ${e.spawned ? "past" : ""}`}
            style={{
              left: `${(e.at / end) * 100}%`,
              background: ENEMIES[e.type].color,
            }}
          />
        ))}
      </div>
      <small aria-hidden="true">
        {next
          ? `Next: ${ENEMIES[next.type].name} · ${lanes[next.lane].name} · ${Math.max(0, Math.ceil(next.at - r.waveTime))}s`
          : r.enemies.length
            ? "The last of them are here. Hold on."
            : "The roads are quiet."}
      </small>
    </div>
  );
}
