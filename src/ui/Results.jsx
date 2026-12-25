import { Fragment } from "react";
import {
  GENTLE,
  beaconWorth,
  canTurnBack,
  deedsOf,
  gentle,
  keptOath,
  longestWatch,
  reward,
  struggled,
} from "../engine/campaign.js";
import { fallenLine } from "./dawns.js";
import { GuestIcon } from "./GuestIcon.jsx";
import { listed } from "./postcard.js";
import { BuildingIcon } from "./BuildingIcon.jsx";
import { compared, sameVigil } from "./handed.js";
import { Chronicle } from "./Chronicle.jsx";
import { dailySeed } from "./daily.js";
import { LEGS, SEASONS, isLastLeg, restOf, seasonOf } from "../engine/road.js";
import {
  BUILDINGS,
  KEEPSAKES,
  mapLanes,
  OATHS,
  OATH_BONUS,
  TIERS,
  TOWNS,
} from "../engine/content.js";
import { DEEDS, newDeeds } from "../engine/deeds.js";

const count = (n, thing) => `${n} ${thing}${n === 1 ? "" : "s"}`;

/** What the walk between towns does for the Hearth. */
function onTheWay(r) {
  const heals = Math.min(restOf(r.road), 100 - Math.ceil(r.heart));
  if (heals > 0) return `, and recovers ${heals} on the way`;
  return Math.ceil(r.heart) >= 100
    ? ", as bright as ever"
    : ", with no time to rest";
}
export function Results({
  r,
  state,
  handed,
  defeat,
  onCollect,
  onRetry,
  onNext,
  onTurnBack,
}) {
  const deeds = newDeeds(state, r);
  const total =
    reward(r) + deeds.reduce((sum, id) => sum + DEEDS[id].embers, 0);
  const won = r.phase === "won";
  const nightly = r.road ? reward({ ...r, phase: "retired" }) : r.completed * 3;
  // A fall ends the road, so there is nothing to try again.
  const again = r.phase === "lost" && !r.road;
  const morning = canTurnBack(r);
  const byWarden = r.stats.wardenKills - (r.road?.kills || 0);
  const roll = r.slots
    .filter((s) => s.building && (s.building.kills || s.building.borne >= 40))
    .sort((a, b) => deedsOf(b) - deedsOf(a))
    .slice(0, 3);
  const rest = r.slots
    .filter((s) => s.building?.name && !roll.includes(s))
    .map((s) => s.building.name);
  const best = longestWatch(state, r.town);
  // What this victory opens, if it is the first of its kind.
  const nextTown =
    won &&
    !r.road &&
    Object.keys(TOWNS).find(
      (id) => TOWNS[id].requires === r.town && !state.wins[id],
    );
  // Too easy? The next town need not be.
  const untroubled =
    won &&
    !r.again &&
    r.town !== "first" &&
    r.stats.damage === 0 &&
    Boolean(TIERS[r.tier + 1]);
  const walked = won && isLastLeg(r);
  const opened =
    won && !r.road
      ? [
          nextTown && !state.wins[r.town] && TOWNS[nextTown].name,
          r.rules >= 5 &&
            TIERS[r.tier + 1] &&
            (state.tiers[r.town] || 0) <= r.tier &&
            `“${TIERS[r.tier + 1].name}” in ${TOWNS[r.town].name}`,
        ].filter(Boolean)
      : [];
  return (
    <section className={`panel outcome ${r.phase}`}>
      <span className="outcome-mark">{r.phase === "won" ? "☀" : "✧"}</span>
      <h2>
        {r.phase === "won"
          ? walked
            ? "The long road is walked."
            : r.road
              ? "Three nights held."
              : "A village saved."
          : r.phase === "retired"
            ? "Nothing earned is lost."
            : "The beacon went dark."}
      </h2>
      {r.phase === "lost" && !r.scenario && (
        <p className="fallen">{fallenLine(r)}</p>
      )}
      {!defeat?.chain.includes(r.lastLoss) && (
        <p>
          {r.phase === "won"
            ? walked
              ? "Five towns, and a light behind you in every one. Somebody has already set a place for you at home."
              : r.road
                ? `They would like you to stay. The Hearth goes with you${onTheWay(r)}.`
                : TOWNS[r.town].epilogue
            : r.lastLoss || "You banked the fire before the next assault."}
        </p>
      )}
      {defeat && (
        <div className="advice">
          <ol className={defeat.chain.length === 1 ? "only" : ""}>
            {defeat.chain.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ol>
          <p>{defeat.advice}</p>
          {defeat.habit && <p>{defeat.habit}</p>}
        </div>
      )}
      {sameVigil(handed, r) && r.phase !== "retired" && (
        <p className="compared">{compared(handed, r)}</p>
      )}
      <Chronicle
        r={r}
        daily={
          r.seed === dailySeed() &&
          new Date().toLocaleDateString(undefined, {
            day: "numeric",
            month: "long",
          })
        }
      />
      <p className="settlement-result">
        {[
          `${count(r.slots.filter((s) => s.building).length, "building")} still standing`,
          r.stats.lost > 0 && `${r.stats.lost} lost`,
          r.stats.repairs > 0 && `${r.stats.repairs} repaired`,
          byWarden > 0 && `${byWarden} sent off by the Warden`,
          r.stats.interrupts > 0 &&
            `${count(r.stats.interrupts, "heavy strike")} interrupted`,
        ]
          .filter(Boolean)
          .join(" · ")}
        .
      </p>
      {roll.length > 0 && (
        <ul className="roll-call" aria-label="Who did the most">
          {roll.map(({ id, lane, building: b }) => (
            <li key={id}>
              <BuildingIcon type={b.type} />
              <strong>
                {b.name ||
                  (b.branch
                    ? BUILDINGS[b.type].branches[b.branch]
                    : BUILDINGS[b.type]
                  ).name}
              </strong>
              <small>{mapLanes(r.town)[lane].name}</small>
              <span>
                {b.kills
                  ? `${b.kills} sent off`
                  : `${Math.round(b.borne)} damage held`}
              </span>
            </li>
          ))}
        </ul>
      )}
      {r.guests?.length > 0 && (
        <p className="settlement-result guests-in">
          {[...new Set(r.guests)].slice(0, 12).map((name) => (
            <GuestIcon key={name} name={name} />
          ))}
          <br />
          {listed([...new Set(r.guests)])}{" "}
          {r.guests.length === 1 ? "has" : "have"} a bed in the village now.
        </p>
      )}
      {rest.length > 0 && (
        <p className="settlement-result">
          {listed(rest)} also stood to the end.
        </p>
      )}
      {r.phase === "won" && (
        <p className="mastery-badges">
          Beacon lit
          {gentle(r) && " · told gently"}
          {!r.again && !gentle(r) && r.stats.damage === 0
            ? " · Hearth unbroken"
            : ""}
          {!r.again && !gentle(r) && r.stats.lost === 0
            ? " · Every roof saved"
            : ""}
          {!r.again && OATHS[r.challenge]
            ? ` · ${OATHS[r.challenge].mark}`
            : ""}
        </p>
      )}
      <div className="reward">
        <span>
          {count(r.completed, "completed night")}
          {!r.road && " × 3"}
        </span>
        <strong>{nightly} Embers</strong>
        {r.phase === "won" && (
          <>
            {r.road ? (
              <>
                <span>
                  {walked ? "The road walked" : "Town held"}
                  {r.road.season > 0 && ` · ${seasonOf(r.road).name}`}
                </span>
                <strong>+{reward(r) - nightly}</strong>
              </>
            ) : (
              <>
                <span>Beacon restored{r.again && " · at the second try"}</span>
                <strong>+{beaconWorth(r)}</strong>
              </>
            )}
          </>
        )}
        {r.tier > 0 && (
          <>
            <span>{TIERS[r.tier].name}</span>
            <strong>× {TIERS[r.tier].bonus}</strong>
          </>
        )}
        {keptOath(r) && (
          <>
            <span>Oath kept · {OATHS[r.challenge].name}</span>
            <strong>× {OATH_BONUS}</strong>
          </>
        )}
        {deeds.map((id) => (
          <Fragment key={id}>
            <span className="deed-earned">
              ★ {DEEDS[id].name}
              <small>{DEEDS[id].detail}</small>
            </span>
            <strong>+{DEEDS[id].embers}</strong>
          </Fragment>
        ))}
        <span>Total carried home</span>
        <strong>{total} Embers</strong>
      </div>
      {r.endless && r.completed > TOWNS[r.town].nights && (
        <p className="opened">
          {r.completed > best
            ? `The longest watch ${TOWNS[r.town].name} has seen: ${r.completed} nights.`
            : `Your longest watch here is ${best} nights.`}
        </p>
      )}
      {opened.length > 0 && (
        <p className="opened">Now open: {opened.join(" · ")}</p>
      )}
      {nextTown && (
        <button className="primary" onClick={() => onNext(nextTown, r.tier)}>
          On to {TOWNS[nextTown].name}
          {r.tier > 0 && ` · ${TIERS[r.tier].name}`} →
        </button>
      )}
      {nextTown && untroubled && (
        <div className="harder">
          <button onClick={() => onNext(nextTown, r.tier + 1)}>
            Go there under “{TIERS[r.tier + 1].name}” →
          </button>
          <small>
            Nothing reached the Hearth. A harder telling pays{" "}
            {TIERS[r.tier + 1].bonus}× Embers, and it still counts as saving the
            town.
          </small>
        </div>
      )}
      {/* After a loss the thing most wanted is another go at it. */}
      {r.road && !won && (
        <p className="opened">
          The road ends in {TOWNS[r.town].name}, with{" "}
          {count(r.road.leg, "town")} of {LEGS} held.
        </p>
      )}
      {walked &&
        SEASONS[(r.road.season || 0) + 1] &&
        state.roadSeasons <= (r.road.season || 0) && (
          <p className="opened">
            Now open: the long road in{" "}
            {SEASONS[(r.road.season || 0) + 1].name.toLowerCase()}
          </p>
        )}
      {walked && !state.keepsakes.includes("staff") && (
        <p className="opened">
          For the mantel: {KEEPSAKES.staff.name.toLowerCase()}.{" "}
          {KEEPSAKES.staff.detail}
        </p>
      )}
      {morning && (
        <div className="morning">
          <button className="primary" onClick={onTurnBack}>
            Go back to that morning →
          </button>
          <small>
            Night {r.night} comes again, just the same. Once in a vigil: the
            Beacon will be worth half, and no oath or deed will count.
          </small>
        </div>
      )}
      {again && (
        <button className={morning ? "" : "primary"} onClick={onRetry}>
          Try this same defense again →
        </button>
      )}
      {again && !gentle(r) && r.tier === 0 && struggled(state, r.town, 1) && (
        <div className="harder">
          <button onClick={() => onNext(r.town, 0, GENTLE)}>
            Tell it more gently →
          </button>
          <small>
            Every enemy has a quarter less health, and you light one more flare
            a night. It saves the town just the same, without deeds or marks.
          </small>
        </div>
      )}
      <button
        className={nextTown || again ? "" : "primary"}
        onClick={onCollect}
      >
        {won && r.road && !walked ? "Walk on" : "Carry the fire home"} →
      </button>
      {r.phase !== "lost" && !r.road && (
        <button onClick={onRetry}>Try this same defense again</button>
      )}
    </section>
  );
}
