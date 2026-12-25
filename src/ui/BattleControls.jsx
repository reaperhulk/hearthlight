import {
  MEND,
  currentEncounter,
  maxHp,
  mendable,
  WISP_GLOW,
  mendCost,
  planted,
  wardenDamage,
} from "../engine/campaign.js";
import { RANKS, mapLanes, wardenRank } from "../engine/content.js";
import { WAYFARER } from "../engine/wayfarers.js";
export function BattleControls({ r, act, onRoad, press }) {
  const cue = r.events
    .filter(
      (e) =>
        [
          "raid",
          "windup",
          "heart",
          "fall",
          "assault",
          "call",
          "lamp",
          "dive",
          "crack",
          "drop",
          "tide",
          "setout",
          "fright",
          "hidden",
          "guest",
        ].includes(e.type) && r.time - e.time < 4,
    )
    .at(-1);
  const roadName =
    cue && Number.isInteger(cue.lane)
      ? mapLanes(r.town)[cue.lane]?.name
      : "the village";
  const quarry = r.enemies.some((e) => e.raid && e.type === "moth")
    ? "lantern"
    : "farm";
  const guest = r.tonight?.guest;
  const rank = r.rules >= 5 ? wardenRank(r.stats.wardenKills) : null;
  const announcement = cue
    ? {
        raid: `${quarry === "lantern" ? "Lantern attacked" : "Farm raid"} on ${roadName}. Send the Warden or use a flare.`,
        call: `The Pale mother calls moths onto ${roadName}. A flare or a bell delays her.`,
        lamp: `The First keeper mends everyone on ${roadName}. A flare or a bell delays him.`,
        dive: `The Drowned queen slips under on ${roadName}. A flare or a bell brings her up.`,
        crack: `The colossus is cracked open on ${roadName}. Everything hurts it now.`,
        setout: `${guest?.name} is walking in along ${roadName}. Keep the enemies away, or send the Warden to go with them.`,
        fright: `${guest?.name} is frightened on ${roadName}. Send the Warden or use a flare.`,
        hidden: `${guest?.name} left ${roadName} to hide.`,
        guest: `${guest?.name} reached the fire, and shares ${WAYFARER.glow} Glow.`,
        tide: "High tide. Enemies on the outer roads slow down for ten seconds.",
        drop: `A wisp lingers on ${roadName}. Press it, or the F key, to send the Warden for ${WISP_GLOW} Glow.`,
        windup: `Heavy strike preparing on ${roadName}. A flare can interrupt.`,
        heart: `The Hearth is taking damage from ${roadName}.`,
        fall: `A defense fell on ${roadName}.`,
        assault: "The second assault has begun.",
      }[cue.type]
    : "";
  return (
    <section className="panel night-controls">
      <p
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {announcement}
      </p>
      {r.rules >= 4 && (
        <p className="order-summary" role="status">
          {r.warden.errand
            ? "Fetching a wisp, then back to the road."
            : r.warden.deployed
              ? `${r.warden.mode === "guard" ? "Guarding" : "Holding position on"} ${mapLanes(r.town)[r.warden.lane]?.name}. ${r.warden.orderPending ? "On the way." : planted(r) ? "Standing fast." : "Ready."}`
              : "The Warden is awaiting your first order."}
          {currentEncounter(r).finale &&
            r.town !== "first" &&
            ` Assault ${r.assault} of 2.`}
        </p>
      )}
      {rank !== null && (
        <p className="warden-rank">
          <strong>{RANKS[rank].name}</strong> · strikes for{" "}
          {Math.round(wardenDamage(r) * 10) / 10}
          <span>
            {RANKS[rank + 1]
              ? `${r.stats.wardenKills} of ${RANKS[rank + 1].kills} banished toward ${RANKS[rank + 1].name}`
              : `${r.stats.wardenKills} banished by hand`}
          </span>
          <i
            style={{
              width: `${RANKS[rank + 1] ? (100 * (r.stats.wardenKills - RANKS[rank].kills)) / (RANKS[rank + 1].kills - RANKS[rank].kills) : 100}%`,
            }}
          />
        </p>
      )}
      <div className="section-heading">
        <h2>Keep the light moving</h2>
        <span>
          ✧ {r.bursts} {r.bursts === 1 ? "flare" : "flares"}
        </span>
      </div>

      {mapLanes(r.town).map((lane) => {
        const enemies = r.enemies.filter((e) => e.lane === lane.id);
        const incoming = r.wave.filter(
          (e) => e.lane === lane.id && !e.spawned,
        ).length;
        const close = enemies.some((e) => e.progress > 0.72);
        const weakening = r.slots.some(
          (s) =>
            s.lane === lane.id &&
            s.building &&
            s.building.hp < maxHp(s.building, r) * 0.3 &&
            enemies.some((e) => Math.abs(e.progress - s.progress) < 0.015),
        );
        const raiding = enemies.some((e) => e.raid);
        const winding = enemies.some((e) => e.warned && e.stun <= 0);
        const danger = close || weakening || raiding || winding;
        return (
          <div
            className={`threat-card ${danger ? "urgent" : ""}`}
            key={lane.id}
            role="group"
            aria-label={`${lane.name}: ${enemies.length} attackers, ${incoming} coming.${raiding ? ` ${quarry === "lantern" ? "Lantern" : "Farm"} under raid.` : winding ? " Heavy strike preparing." : close ? " Attackers close to the Hearth." : weakening ? " Defense weakening." : ""}`}
          >
            <div>
              <strong>{lane.name}</strong>
              <span>
                {enemies.length} here
                {incoming ? ` · ${incoming} coming` : ""}
                {raiding
                  ? enemies.some((e) => e.raid && e.type === "moth")
                    ? " · lantern under attack"
                    : " · farm under raid"
                  : winding
                    ? " · heavy strike: flare to interrupt"
                    : close
                      ? " · close to the Hearth"
                      : weakening
                        ? " · defense weakening"
                        : ""}
                {guest?.lane === lane.id && guest.state === "walking" && (
                  <em className={guest.fear > 0 ? "afraid" : ""}>
                    {guest.name}{" "}
                    {guest.fear > 0
                      ? "is frightened!"
                      : guest.waiting
                        ? "is waiting for a way through"
                        : "is walking in"}
                  </em>
                )}
              </span>
            </div>
            <div className="button-row">
              <button
                className={press?.guard === lane.id ? "recommended" : ""}
                onClick={() => onRoad(lane.id)}
                aria-label={
                  r.rules >= 4
                    ? `Guard ${lane.id + 1}, ${lane.name}`
                    : `Send Warden → ${lane.name}`
                }
                aria-pressed={r.warden.deployed && r.warden.lane === lane.id}
              >
                {r.rules >= 4 ? `Guard ${lane.id + 1}` : "Send Warden →"}
              </button>
              <button
                className={`burst ${press?.flare === lane.id ? "recommended" : ""}`}
                disabled={!enemies.length || !r.bursts}
                onClick={() => act({ type: "burst", lane: lane.id })}
                aria-label={`Hearth flare on ${lane.name}. ${r.bursts} left tonight.`}
              >
                ✧ <span className="flare-word">Flare</span>
                <span className="flares-left">×{r.bursts}</span>
                <kbd>⇧{lane.id + 1}</kbd>
              </button>
              {r.rules >= 5 && r.town !== "first" && (
                <button
                  className={`mend ${weakening ? "wanted" : ""} ${press?.mend === lane.id ? "recommended" : ""}`}
                  disabled={
                    r.glow < mendCost(r) || !mendable(r, lane.id).length
                  }
                  onClick={() => act({ type: "mend", lane: lane.id })}
                  aria-label={`Mend every building on ${lane.name} by ${MEND} health for ${mendCost(r)} Glow`}
                  title={`Mend every building on this road by ${MEND} health. Costs more each time tonight.`}
                >
                  ✚ {mendCost(r)}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
