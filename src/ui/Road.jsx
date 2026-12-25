import { useState } from "react";
import { BLESSINGS, ENEMIES, KITS, TOWNS } from "../engine/content.js";
import {
  BOONS,
  LEGS,
  LEG_NIGHTS,
  SEASONS,
  crownsOf,
  forks,
  latestSeason,
  restOf,
  seasonOf,
} from "../engine/road.js";
import { EnemyIcon } from "./EnemyIcon.jsx";
import { TownScene } from "./Scenes.jsx";
import { Sigil } from "./art/Sigil.jsx";

const STOPS = [
  [96, 122],
  [232, 82],
  [378, 116],
  [520, 70],
  [664, 98],
];
const WAY =
  "M-20 150C30 150 50 126 96 122S180 88 232 82s96 36 146 34 86-42 142-46 96 30 144 28 80-20 120-40";

// Far hills, near ground, and whatever is coming down.
const LOOKS = [
  { far: "#1a3735", near: "#1f3d31" },
  { far: "#43352a", near: "#4a3a26", falls: "#d98a45" },
  { far: "#33464f", near: "#4d626a", falls: "#e9f1f2" },
  { far: "#5d717d", near: "#8398a3", falls: "#f6fbff", thick: true },
];
/** The way so far: a light in every town held, and the keeper at the next. */
function Map({ road }) {
  const next = STOPS[Math.min(road.leg, LEGS - 1)];
  const look = LOOKS[road.season || 0];
  return (
    <svg
      className="road-map"
      viewBox="0 0 760 176"
      role="img"
      aria-label={`${road.leg} of ${LEGS} towns held`}
    >
      <defs>
        <radialGradient id="road-light">
          <stop offset="0" stopColor="#ffd58a" stopOpacity=".75" />
          <stop offset="1" stopColor="#ffd58a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path fill="#102524" d="M0 0h760v176H0z" />
      <circle cx="704" cy="30" r="13" fill="#e8e6cd" />
      <circle cx="710" cy="27" r="12" fill="#102524" />
      <path
        fill={look.far}
        d="M0 96l70-46 60 34 90-52 84 60 76-40 92 50 80-62 98 58 110-44v122H0z"
      />
      <path fill={look.near} d="M0 128q120-54 240-32t250-20 270 12v88H0z" />
      {look.falls &&
        Array.from({ length: look.thick ? 70 : 34 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 163 + 31) % 760}
            cy={(i * 71 + 17) % 170}
            r={1 + (i % 3) * 0.6}
            fill={look.falls}
            opacity={0.35 + (i % 4) * 0.15}
          />
        ))}
      <path d={WAY} fill="none" stroke="#0c1b1a" strokeWidth="13" />
      <path d={WAY} fill="none" stroke="#8d7a56" strokeWidth="8" />
      {STOPS.map(([x, y], i) => {
        const held = i < road.leg;
        return (
          <g key={x}>
            {held && (
              <circle cx={x} cy={y - 20} r="42" fill="url(#road-light)" />
            )}
            <g fill={held ? "#4d3b2c" : "#13211f"} stroke="#0c1b1a">
              <path d={`M${x - 26} ${y - 8}h16v-11l-8-8-8 8z`} />
              <path d={`M${x + 11} ${y - 8}h16v-11l-8-8-8 8z`} />
            </g>
            <path
              d={`M${x} ${y - 36}q12 14 9 24-4 7-9 7t-9-7q-3-10 9-24z`}
              fill={held ? "#ef8b3c" : "#22302e"}
              stroke={held ? "#ffd58a" : "#4f6058"}
              strokeWidth="1.500"
            />
            {held && (
              <text x={x} y={y + 24} textAnchor="middle">
                {TOWNS[road.walked[i].town].name.replace(/^The /, "")}
              </text>
            )}
          </g>
        );
      })}
      <g transform={`translate(${next[0] - 46} ${next[1] + 14})`}>
        <circle cx="15" cy="-24" r="22" fill="url(#road-light)" />
        <path fill="#2f7d86" stroke="#0c1b1a" d="M-8 0q-3-22 6-28 9 6 7 28z" />
        <path stroke="#7a5636" strokeWidth="2.500" d="M12 0v-26" />
        <circle cx="12" cy="-28" r="4" fill="#fff3c2" />
      </g>
    </svg>
  );
}

export function Road({ state, act, onSetOut, onWalk }) {
  const [leaving, setLeaving] = useState(false);
  const latest = latestSeason(state);
  const [season, setSeason] = useState(latest);
  const { road } = state;
  if (!road)
    return (
      <section className="panel daily road-offer" aria-label="The long road">
        <div>
          <span className="eyebrow">ONE KEEPER, {LEGS} TOWNS</span>
          <h3>The long road</h3>
          <p>
            Hold {LEGS} towns in a row for {LEG_NIGHTS} nights each, choosing
            your way between them. The Hearth’s health, your blessings and the
            Warden’s rank come with you; the buildings stay behind. One fall
            ends it.
            {state.roadBest > 0 &&
              state.roadBest < LEGS &&
              ` Farthest so far: ${state.roadBest} of ${LEGS} towns.`}
          </p>
        </div>
        {latest > 0 && (
          <fieldset className="tier-choice">
            <legend>When to set out</legend>
            {SEASONS.map((def, i) => (
              <label
                key={def.name}
                className={`${season === i ? "chosen" : ""} ${i > latest ? "locked" : ""}`}
              >
                <input
                  type="radio"
                  name="season"
                  checked={season === i}
                  disabled={i > latest}
                  onChange={() => setSeason(i)}
                />
                <strong>
                  {def.name}
                  {state.roadSeasons > i ? " ✓" : ""}
                </strong>
                <span>
                  {i > latest
                    ? `Walk the whole road in ${SEASONS[i - 1].name.toLowerCase()} first.`
                    : def.detail}
                </span>
                {def.bonus > 1 && <small>{def.bonus}× Embers</small>}
              </label>
            ))}
          </fieldset>
        )}
        <button onClick={() => onSetOut(season)}>Set out →</button>
      </section>
    );
  const ways = forks(state);
  return (
    <section className="panel road" aria-label="The long road">
      <div className="section-heading">
        <h2>
          The long road
          {road.season > 0 && ` · ${seasonOf(road).name}`}
        </h2>
        <span>
          {road.leg} of {LEGS} towns held
        </span>
      </div>
      <Map road={road} />
      <div className="road-pack">
        <span>
          ♥ Hearth <strong>{Math.ceil(road.heart)}</strong>
        </span>
        <span>{KITS[road.kit].name}</span>
        {road.embers > 0 && <span>✧ {road.embers} Embers sent home</span>}
        {road.blessings.map((id) => (
          <span key={id} title={BLESSINGS[id].detail}>
            <Sigil id={id} /> {BLESSINGS[id].name}
          </span>
        ))}
      </div>
      <h3>
        {road.leg === 0
          ? "Two roads leave the village."
          : road.leg === LEGS - 1
            ? "One more town. Which?"
            : !restOf(road)
              ? "No time to stop. Which way now?"
              : road.heart < 100
                ? `Rested, and ${restOf(road)} health better for it. Which way now?`
                : "Rested and ready. Which way now?"}
      </h3>
      <div className="road-ways">
        {ways.map((way, i) => (
          <button
            key={way.town}
            className="town-card"
            onClick={() => onWalk(i)}
          >
            <TownScene town={way.town} saved={false} locked={false} />
            <strong>{TOWNS[way.town].name}</strong>
            <span>{TOWNS[way.town].twist}</span>
            <span className="road-crowns">
              {crownsOf(way.town).map((id) => (
                <span key={id}>
                  <EnemyIcon type={id} dark={!state.book[id]} />
                  {state.book[id]
                    ? `The ${ENEMIES[id].name}`
                    : "Something crowned"}
                </span>
              ))}
            </span>
            <span className="road-boon">
              <strong>{BOONS[way.boon].name}</strong> {BOONS[way.boon].detail}
            </span>
          </button>
        ))}
      </div>
      <button
        className="retire"
        onClick={() => {
          if (leaving) act({ type: "turnback" });
          setLeaving(!leaving);
        }}
      >
        {leaving ? "End this road for good?" : "Turn back for home"}
      </button>
    </section>
  );
}
