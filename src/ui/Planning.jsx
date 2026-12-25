import { useState } from "react";
import { Sigil } from "./art/Sigil.jsx";
import { Visitor } from "./art/Visitor.jsx";
import {
  answers,
  climb,
  healthOf,
  currentEncounter,
  farmIncome,
  plotIncome,
  craftCost,
  hasFutureDawn,
  skyOf,
  maxHp,
  moveCost,
  repairCost,
  storied,
  traveller,
  worn,
} from "../engine/campaign.js";
import {
  AIMS,
  CRAFT,
  counted,
  BLESSINGS,
  BOX,
  RANKS,
  wardenRank,
  SKIES,
  nameSky,
  BUILDINGS,
  ENEMIES,
  KITS,
  TOWNS,
  mapLanes,
  VISITORS,
  buildable,
  newcomer,
  buildCost,
} from "../engine/content.js";
import { NEIGHBORS, friendsOf, neighborsOf } from "../engine/neighbors.js";
import { nightsOf } from "../engine/road.js";
import { WAYFARER } from "../engine/wayfarers.js";
import { plainTower } from "./guidance.js";
import { BuildingIcon } from "./BuildingIcon.jsx";
import { GuestIcon } from "./GuestIcon.jsx";
import { EnemyIcon } from "./EnemyIcon.jsx";
function Friends({ list }) {
  if (!list.length) return null;
  return (
    <details className="friends">
      <summary>
        Gets on with a{" "}
        {list.map((f) => BUILDINGS[f.friend].name.toLowerCase()).join(" or a ")}{" "}
        next door
      </summary>
      {list.map((f) => (
        <p key={f.id}>
          <strong>{f.name}.</strong> {f.detail}
        </p>
      ))}
    </details>
  );
}
// Spelled out where there is room. Elsewhere it waits to be asked, so that it
// does not push the buildings off the screen.
function Stranger({ kind = "", alone, brief, icon, when, title, text }) {
  const [open] = useState(
    () =>
      !brief &&
      !globalThis.matchMedia?.(
        alone
          ? "(max-width: 760px)"
          : "(max-width: 760px), (max-height: 900px)",
      ).matches,
  );
  return (
    <details className={`stranger ${kind}`} open={open}>
      <summary>
        {icon}
        <span>
          <small>{when}</small> <strong>{title}</strong>
        </span>
      </summary>
      <p>{text}</p>
    </details>
  );
}

export function Planning({
  r,
  guide,
  lesson,
  card,
  setCard,
  pending,
  setPending,
  setPreview,
  moving,
  setMoving,
  selected,
  setSelected,
  b,
  act,
  onSlot,
  book = null,
  guestbook = null,
  fresh = false,
}) {
  const dawns = r.scenario
    ? 0
    : r.endless
      ? null
      : Math.max(0, nightsOf(r) - r.night);
  const damaged = r.slots
    .filter((s) => s.building && s.building.hp < maxHp(s.building, r))
    .sort(
      (a, b) =>
        a.building.hp / maxHp(a.building, r) -
        b.building.hp / maxHp(b.building, r),
    );
  const breach = (r.incidents || [])
    .filter((e) => e.type === "heart" && e.night === r.completed)
    .at(-1);
  const breachSlot =
    breach && r.slots.find((s) => s.lane === breach.lane && s.index === 0);
  // Creatures this player has not faced before get a proper introduction.
  const strangers = book
    ? [...new Set(r.wave.map((e) => e.type))].filter(
        (type) => !book[type] && !r.felled?.[type],
      )
    : [];
  const due = worn(r);
  const spot = r.slots.find((s) => s.id === selected);
  const beside = b ? neighborsOf(r, spot) : [];
  const guest = traveller(r);
  const known =
    guest && (guestbook?.[guest.name] || r.guests?.includes(guest.name));
  const plain = guide ? plainTower(r) : null;
  const best = r.visitor === "smith" ? storied(r) : null;
  const news = book && r.night === 1 && fresh && newcomer(r.town);
  const farm = b?.type === "farm" ? b : { type: "farm" };
  const strays = r.wave.filter((e) => e.stray);
  const sky = r.rules >= 5 && nameSky(r.town, SKIES[skyOf(r)]);
  const income = farmIncome(farm, r.kit);
  return (
    <>
      {r.night === 1 && !r.scenario && r.rules >= 5 && !lesson && (
        <p className="town-intro">{TOWNS[r.town].intro}</p>
      )}
      {r.offers.length > 0 && (
        <section className="panel blessings">
          {BLESSINGS[r.offers[0]].teaching ? (
            <>
              <h2>The Warden has learned something</h2>
              <p>
                He is{" "}
                {RANKS[wardenRank(r.stats.wardenKills)].name.replace(
                  " Warden",
                  "",
                )}{" "}
                now. Choose what he carries into the dark.
              </p>
            </>
          ) : (
            <>
              <h2>A gift of the dawn</h2>
              <p>
                Choose one blessing for the rest of this{" "}
                {r.road ? "road" : "vigil"}.
              </p>
            </>
          )}
          {r.offers.map((id) => (
            <button
              key={id}
              className="gift"
              onClick={() => act({ type: "blessing", id })}
            >
              <Sigil id={id} />
              <strong>{BLESSINGS[id].name}</strong>
              <span>{BLESSINGS[id].detail}</span>
            </button>
          ))}
        </section>
      )}
      {r.visitor && (
        <section className="panel blessings visitor">
          <header>
            <Visitor id={r.visitor} />
            <h2>{VISITORS[r.visitor].name}</h2>
            <p>{VISITORS[r.visitor].text}</p>
          </header>
          {answers(r)
            .map((id) => [id, VISITORS[r.visitor].options[id]])
            .map(([id, option]) => (
              <button
                key={id}
                disabled={r.glow < (option.cost || 0)}
                onClick={() => act({ type: "visitor", id })}
              >
                <strong>{option.name}</strong>
                <span>
                  {option.detail}
                  {id === "temper" && best && (
                    <>
                      {" "}
                      That is{" "}
                      {best.building.name ||
                        `the ${BUILDINGS[best.building.type].branches[best.building.branch].name}`}{" "}
                      on {mapLanes(r.town)[best.lane].name}.
                    </>
                  )}
                </span>
              </button>
            ))}
          <small>
            {["crow", "goat"].includes(r.visitor) ? "It leaves" : "They leave"}{" "}
            at dusk if you say nothing.
          </small>
        </section>
      )}
      {r.tonight?.box && !r.scenario && (
        <p className="dawn-summary box-note" role="status">
          In the box: {BOX[r.tonight.box]}
        </p>
      )}
      {(news || strangers.length > 0) && (
        <div className="strangers">
          {news && (
            <Stranger
              kind="newcomer"
              alone={!strangers.length}
              icon={<BuildingIcon type={news} />}
              when="New here"
              title={BUILDINGS[news].name}
              text={BUILDINGS[news].description}
            />
          )}
          {strangers.map((type) => (
            <Stranger
              key={type}
              alone={!news && strangers.length === 1}
              icon={<EnemyIcon type={type} />}
              when="New tonight"
              title={ENEMIES[type].name}
              text={ENEMIES[type].description}
            />
          ))}
        </div>
      )}
      {guest && (
        <Stranger
          kind="traveller"
          alone
          // Said in full once, on a morning with nothing else to read.
          brief={
            r.guests?.length > 0 ||
            r.night > 4 ||
            strangers.length > 0 ||
            Boolean(news || r.visitor)
          }
          icon={<GuestIcon name={guest.name} />}
          when={`On ${mapLanes(r.town)[guest.lane].name} tonight${
            known
              ? " · an old friend"
              : Object.keys(guestbook || {}).length
                ? " · a new face"
                : ""
          }`}
          title={`${guest.name}, ${guest.who}`}
          text={`They are walking for your light. An enemy that gets close will frighten them away, unless the Warden is beside them. At the fire they share ${WAYFARER.glow} Glow.`}
        />
      )}
      {r.dawnReport && (
        <p className="dawn-summary" role="status">
          Dawn paid {r.dawnReport.income} Glow · {r.dawnReport.kills} banished ·{" "}
          {r.dawnReport.lost
            ? `${r.dawnReport.lost} ${r.dawnReport.lost === 1 ? "building" : "buildings"} lost`
            : "every building held"}
          {r.dawnReport.guest &&
            ` · ${r.dawnReport.guest.name} ${r.dawnReport.guest.home ? "came in" : "went another way"}`}
          {r.dawnReport.damage > 0 &&
            ` · ${r.dawnReport.damage} Hearth damage. Dawn & story shows the breach.`}
        </p>
      )}
      {r.dawnReport &&
        (breachSlot || damaged.length > 0 || r.ruins?.length > 0) && (
          <div className="dawn-summary recovery-advice">
            {due.length > 1 && (
              <button className="tend" onClick={() => act({ type: "tend" })}>
                Repair the {due.length} most worn buildings{" "}
                <strong>✦ {due.length * repairCost(r)}</strong>
              </button>
            )}
            {breachSlot && (
              <button
                className="breach-advice"
                onClick={() => {
                  setSelected(breachSlot.building ? breachSlot.id : null);
                  setCard(breachSlot.building ? null : "wall");
                  setPreview(breachSlot.id);
                }}
              >
                {mapLanes(r.town)[breach.lane].name} breached:{" "}
                {breachSlot.building
                  ? "inspect your front defense"
                  : "add a wall at the entrance"}
                . Back it with a tower or the Warden.
              </button>
            )}
            {!breachSlot && damaged[0] && (
              <button
                onClick={() => {
                  setSelected(damaged[0].id);
                  setCard(null);
                }}
              >
                {mapLanes(r.town)[damaged[0].lane].name}: inspect your weakest{" "}
                {BUILDINGS[damaged[0].building.type].name.toLowerCase()} ·{" "}
                {Math.ceil(damaged[0].building.hp)} health
              </button>
            )}
            {r.ruins?.length > 0 && (
              <span>
                {r.ruins.length} ruined{" "}
                {r.ruins.length === 1 ? "plot" : "plots"} can be rebuilt.
                Protect exposed gardens from Skitters.
              </span>
            )}
          </div>
        )}
      {plain && r.glow >= 24 && !r.visitor && !strangers.length && (
        <div className="dawn-summary recovery-advice">
          <button
            onClick={() => {
              setSelected(plain.id);
              setCard(null);
            }}
          >
            Nothing here is specialized yet, and one improved tower does the
            work of two. Start with the one on{" "}
            {mapLanes(r.town)[plain.lane].name} →
          </button>
        </div>
      )}
      {r.night === 1 && r.kit !== "keeper" && (
        <p className="kit-summary">
          {KITS[r.kit].name}: {KITS[r.kit].detail}
        </p>
      )}
      {b && (
        <section className="panel inspector">
          <div className="section-heading">
            <h2>{b.name || BUILDINGS[b.type].name}</h2>
            <button
              onClick={() => setSelected(null)}
              aria-label="Close building details"
            >
              ×
            </button>
          </div>
          <p>{BUILDINGS[b.type].description}</p>
          <div className="inspection-stats">
            <span>
              {Math.ceil(b.hp)} / {maxHp(b, r)} health
            </span>
            {b.kills > 0 && <span>{b.kills} banished</span>}
            {b.type === "wall" && b.borne > 0 && (
              <span>{b.borne} harm borne</span>
            )}
            {b.type === "farm" && (
              <span>+{plotIncome(r, spot)} Glow at dawn</span>
            )}
          </div>
          {b.type === "farm" && (
            <p className="economic-advice">
              {dawns === null
                ? "Pays while the watch continues."
                : `${dawns} paying dawns remain: up to ${dawns * income} Glow if this farm survives.`}{" "}
              {r.slots.find((s) => s.id === selected)?.progress < 0.3
                ? "This is an exposed garden. Commit your Warden before the raid arrives."
                : "A wall farther out on this road can stop approaching raiders."}
            </p>
          )}
          {b.branch ? (
            <p className="specialization">
              ✧ {BUILDINGS[b.type].branches[b.branch].name}
              <br />
              {BUILDINGS[b.type].branches[b.branch].detail}
              {b.craft > 0 && (
                <span className="craft-pips">
                  {"★".repeat(b.craft)}
                  <span className="sr-only">
                    Fine work, level {b.craft} of {CRAFT.levels}
                  </span>
                </span>
              )}
            </p>
          ) : (
            <div className="upgrade-list">
              {Object.entries(BUILDINGS[b.type].branches).map(
                ([id, branch]) => (
                  <button
                    key={id}
                    disabled={
                      r.glow < branch.cost ||
                      (b.type === "farm" && !hasFutureDawn(r))
                    }
                    onClick={() =>
                      act({
                        type: "upgrade",
                        slot: selected,
                        branch: id,
                      })
                    }
                  >
                    <strong>
                      {branch.name} <em>✦ {branch.cost}</em>
                    </strong>
                    <span>{branch.detail}</span>
                  </button>
                ),
              )}
            </div>
          )}
          {r.rules >= 5 && craftCost(b) > 0 && (
            <div className="upgrade-list">
              <button
                disabled={
                  r.glow < craftCost(b) ||
                  (b.type === "farm" && !hasFutureDawn(r))
                }
                onClick={() => act({ type: "craft", slot: selected })}
              >
                <strong>
                  Finer work{" "}
                  {"I"
                    .repeat((b.craft || 0) + 1)
                    .replace("IIIII", "V")
                    .replace("IIII", "IV")}{" "}
                  <em>✦ {craftCost(b)}</em>
                </strong>
                <span>{CRAFT[b.type].detail}</span>
              </button>
            </div>
          )}
          {b.type === "tower" && r.rules >= 5 && (
            <fieldset className="aim-choice">
              <legend>Shoots first at</legend>
              {Object.entries(AIMS).map(([id, aim]) => (
                <button
                  key={id}
                  title={aim.detail}
                  aria-pressed={(b.aim || "first") === id}
                  onClick={() => act({ type: "aim", slot: selected, aim: id })}
                >
                  {aim.name}
                </button>
              ))}
              <small>{AIMS[b.aim || "first"].detail}</small>
            </fieldset>
          )}
          {beside.length > 0 ? (
            <ul className="friends">
              {[...new Set(beside.map((n) => n.id))].map((id) => (
                <li key={id}>
                  <strong>{NEIGHBORS[id].name}.</strong> {NEIGHBORS[id].detail}
                </li>
              ))}
            </ul>
          ) : (
            <Friends list={friendsOf(r, b.type)} />
          )}
          <div className="button-row">
            <button
              disabled={
                r.challenge === "no-repairs" ||
                b.hp >= maxHp(b, r) ||
                r.glow < repairCost(r)
              }
              onClick={() => act({ type: "repair", slot: selected })}
            >
              Repair · {repairCost(r)} Glow
            </button>
            <button
              disabled={r.glow < moveCost(r)}
              onClick={() => {
                setMoving(selected);
                setCard(null);
              }}
            >
              Move · {moveCost(r) || "free"}
            </button>
            <button
              onClick={() => {
                act({ type: "sell", slot: selected });
                setSelected(null);
              }}
            >
              Salvage · +{Math.floor(BUILDINGS[b.type].cost / 2)}
            </button>
          </div>
        </section>
      )}
      <section className="panel build-panel">
        <div className="section-heading">
          <h2>Make your stand</h2>
          <span>No clock. Take your time.</span>
        </div>
        {pending &&
          card === pending.building &&
          r.slots.find((s) => s.id === pending.slot && !s.building) && (
            <div className="placement-confirm" role="status">
              <strong>
                {BUILDINGS[card].name} · {buildCost(card, r.kit, r.rules || 2)}{" "}
                Glow
              </strong>
              <span>
                {
                  mapLanes(r.town)[
                    r.slots.find((s) => s.id === pending.slot).lane
                  ].name
                }{" "}
                · plot {r.slots.find((s) => s.id === pending.slot).index + 1}
              </span>
              <div className="button-row">
                <button
                  className="primary"
                  onClick={() =>
                    onSlot(r.slots.find((s) => s.id === pending.slot))
                  }
                >
                  Build here
                </button>
                <button
                  onClick={() => {
                    setPending(null);
                    setPreview(null);
                  }}
                >
                  Cancel placement
                </button>
              </div>
            </div>
          )}
        <div className="build-grid">
          {buildable(r)
            .filter(
              (id) =>
                !(
                  guide &&
                  r.town === "first" &&
                  r.night === 1 &&
                  ["farm", "tower", "lantern"].includes(id)
                ),
            )
            .map((id, index) => (
              <button
                key={id}
                title={`${BUILDINGS[id].description} Key ${index + 1}.`}
                className={`build-card ${card === id ? "chosen" : ""} ${lesson?.card === id ? "recommended" : ""}`}
                disabled={
                  r.glow < buildCost(id, r.kit, r.rules || 2) ||
                  (id === "farm" && !hasFutureDawn(r))
                }
                onClick={() => {
                  setPending(null);
                  setCard(card === id ? null : id);
                  setMoving(null);
                  setSelected(null);
                }}
              >
                <BuildingIcon type={id} />
                <strong>{BUILDINGS[id].name}</strong>
                <span>
                  ✦ {buildCost(id, r.kit, r.rules || 2)}
                  {id === "farm" && !hasFutureDawn(r)
                    ? " · no dawn left to pay it"
                    : r.glow < buildCost(id, r.kit, r.rules || 2) &&
                      ` · ${buildCost(id, r.kit, r.rules || 2) - r.glow} short`}
                </span>
              </button>
            ))}
        </div>
        {card === "farm" && (
          <p className="economic-advice">
            +{income} Glow per surviving dawn. Recovers its{" "}
            {buildCost("farm", r.kit, r.rules || 2)} Glow cost after{" "}
            {Math.ceil(buildCost("farm", r.kit, r.rules || 2) / income)} dawns.{" "}
            {dawns === null
              ? "Endless income while it stands."
              : `${dawns} paying dawns remain: up to ${dawns * income} Glow.`}{" "}
            Skitters leave the road to raid farms before the next wall.
          </p>
        )}
        {(card || moving) && (
          <Friends
            list={friendsOf(
              r,
              card || r.slots.find((s) => s.id === moving)?.building?.type,
            )}
          />
        )}
        <p className="card-description">
          {card
            ? `${BUILDINGS[card].description} Choose an empty plot on the map.`
            : moving
              ? `Choose an empty plot. Moving ${moveCost(r) ? `costs ${moveCost(r)} Glow` : "is free"}.`
              : !hasFutureDawn(r)
                ? "Final night: invest in defense. New farms and farm upgrades cannot pay off before victory."
                : "Choose a building, then a plot. Select an existing building to improve it."}
        </p>
      </section>
      <section className="panel forecast">
        <div className="section-heading">
          <h2>Tonight’s approach</h2>
          <span>Night {r.night}</span>
        </div>
        {mapLanes(r.town).map((lane) => {
          const enemies = r.wave.filter((e) => e.lane === lane.id);
          const types = [...new Set(enemies.map((e) => e.type))];
          return (
            <div key={lane.id} className="forecast-road">
              <strong>{lane.name}</strong>
              <span>
                {!enemies.length && "Quiet tonight"}
                {types.map((type) => (
                  <span className="forecast-enemy" key={type}>
                    <EnemyIcon type={type} />
                    {counted(
                      enemies.filter((e) => e.type === type).length,
                      type,
                    )}
                  </span>
                ))}
              </span>
            </div>
          );
        })}
        {strays.length > 0 && (
          <p className="stray-note">
            Not in the old story: {counted(strays.length, strays[0].type)} on{" "}
            {mapLanes(r.town)[strays[0].lane].name}.
          </p>
        )}
        {climb(r) >= 0.05 && (
          <p className="heavier">
            The dark comes {Math.round(climb(r) * 100)}% heavier than on the
            first night.
          </p>
        )}
        {sky && (
          <p className={`sky-note ${skyOf(r)}`}>
            <i aria-hidden="true">{sky.icon}</i>
            <span>
              <strong>{sky.name}.</strong> {sky.detail}
            </span>
          </p>
        )}
        {r.rules >= 4 && (
          <p className="encounter-advice">
            {r.scenario?.lesson || currentEncounter(r).lesson}
          </p>
        )}
        {r.rules >= 5 && !r.scenario && TOWNS[r.town].twist && (
          <p className="town-twist">{TOWNS[r.town].twist}</p>
        )}
        <details>
          <summary>Know the enemy</summary>
          {[...new Set(r.wave.map((e) => e.type))].map((type) => (
            <p key={type} className="enemy-note">
              <EnemyIcon type={type} />
              <span>
                <strong>{ENEMIES[type].name}:</strong>{" "}
                {ENEMIES[type].description}{" "}
                <em>{healthOf(r, type)} health tonight.</em>
              </span>
            </p>
          ))}
        </details>
      </section>
    </>
  );
}
