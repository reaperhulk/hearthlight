import { Fragment } from "react";
import { keptOath, longestWatch, reward } from "../engine/campaign.js";
import { fallenLine } from "./dawns.js";
import { listed } from "./postcard.js";
import { Chronicle } from "./Chronicle.jsx";
import { dailySeed } from "./daily.js";
import { OATHS, OATH_BONUS, TIERS, TOWNS } from "../engine/content.js";
import { DEEDS, newDeeds } from "../engine/deeds.js";

const count = (n, thing) => `${n} ${thing}${n === 1 ? "" : "s"}`;

export function Results({ r, state, defeat, onCollect, onRetry, onNext }) {
  const deeds = newDeeds(state, r);
  const total =
    reward(r) + deeds.reduce((sum, id) => sum + DEEDS[id].embers, 0);
  const won = r.phase === "won";
  const named = r.slots.map((s) => s.building?.name).filter(Boolean);
  const best = longestWatch(state, r.town);
  // What this victory opens, if it is the first of its kind.
  const nextTown =
    won &&
    Object.keys(TOWNS).find(
      (id) => TOWNS[id].requires === r.town && !state.wins[id],
    );
  const opened = won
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
          ? "A village saved."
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
            ? TOWNS[r.town].epilogue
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
        </div>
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
          r.stats.wardenKills > 0 &&
            `${r.stats.wardenKills} sent off by the Warden`,
          r.stats.interrupts > 0 &&
            `${count(r.stats.interrupts, "heavy strike")} interrupted`,
        ]
          .filter(Boolean)
          .join(" · ")}
        .
      </p>
      {named.length > 0 && (
        <p className="settlement-result">{listed(named)} stood to the end.</p>
      )}
      {r.phase === "won" && (
        <p className="mastery-badges">
          Beacon lit{r.stats.damage === 0 ? " · Hearth unbroken" : ""}
          {r.stats.lost === 0 ? " · Every roof saved" : ""}
          {OATHS[r.challenge] ? ` · ${OATHS[r.challenge].mark}` : ""}
        </p>
      )}
      <div className="reward">
        <span>{count(r.completed, "completed night")} × 3</span>
        <strong>{r.completed * 3} Embers</strong>
        {r.phase === "won" && (
          <>
            <span>Beacon restored</span>
            <strong>+{TOWNS[r.town].reward}</strong>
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
        <button className="primary" onClick={() => onNext(nextTown)}>
          On to {TOWNS[nextTown].name} →
        </button>
      )}
      {/* After a loss the thing most wanted is another go at it. */}
      {r.phase === "lost" && (
        <button className="primary" onClick={onRetry}>
          Try this same defense again →
        </button>
      )}
      <button
        className={nextTown || r.phase === "lost" ? "" : "primary"}
        onClick={onCollect}
      >
        Carry the fire home →
      </button>
      {r.phase !== "lost" && (
        <button onClick={onRetry}>Try this same defense again</button>
      )}
    </section>
  );
}
