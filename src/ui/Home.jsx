import { GuestIcon } from "./GuestIcon.jsx";
import { WAYFARERS } from "../engine/wayfarers.js";
import { Fireplace, Keepsake } from "./art/Keepsake.jsx";
import { useCallback, useState } from "react";
import { drawWarden } from "./art/creatures.js";
import {
  longestWatch,
  tierLimit,
  townUnlocked,
  usualTier,
  GENTLE,
  struggled,
} from "../engine/campaign.js";
import {
  ENEMIES,
  CLOAKS,
  FIRES,
  KEEPSAKES,
  KITS,
  OATHS,
  SHELF_COST,
  TIERS,
  STORY,
  TOWNS,
} from "../engine/content.js";
import { DEEDS } from "../engine/deeds.js";
import { EnemyIcon } from "./EnemyIcon.jsx";
import { HeroScene, TownScene } from "./Scenes.jsx";
import { flameColor } from "./art/fire.js";
import { FESTIVALS, festival } from "./art/festival.js";
import { LEGS, roadOpen } from "../engine/road.js";
import { Handed, Loan } from "./Handed.jsx";
import { Road } from "./Road.jsx";
import { dailyVigil, weekOfVigils } from "./daily.js";

const MARKS = {
  saved: "Beacon lit",
  steadfast: "Hearth unbroken",
  restorer: "Every roof saved",
  ...Object.fromEntries(
    Object.entries(OATHS).map(([id, oath]) => [id, oath.mark]),
  ),
};
const COUNT = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven"];
const nightsText = (n) => `${COUNT[n] || n} nights`;

export function Home({
  state,
  act,
  begin,
  motion,
  onEnding,
  onSetOut,
  onWalk,
  handed,
  putDown,
}) {
  const [town, setTown] = useState(null);
  const [wanted, setTier] = useState(null);
  const [oath, setOath] = useState("standard");
  const saved = Object.keys(TOWNS).filter((id) => state.wins[id]);
  const finished = STORY.every((id) => state.wins[id]);
  const complete = saved.length === Object.keys(TOWNS).length;
  // With the story complete, suggest the town with the most left untold.
  const nextTown = complete
    ? [...saved].sort((a, b) => state.tiers[a] - state.tiers[b])[0]
    : Object.keys(TOWNS).find(
        (id) => !state.wins[id] && townUnlocked(state, id),
      );
  const nextTier = (complete ? tierLimit : usualTier)(state, nextTown);
  const chosen = town ?? nextTown;
  const limit = tierLimit(state, chosen);
  const known = Boolean(state.wins[chosen]);
  const sworn = known ? oath : "standard";
  const usual = complete ? limit : usualTier(state, chosen);
  const tier = Math.min(wanted ?? usual, limit);
  // One thing at a time: what a town teaches is not for sale before it is saved,
  // and the rest of the shelf waits for the first real village.
  const settled = saved.length > 1 || state.keepsakes.length > 0;
  const kits = Object.entries(KITS).filter(
    ([id, { after }]) =>
      !after || state.wins[after] || state.unlocked.includes(id),
  );
  const firstPurchase =
    state.wins.first &&
    state.unlocked.length === 1 &&
    state.embers >= KITS.mason.cost;
  return (
    <>
      <section className="welcome">
        <HeroScene
          saved={saved.length}
          motion={motion}
          burning={state.fire}
          guests={Object.keys(state.guestbook).join("|")}
          dog={Boolean(state.wins.meadow)}
          cloak={state.cloak}
        />
        <div className="eyebrow">
          {FESTIVALS[festival()]?.says || "BUILD BY DAY · DEFEND BY NIGHT"}
        </div>
        <h1>
          Give the dark
          <br />
          <em>something to lose.</em>
        </h1>
        <p>
          A village, a keeper, and a fire that must last.
          <br />
          Raise a defense. Hold the roads. Bring back the dawn.
        </p>
        {state.road ? (
          <>
            <button
              className="primary begin"
              onClick={() =>
                document
                  .querySelector(".road")
                  ?.scrollIntoView({ behavior: motion ? "smooth" : "auto" })
              }
            >
              Back to the long road <span>→</span>
            </button>
            <small>
              {state.road.leg} of {LEGS} towns held.
            </small>
          </>
        ) : (
          <>
            <button
              className="primary begin"
              onClick={() => begin(nextTown, { tier: nextTier })}
            >
              {state.wins.first
                ? `${complete ? "Return" : finished ? "Follow the footprints" : "Continue"} to ${TOWNS[nextTown].name}`
                : "Light the first fire"}{" "}
              <span>→</span>
            </button>
            <small>
              {state.wins.first
                ? complete
                  ? `Told as “${TIERS[nextTier].name}”. ${TIERS[nextTier].bonus}× Embers.`
                  : `${nightsText(TOWNS[nextTown].nights)} to restore the beacon.`
                : "A guided three-night story. Plan at your own pace."}
            </small>
          </>
        )}
      </section>
      {handed && (
        <Handed state={state} vigil={handed} begin={begin} putDown={putDown} />
      )}
      {state.road && <Road state={state} act={act} onWalk={onWalk} />}
      {firstPurchase && (
        <section
          className="panel progression-guide"
          aria-label="Your first starting kit"
        >
          <h2>A saved village leaves you something.</h2>
          <p>
            Spend 8 of your earned Embers on the Stone & timber kit. Your next
            opening will have walls with 90 health instead of 65 and cheaper
            repairs. The tradeoff: 8 less starting Glow and 2 flares instead of
            the usual 3.
          </p>
          <button
            className="primary"
            onClick={() => act({ type: "unlock", id: "mason" })}
          >
            Carry this kit · 8 Embers
          </button>
          <small>
            Or choose another kit below. Kits can be reassigned freely between
            games.
          </small>
        </section>
      )}
      {finished && (
        <section className="panel completion" aria-label="Campaign complete">
          <h2>Every beacon is burning.</h2>
          <p>
            You have saved all six towns.{" "}
            {complete
              ? "The seventh light has a keeper again."
              : "One light is left over: Farlight, out past the last map, and nobody lit it."}{" "}
            Return to any town with a different kit, tell the story again under
            longer shadows, or see how long your village lasts in Endless watch.
          </p>
          <button onClick={onEnding}>Watch the beacons light again</button>
        </section>
      )}
      <section className="town-selection">
        <div className="section-heading">
          <h2>Places worth saving</h2>
          <span className="ember-count">✧ {state.embers} Embers</span>
        </div>
        <div className="town-grid">
          {/* Nobody is told about the coda until the story is over. */}
          {Object.entries(TOWNS)
            .filter(([id, def]) => !def.coda || townUnlocked(state, id))
            .map(([id, def], i) => (
              <button
                key={id}
                className={`town-card ${def.coda ? "coda" : ""} ${chosen === id ? "chosen" : ""} ${!townUnlocked(state, id) ? "locked" : ""}`}
                disabled={!townUnlocked(state, id)}
                aria-pressed={chosen === id}
                style={{ order: i * 2 }}
                onClick={() => setTown(id)}
              >
                <TownScene
                  town={id}
                  saved={Boolean(state.wins[id])}
                  locked={!townUnlocked(state, id)}
                />
                <strong>{def.name}</strong>
                <span>{def.subtitle}</span>
                <small>
                  {state.wins[id]
                    ? "✓ Beacon restored"
                    : townUnlocked(state, id)
                      ? `${def.nights} nights`
                      : `Save ${TOWNS[def.requires].name} to unlock`}
                  {state.tiers[id] > 1 &&
                    ` · ${TIERS[state.tiers[id] - 1].name}`}
                </small>
                {state.mastery?.[id]?.length > 0 && (
                  <span className="mastery-badges">
                    {state.mastery[id].map((mark) => MARKS[mark]).join(" · ")}
                  </span>
                )}
              </button>
            ))}
          <div
            className="panel town-detail"
            style={{ order: Object.keys(TOWNS).indexOf(chosen) * 2 + 1 }}
          >
            <div>
              <h3>{TOWNS[chosen].name}</h3>
              <p>
                {TOWNS[chosen].nights} nights · {TOWNS[chosen].reward} Embers
                for the beacon.
                {TOWNS[chosen].twist && ` ${TOWNS[chosen].twist}`}
                {state.records[chosen] > TOWNS[chosen].nights &&
                  ` Your longest watch here: ${state.records[chosen]} nights.`}
              </p>
            </div>
            {limit > 0 && (
              <fieldset className="tier-choice">
                <legend>How the story is told</legend>
                {TIERS.slice(0, known ? TIERS.length : limit + 1).map(
                  (def, i) => (
                    <label
                      key={def.name}
                      className={`${tier === i ? "chosen" : ""} ${i > limit ? "locked" : ""}`}
                    >
                      <input
                        type="radio"
                        name="tier"
                        checked={tier === i}
                        disabled={i > limit}
                        onChange={() => setTier(i)}
                      />
                      <strong>
                        {def.name}
                        {state.tiers[chosen] > i ? " ✓" : ""}
                      </strong>
                      <span>
                        {i > limit
                          ? `Save this town on “${TIERS[i - 1].name}” first.`
                          : def.detail}
                      </span>
                      {def.bonus > 1 && <small>{def.bonus}× Embers</small>}
                    </label>
                  ),
                )}
              </fieldset>
            )}
            {known && (
              <fieldset className="oath-choice">
                <legend>Swear an oath, for a quarter more Embers</legend>
                <div>
                  {[
                    ["standard", { name: "None" }],
                    ...Object.entries(OATHS),
                  ].map(([id, def]) => (
                    <label key={id} className={sworn === id ? "chosen" : ""}>
                      <input
                        type="radio"
                        name="oath"
                        checked={sworn === id}
                        onChange={() => setOath(id)}
                      />
                      {def.name}
                      {state.mastery?.[chosen]?.includes(id) ? " ✓" : ""}
                    </label>
                  ))}
                </div>
                <p>{OATHS[sworn]?.detail || "Defend it any way you like."}</p>
              </fieldset>
            )}
            <div className="town-actions">
              <button
                className="primary"
                onClick={() => begin(chosen, { tier, challenge: sworn })}
              >
                Visit {TOWNS[chosen].name} →
              </button>
              {tier === 0 && struggled(state, chosen) && (
                <button
                  title="Every enemy has a quarter less health, and you light one more flare a night. No deeds or marks."
                  onClick={() => begin(chosen, { challenge: GENTLE })}
                >
                  Tell it more gently
                </button>
              )}
              {known && (
                <>
                  <button
                    onClick={() => begin(chosen, { tier, endless: true })}
                  >
                    Endless watch
                    {longestWatch(state, chosen) > 0 &&
                      ` · best ${longestWatch(state, chosen)}`}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
      {roadOpen(state) && !state.road && (
        <Road state={state} onSetOut={onSetOut} />
      )}
      {settled && <Daily state={state} begin={begin} />}
      {(state.history.length > 0 || state.embers > 0 || state.legacy) && (
        <section className="panel loadouts">
          <div className="section-heading">
            <h2>What you carry forward</h2>
            <span>Choose freely between vigils</span>
          </div>
          <div className="kit-grid">
            {kits.map(([id, kit]) => (
              <button
                key={id}
                className={`kit ${state.kit === id ? "chosen" : ""}`}
                aria-pressed={state.kit === id}
                disabled={
                  !state.unlocked.includes(id) && state.embers < kit.cost
                }
                onClick={() =>
                  act({
                    type: state.unlocked.includes(id) ? "kit" : "unlock",
                    id,
                  })
                }
              >
                <Keepsake id={id} />
                <strong>
                  {kit.name}
                  {state.kit === id ? " ✓" : ""}
                </strong>
                <span>{kit.detail}</span>
                <small>
                  {state.unlocked.includes(id)
                    ? "Ready to carry"
                    : `${kit.cost} Embers · unlock permanently`}
                </small>
              </button>
            ))}
          </div>
          {settled && <Mantel state={state} act={act} />}
          {saved.length > 1 && <Salts state={state} act={act} />}
          {saved.length > 1 && <Pegs state={state} act={act} />}
        </section>
      )}
      {state.history.length > 0 && <WatchBook state={state} />}
      {state.legacy && (
        <p className="legacy-note">
          Your earlier vigils are remembered: best {state.legacy.bestNights}{" "}
          nights. Your Embers remain, and previous foundation, Warden and choir
          upgrades unlock their matching starting kits.
        </p>
      )}
      {state.history.length > 0 && (
        <details className="history panel">
          <summary>
            The village chronicle · {state.history.length} recent{" "}
            {state.history.length === 1 ? "vigil" : "vigils"}
          </summary>
          {[...state.history]
            .reverse()
            .slice(0, 8)
            .map((h, i) => (
              <div key={i}>
                <span>
                  <i aria-hidden="true">{h.outcome === "won" ? "☀" : "✧"}</i>
                  {TOWNS[h.town].name}
                  {h.tier > 0 &&
                    TIERS[h.tier] &&
                    ` · ${TIERS[h.tier].name}`} ·{" "}
                  {h.outcome === "won"
                    ? "saved"
                    : `${h.nights} ${h.nights === 1 ? "night" : "nights"} held`}
                </span>
                <strong>+{h.embers} Embers</strong>
              </div>
            ))}
        </details>
      )}
    </>
  );
}

function Daily({ state, begin }) {
  const vigil = dailyVigil(state);
  const tries = state.history.filter(
    (h) => h.seed === vigil.seed && h.town === vigil.town,
  );
  const won = tries.some((h) => h.outcome === "won");
  const best = Math.max(0, ...tries.map((h) => h.nights));
  return (
    <section className="panel daily" aria-label="Today’s vigil">
      <div>
        <span className="eyebrow">TODAY’S VIGIL</span>
        <h3>
          {TOWNS[vigil.town].name} · {TIERS[vigil.tier].name}
        </h3>
        <p>
          New roads and callers every day, and two things lent to you until
          tomorrow.
          {won
            ? " You have saved it today."
            : best
              ? ` Your best today: ${best} ${best === 1 ? "night" : "nights"}.`
              : ""}
        </p>
        <Loan loan={vigil.loan} label="Lent to you today" />
        <ol className="week" aria-label="The last seven days">
          {weekOfVigils(state).map(({ day, nights, tried, saved }) => {
            const result = saved
              ? "saved"
              : tried
                ? `${nights} ${nights === 1 ? "night" : "nights"} held`
                : "not lit";
            const name = day.toLocaleDateString(undefined, { weekday: "long" });
            return (
              <li
                key={+day}
                className={saved ? "saved" : tried ? "tried" : ""}
                title={`${name}: ${result}`}
              >
                <svg viewBox="0 0 20 28" aria-hidden="true">
                  <path d="M10 2q9 11 7 18-3 6-7 6t-7-6Q1 13 10 2z" />
                  <path
                    className="core"
                    d="M10 13q5 6 3 10-3 2-6 0-2-4 3-10z"
                  />
                </svg>
                <span aria-hidden="true">{name.slice(0, 2)}</span>
                <span className="sr-only">
                  {name}, {result}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <button
        onClick={() =>
          begin(vigil.town, {
            tier: vigil.tier,
            seed: vigil.seed,
            loan: vigil.loan,
          })
        }
      >
        {won ? "Hold it again" : "Take today’s watch"} →
      </button>
    </section>
  );
}

function WatchBook({ state }) {
  const known = Object.keys(ENEMIES).filter((id) => state.book[id]);
  const signed = WAYFARERS.filter(({ name }) => state.guestbook[name]);
  return (
    <section className="panel watch-book">
      <details>
        <summary>
          The watch book · {state.deeds.length} of {Object.keys(DEEDS).length}{" "}
          deeds · {known.length} of {Object.keys(ENEMIES).length} creatures
          {signed.length > 0 &&
            ` · ${signed.length} of ${WAYFARERS.length} guests`}
        </summary>
        <h3>Deeds</h3>
        <ul className="deeds">
          {Object.entries(DEEDS).map(([id, deed]) => (
            <li key={id} className={state.deeds.includes(id) ? "done" : ""}>
              <strong>
                {state.deeds.includes(id) ? "★" : "☆"} {deed.name}
              </strong>
              <span>{deed.detail}</span>
              <small>{deed.embers} Embers</small>
            </li>
          ))}
        </ul>
        <h3>What walks at night</h3>
        <ul className="bestiary">
          {/* The crowned ones last, in the order the story meets them. */}
          {Object.entries(ENEMIES)
            .sort(([, a], [, b]) => Boolean(a.boss) - Boolean(b.boss))
            .map(([id, enemy]) => (
              <li key={id} className={state.book[id] ? "" : "unmet"}>
                <EnemyIcon type={id} dark={!state.book[id]} />
                <span>
                  <strong>{state.book[id] ? enemy.name : "Not yet met"}</strong>
                  {state.book[id] ? enemy.description : "Something out there."}
                  {state.book[id] > 0 && (
                    <small>{state.book[id]} banished</small>
                  )}
                </span>
              </li>
            ))}
        </ul>
        {(signed.length > 0 || state.wins.meadow) && (
          <>
            <h3>The guest book</h3>
            <ul className="guest-book">
              {WAYFARERS.map(({ name, who, stayed }) => {
                const times = state.guestbook[name];
                return (
                  <li key={name} className={times ? "" : "unmet"}>
                    <GuestIcon name={name} dark={!times} />
                    <span>
                      <strong>{times ? name : "An empty bed"}</strong>
                      {times ? (
                        <>
                          <em>{who[0].toUpperCase() + who.slice(1)}.</em>{" "}
                          {stayed}
                          {times > 1 && <small>Brought in {times} times</small>}
                        </>
                      ) : (
                        "Somebody is still on the road."
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </details>
    </section>
  );
}

function Salts({ state, act }) {
  return (
    <div className="mantel">
      <div className="section-heading">
        <h3>Salts for the fire</h3>
        <span>Only for the look of it</span>
      </div>
      <div className="salts">
        {Object.entries(FIRES).map(([id, { name, cost }]) => {
          const owned = state.fires.includes(id);
          return (
            <button
              key={id}
              aria-pressed={state.fire === id}
              disabled={!owned && state.embers < cost}
              onClick={() => act({ type: "fire", id })}
            >
              <i style={{ background: flameColor(id) }} aria-hidden="true" />
              <strong>{name}</strong>
              <small>
                {state.fire === id
                  ? "Burning"
                  : owned
                    ? "Yours"
                    : `${cost} Embers`}
              </small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CloakIcon({ id }) {
  const mount = useCallback(
    (canvas) => {
      if (!canvas) return;
      canvas.width = 104;
      canvas.height = 120;
      const ctx = canvas.getContext("2d");
      ctx.translate(52, 80);
      ctx.scale(2, 2);
      drawWarden(ctx, -1, 0, 0, id);
    },
    [id],
  );
  return <canvas className="cloak-icon" ref={mount} aria-hidden="true" />;
}
function Pegs({ state, act }) {
  return (
    <div className="mantel">
      <div className="section-heading">
        <h3>The peg by the door</h3>
        <span>Cloaks for the Warden, only for the look of it</span>
      </div>
      <div className="salts pegs">
        {Object.entries(CLOAKS).map(([id, { name, cost }]) => {
          const owned = state.cloaks.includes(id);
          return (
            <button
              key={id}
              aria-pressed={state.cloak === id}
              disabled={!owned && state.embers < cost}
              onClick={() => act({ type: "cloak", id })}
            >
              <CloakIcon id={id} />
              <strong>{name}</strong>
              <small>
                {state.cloak === id
                  ? "Worn"
                  : owned
                    ? "Yours"
                    : `${cost} Embers`}
              </small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Mantel({ state, act }) {
  return (
    <div className="mantel">
      <div className="section-heading">
        <h3>The mantel</h3>
        <span>
          {state.shelf.length} of {state.shelfSize}{" "}
          {state.shelfSize === 1 ? "place" : "places"} filled
        </span>
      </div>
      <p>
        Keepsakes are yours for good. What stands on the mantel comes with you
        on the next vigil.
      </p>
      <Fireplace
        shelf={state.shelf}
        places={state.shelfSize}
        flame={flameColor(state.fire)}
      />
      <div className="kit-grid">
        {Object.entries(KEEPSAKES)
          .filter(
            ([id, item]) =>
              !item.road || roadOpen(state) || state.keepsakes.includes(id),
          )
          .map(([id, item]) => {
            const owned = state.keepsakes.includes(id),
              shown = state.shelf.includes(id);
            return (
              <button
                key={id}
                className={`kit ${shown ? "chosen" : ""}`}
                aria-pressed={shown}
                disabled={!owned && (item.road || state.embers < item.cost)}
                onClick={() =>
                  act({ type: owned ? "display" : "keepsake", id })
                }
              >
                <Keepsake id={id} />
                <strong>
                  {item.name}
                  {shown ? " ✓" : ""}
                </strong>
                <span>{item.detail}</span>
                <small>
                  {shown
                    ? "On the mantel"
                    : owned
                      ? "Yours · set on the mantel"
                      : item.road
                        ? "Waits at the end of the long road"
                        : `${item.cost} Embers`}
                </small>
              </button>
            );
          })}
        {state.shelfSize < 2 && (
          <button
            className="kit"
            disabled={state.embers < SHELF_COST}
            onClick={() => act({ type: "shelf" })}
          >
            <Keepsake id="shelf" />
            <strong>A longer mantel</strong>
            <span>Room for a second keepsake on every vigil.</span>
            <small>{SHELF_COST} Embers</small>
          </button>
        )}
      </div>
    </div>
  );
}
