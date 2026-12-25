import { useEffect, useRef, useState } from "react";
import { STORY, TOWNS } from "../engine/content.js";
import { HeroScene } from "./Scenes.jsx";
import { soundEvent } from "./score.js";

const NAMES = STORY.map((id) => TOWNS[id].name);
const PACE = 1500;

// Played once, when the sixth beacon is first carried home, and again on request.
export function Ending({ state, motion, onClose }) {
  const [lit, setLit] = useState(motion ? 0 : NAMES.length);
  const button = useRef(null);
  const done = lit >= NAMES.length;
  useEffect(() => {
    if (done) {
      soundEvent({ type: "won" });
      button.current?.focus();
      return;
    }
    const timer = setTimeout(() => {
      soundEvent({ type: "blessing" });
      setLit(lit + 1);
    }, PACE);
    return () => clearTimeout(timer);
  }, [lit, done]);
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
      // Nothing behind the ending should hear the keyboard.
      if (event.key === "Tab") event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const sum = (record) =>
    Object.values(record || {}).reduce((a, b) => a + b, 0);
  const banished = sum(state.book),
    saved = sum(state.wins);
  return (
    <div
      className={`ending ${done ? "done" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ending-title"
      onClick={() => setLit(NAMES.length)}
    >
      <HeroScene
        saved={lit}
        motion={motion}
        guests={Object.keys(state.guestbook).join("|")}
        dog
        cloak={state.cloak}
      />
      <ol aria-label="Beacons lit">
        {NAMES.map((name, i) => (
          <li key={name} className={i < lit ? "lit" : ""}>
            {name}
          </li>
        ))}
      </ol>
      <div className="ending-words">
        <h2 id="ending-title">Every beacon is burning.</h2>
        <p>
          Six fires, and a road between each of them that anyone can walk after
          dark. The dark will be back. So will you.
          {!state.wins.shore &&
            " And far out past the last map, a seventh light is burning that nobody lit."}
        </p>
        <p className="ending-count">
          {saved} {saved === 1 ? "village" : "villages"} saved
          {banished > 0 && ` · ${banished.toLocaleString()} shadows banished`}
        </p>
        <button
          ref={button}
          className="primary"
          disabled={!done}
          onClick={(event) => {
            event.stopPropagation();
            onClose();
          }}
        >
          Sit by the fire a while →
        </button>
      </div>
    </div>
  );
}
