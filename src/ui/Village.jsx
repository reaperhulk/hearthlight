import { wear } from "./art/cloak.js";
import { buzz } from "./buzz.js";
import { useWakeLock } from "./useWakeLock.js";
import { HeldBlessings } from "./HeldBlessings.jsx";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  advance,
  command,
  dawnIncome,
  currentEncounter,
  hasFutureDawn,
  longestWatch,
  maxHeart,
  beckonGlow,
  beckonSkip,
  reward,
  migrateGame,
  startGame,
  turnBack,
  skyOf,
  gentle,
} from "../engine/campaign.js";
import {
  BLESSINGS,
  BUILDINGS,
  KITS,
  OATHS,
  STORY,
  TOWNS,
  mapLanes,
  TIERS,
  buildable,
  buildCost,
} from "../engine/content.js";
import { LEGS, nightsOf, seasonOf } from "../engine/road.js";
import {
  introduction,
  defeatExplanation,
  pauseForLesson,
  pauseForTip,
  tipFor,
} from "./guidance.js";
import { VillageMap } from "./VillageMap.jsx";
import { Settings } from "./Settings.jsx";
import { Planning } from "./Planning.jsx";
import { BattleControls } from "./BattleControls.jsx";
import { AnimatedNumber } from "./AnimatedNumber.jsx";
import { burn } from "./art/fire.js";
import { dawnLine } from "./dawns.js";
import { Home } from "./Home.jsx";
import { NightHud } from "./NightHud.jsx";
import { Ending } from "./Ending.jsx";
import { useHanded } from "./handed.js";
import { Results } from "./Results.jsx";
import {
  useVillagePersistence,
  load,
  setAside,
} from "./useVillagePersistence.js";
import {
  crowned,
  scoreMood,
  disposeScore,
  setMix,
  setMood,
  soundEvent,
  unlockScore,
  suspendScore,
  wakeScore,
} from "./score.js";

// The design tools are rarely opened, so they load only when they are.
// A page left open across an update asks for a file that has since been
// replaced, and one opened offline may never have had it.
function WorkshopShut({ onClose }) {
  return (
    <section className="crash-panel" role="alert">
      <h1>The workshop is shut.</h1>
      <p>
        It could not be fetched. Hearthlight may have been updated since this
        page was opened, or you may be offline. Your village is safe.
      </p>
      <button className="primary" onClick={() => window.location.reload()}>
        Reload the page
      </button>
      <button onClick={onClose}>Back to the village</button>
    </section>
  );
}
const Workbench = lazy(() =>
  import("./Workbench.jsx").then(
    (module) => ({ default: module.Workbench }),
    () => ({ default: WorkshopShut }),
  ),
);
const SPEEDS = [0.5, 1, 2, 3];
const finished = (state) => STORY.every((id) => state.wins[id]);
const freshSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
// A lent kit and keepsake go into the round, never into the player's own things.
function startWith(state, loan, ...vigil) {
  if (!loan) return startGame(state, ...vigil);
  const { kit, shelf } = state;
  const next = startGame(
    { ...state, kit: loan.kit, shelf: loan.keepsakes },
    ...vigil,
  );
  return { ...next, kit, shelf };
}

export function Village() {
  const { state, setState, current, foreign, elsewhere, setElsewhere, notice } =
    useVillagePersistence();
  const [selected, setSelected] = useState(null),
    [card, setCard] = useState(null),
    [preview, setPreview] = useState(null),
    [pending, setPending] = useState(null),
    [moving, setMoving] = useState(null),
    [settings, setSettings] = useState(false),
    [workshop, setWorkshop] = useState(false),
    [retiring, setRetiring] = useState(false),
    [ending, setEnding] = useState(false),
    [view, setView] = useState("build");
  const [handed, putDown] = useHanded();
  const soundCursor = useRef({ seed: null, event: 0 }),
    metrics = useRef({ frames: [], paint: [] });
  // Before any canvas paints: their own effects run after this one.
  useLayoutEffect(() => burn(state.fire), [state.fire]);
  useLayoutEffect(() => wear(state.cloak), [state.cloak]);
  const [reduce, setReduce] = useState(
    () =>
      typeof matchMedia === "function" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    if (typeof matchMedia !== "function") return;
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduce(query.matches);
    query.addEventListener?.("change", change);
    return () => query.removeEventListener?.("change", change);
  }, []);
  useEffect(() => () => disposeScore(), []);
  // The title has music too. Browsers allow it from the first touch or key.
  useEffect(() => {
    const wake = () => {
      if (document.visibilityState === "visible") wakeScore();
    };
    const back = () => {
      if (navigator.userActivation?.hasBeenActive) wake();
    };
    const kinds = ["pointerup", "keydown"];
    for (const kind of kinds) window.addEventListener(kind, wake);
    document.addEventListener("visibilitychange", back);
    return () => {
      for (const kind of kinds) window.removeEventListener(kind, wake);
      document.removeEventListener("visibilitychange", back);
    };
  }, []);
  const act = useCallback(
    (action) => {
      unlockScore();
      const wallTime = Date.now();
      setState((s) => {
        const resumeLesson =
          s.round?.paused &&
          s.settings.guide &&
          s.round.town === "first" &&
          ((action.type === "rally" &&
            !s.round.warden.deployed &&
            s.round.lessons?.includes("wall")) ||
            (action.type === "burst" &&
              s.round.stats.bursts === 0 &&
              s.round.lessons?.includes("burst")));
        const next = command(s, action, wallTime);
        const answered = s.round?.paused && s.tip === action.type;
        return (resumeLesson || answered) && next !== s
          ? command(next, { type: "pause" })
          : next;
      });
    },
    [setState],
  );
  const closeSettings = useCallback(() => setSettings(false), []);
  const fetchWisp = useCallback((id) => act({ type: "fetch", id }), [act]);
  const closeEnding = useCallback(() => setEnding(false), []);
  const begin = (
    id,
    {
      endless = false,
      challenge = "standard",
      tier = 0,
      seed = freshSeed(),
      loan = null,
    } = {},
  ) => {
    unlockScore();
    setSelected(null);
    setCard(null);
    setMoving(null);
    setRetiring(false);
    setView("build");
    setState((s) => startWith(s, loan, id, seed, endless, challenge, tier));
  };
  useEffect(() => {
    let frame,
      last = performance.now(),
      pending = 0;
    const loop = (now) => {
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      if (!foreign.current && document.visibilityState === "visible") {
        pending += dt;
        if (pending >= 0.1) {
          const elapsed = Math.floor(pending / 0.1) * 0.1;
          pending -= elapsed;
          setState((s) =>
            pauseForTip(pauseForLesson(advance(s, elapsed * s.settings.speed))),
          );
        }
      } else pending = 0;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [foreign, setState]);
  useEffect(() => {
    const { muted, music, effects, ambience } = state.settings;
    setMix(
      muted
        ? { music: 0, effects: 0, ambience: 0 }
        : { music, effects, ambience },
    );
    const r = state.round;
    if (!r) {
      soundCursor.current = { seed: null, event: 0 };
      setMood("day", state.road ? "road" : "first");
      return;
    }
    setMood(scoreMood(r), r.town, r.rules >= 5 ? skyOf(r) : null, crowned(r));
    if (
      soundCursor.current.seed !== r.seed ||
      soundCursor.current.event >= r.nextEvent
    )
      soundCursor.current = { seed: r.seed, event: r.nextEvent - 1 };
    for (const e of r.events)
      if (e.id > soundCursor.current.event) {
        soundEvent(e);
        if (state.settings.buzz) buzz(e.type);
      }
    soundCursor.current.event = r.nextEvent - 1;
  }, [state]);
  useEffect(() => {
    const keys = (e) => {
      if (
        (e.target instanceof HTMLElement &&
          ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      )
        return;
      const r = current.current.round;
      if (e.key.toLowerCase() === "m") {
        act({
          type: "setting",
          key: "muted",
          value: !current.current.settings.muted,
        });
        return;
      }
      const digit = /^Digit[1-7]$/.test(e.code) ? e.code.at(-1) : e.key;
      if (!r || settings || elsewhere || workshop) return;
      if (e.key === "Escape") {
        setCard(null);
        setSelected(null);
        setMoving(null);
        setPending(null);
        setPreview(null);
        return;
      }
      if (
        e.code === "Space" &&
        r.phase === "night" &&
        !(
          e.target instanceof HTMLElement &&
          e.target.closest("button, a, summary, [role=button]")
        )
      ) {
        e.preventDefault();
        act({ type: "pause" });
      }
      if (r.phase === "night" && ["[", "]"].includes(e.key)) {
        const at = SPEEDS.indexOf(current.current.settings.speed);
        const value = SPEEDS[at + (e.key === "]" ? 1 : -1)];
        if (value) act({ type: "setting", key: "speed", value });
      }
      if (r.phase === "night" && ["1", "2", "3", "4"].includes(digit)) {
        const lane = Number(digit) - 1;
        if (mapLanes(r.town)[lane]) {
          const threats = r.enemies.filter((x) => x.lane === lane);
          act(
            e.shiftKey
              ? { type: "burst", lane }
              : {
                  type: "rally",
                  mode: "guard",
                  lane,
                  progress: threats.length
                    ? Math.max(0.3, ...threats.map((x) => x.progress + 0.03))
                    : 0.48,
                },
          );
        }
      }
      if (r.phase === "night" && e.key.toLowerCase() === "f") {
        const near = (wisp) =>
          Math.hypot(wisp.x - r.warden.x, wisp.y - r.warden.y);
        const wisp = [...(r.wisps || [])].sort((a, b) => near(a) - near(b))[0];
        if (wisp) act({ type: "fetch", id: wisp.id });
      }
      const mend = ["q", "w", "e", "r"].indexOf(e.key.toLowerCase());
      if (
        r.phase === "night" &&
        r.rules >= 5 &&
        mend >= 0 &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      )
        act({ type: "mend", lane: mend });
      if (r.phase === "night" && e.key.toLowerCase() === "n")
        act({ type: "beckon" });
      if (r.phase === "day" && e.key.toLowerCase() === "d") {
        act({ type: "start" });
        setCard(null);
        setSelected(null);
        setPreview(null);
      }
      if (r.phase === "day" && /^[1-7]$/.test(digit)) {
        const id = buildable(r)[Number(digit) - 1];
        if (!id) return;
        if (
          current.current.settings.guide &&
          r.town === "first" &&
          r.night === 1 &&
          ["farm", "tower", "lantern"].includes(id)
        )
          return;
        setView("build");
        setCard(id);
        setSelected(null);
      }
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [act, settings, elsewhere, current, workshop]);
  useEffect(() => {
    window.__game = {
      getState: () => current.current,
      command: (action) => setState((s) => command(s, action)),
      start: (town, seed) => setState((s) => startGame(s, town, seed)),
      advance: (dt) => setState((s) => advance(s, dt)),
      metrics: () => metrics.current,
      resetMetrics: () => {
        metrics.current = { frames: [], paint: [] };
      },
    };
    return () => {
      delete window.__game;
    };
  }, [current, setState]);
  const openSettings = () => {
    if (state.round?.phase === "night" && !state.round.paused)
      act({ type: "pause" });
    setSettings(true);
  };
  const onImport = (data) => {
    setAside(current.current);
    setState(migrateGame(data));
    setCard(null);
    setSelected(null);
  };
  const r = state.round;
  const onRoad = (lane) => {
    if (!r) return;
    if (r.phase === "day") {
      // A phone shows one panel at a time; a desktop already shows the forecast.
      const narrow = window.matchMedia?.("(max-width: 760px)").matches;
      setView(narrow ? "forecast" : "build");
      setSelected(`${lane}-0`);
      return;
    }
    if (r.phase === "night") {
      const threats = r.enemies.filter((e) => e.lane === lane);
      act({
        type: "rally",
        lane,
        mode: "guard",
        progress: threats.length
          ? Math.max(0.3, Math.max(...threats.map((e) => e.progress)) + 0.03)
          : 0.48,
      });
    }
  };
  const onSlot = (slot, touch = false) => {
    setView("build");
    if (r.phase === "night") {
      act({
        type: "rally",
        mode: "hold",
        lane: slot.lane,
        progress: slot.progress,
      });
      return;
    }
    if (r.phase !== "day") return;
    if (moving) {
      act({ type: "move", slot: moving, to: slot.id });
      setMoving(null);
      setSelected(slot.id);
      return;
    }
    // Going straight to the marked plot is as clear as picking the card first.
    const choice = card || (slot.id === lesson?.plot ? lesson.card : null);
    if (
      choice &&
      !slot.building &&
      r.glow >= buildCost(choice, r.kit, r.rules || 2)
    ) {
      if (touch) {
        setCard(choice);
        setPending({ slot: slot.id, building: choice });
        setPreview(slot.id);
        return;
      }
      setPending(null);
      act({ type: "build", slot: slot.id, building: choice });
      setCard(null);
      setSelected(null);
    } else {
      setSelected(slot.id);
      setCard(null);
    }
  };
  // The panel opens on what was just chosen, wherever it was scrolled to.
  const panel = useRef(null);
  useEffect(() => {
    if (selected && panel.current) panel.current.scrollTop = 0;
  }, [selected]);
  const selectedSlot = r?.slots.find((s) => s.id === selected),
    b = selectedSlot?.building;
  useWakeLock(r?.phase === "night" && !r.paused);
  const lesson = r && state.settings.guide ? introduction(r) : null;
  const tip = r && !lesson ? tipFor(state) : null;
  const watchToBeat = r?.endless ? longestWatch(state, r.town) : 0;
  const over = r && !["day", "night"].includes(r.phase);
  const defeat = r?.phase === "lost" ? defeatExplanation(r) : null;
  if (workshop)
    return (
      <Suspense
        fallback={
          <p className="opening" role="status">
            Opening the workshop…
          </p>
        }
      >
        <Workbench
          onClose={() => setWorkshop(false)}
          record={state.round || state.lastPlaytestRound}
          settings={state.settings}
        />
      </Suspense>
    );
  return (
    <main
      className={`hearthlight ${r && !elsewhere ? "in-game" : ""} ${state.settings.contrast ? "high-contrast" : ""} ${!state.settings.motion || reduce ? "still" : ""}`}
    >
      <header className="masthead">
        <a href="#" onClick={(e) => e.preventDefault()} className="wordmark">
          <span className="brand-flame">♨</span>
          <span>
            Hearthlight<small>A LITTLE LIGHT WORTH KEEPING</small>
          </span>
        </a>
        <div className="masthead-actions">
          <button
            className="settings-button"
            onClick={() =>
              act({
                type: "setting",
                key: "muted",
                value: !state.settings.muted,
              })
            }
            aria-pressed={state.settings.muted}
            aria-label="Mute all sound"
            title={state.settings.muted ? "Unmute (M)" : "Mute (M)"}
          >
            <svg className="speaker" viewBox="0 0 24 24" aria-hidden="true">
              <path className="cone" d="M3 9h4l6-5v16l-6-5H3z" />
              <path
                d={
                  state.settings.muted
                    ? "M17 9l5 6m0-6l-5 6"
                    : "M16.500 8.500q3 3.500 0 7M19.500 6q5 6 0 12"
                }
              />
            </svg>
          </button>
          <button
            className="settings-button"
            onClick={openSettings}
            aria-label="Open settings"
          >
            ⚙ <span>Settings</span>
          </button>
        </div>
      </header>
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      {elsewhere ? (
        <section className="panel takeover">
          <h1>Another window holds the fire.</h1>
          <p>This window has paused to protect your progress.</p>
          <button
            className="primary"
            onClick={() => {
              setState(load());
              setElsewhere(false);
            }}
          >
            Continue here
          </button>
        </section>
      ) : !r ? (
        <Home
          state={state}
          act={act}
          begin={begin}
          handed={handed}
          putDown={putDown}
          onEnding={() => setEnding(true)}
          onSetOut={(season) =>
            act({ type: "setout", seed: freshSeed(), season })
          }
          onWalk={(way) => {
            setSelected(null);
            setCard(null);
            setRetiring(false);
            setView("build");
            act({ type: "walk", way });
          }}
          motion={state.settings.motion && !reduce}
        />
      ) : (
        <>
          <section className="run-heading">
            <div>
              <span className="eyebrow">
                {TOWNS[r.town].name}
                {r.road && ` · Town ${r.road.leg + 1} of ${LEGS}`}
                {r.road?.season > 0 && ` · ${seasonOf(r.road).name}`}
                <span className="kit-name"> · {KITS[r.kit].name}</span>
                {OATHS[r.challenge] ? ` · ${OATHS[r.challenge].name}` : ""}
                {gentle(r) && " · Told gently"}
                {r.tier > 0 && ` · ${TIERS[r.tier].name}`}
                {r.rules >= 4 && ` · ${currentEncounter(r).name}`}
              </span>
              <h1>
                {over
                  ? r.phase === "won"
                    ? "The dawn is yours."
                    : "Carry the light home."
                  : r.phase === "day"
                    ? "A little time to prepare."
                    : "Hold the roads."}
                {!over && (
                  <small className="goal-line">
                    Protect the Hearth ·{" "}
                    {r.endless
                      ? "Hold as long as you can"
                      : `Survive ${nightsOf(r)} nights`}
                  </small>
                )}
              </h1>
            </div>
            <div className="run-stats">
              <span>
                <small>GLOW</small>
                <strong>
                  ✦{" "}
                  <AnimatedNumber
                    value={r.glow}
                    still={!state.settings.motion || reduce}
                  />
                  {r.phase === "day" && hasFutureDawn(r) && (
                    <span className="income">
                      +{dawnIncome(r)}
                      <span className="sr-only"> at dawn</span>
                    </span>
                  )}
                </strong>
              </span>
              <span>
                <small>
                  NIGHTS<span className="held"> HELD</span>
                </small>
                <strong>
                  {r.completed} / {r.endless ? "∞" : nightsOf(r)}
                  {r.endless && watchToBeat > 0 && (
                    <span className="record">best {watchToBeat}</span>
                  )}
                </strong>
              </span>
              <span>
                <small>HEARTH</small>
                <strong
                  key={r.heart}
                  className={`${r.heart < 35 ? "danger-text" : ""} ${r.phase === "night" && r.stats.damage ? "struck" : ""}`}
                >
                  ♥ {r.heart}
                </strong>
              </span>
            </div>
          </section>
          <div
            className="heart-track"
            role="meter"
            aria-label="Hearth health"
            aria-valuemin={0}
            aria-valuemax={maxHeart(r)}
            aria-valuenow={r.heart}
          >
            <i style={{ width: `${(100 * r.heart) / maxHeart(r)}%` }} />
          </div>
          <div className="play-layout">
            <div className={`battlefield ${r.phase}`}>
              <VillageMap
                key={r.seed}
                round={r}
                selected={selected}
                card={card}
                preview={pending?.slot || preview}
                onPreview={setPreview}
                recommended={lesson?.plot}
                onSlot={onSlot}
                onRoad={onRoad}
                onFetch={fetchWisp}
                motion={state.settings.motion && !reduce}
                contrast={state.settings.contrast}
                intensity={state.settings.intensity}
                metrics={metrics}
              >
                {!over && (
                  <div
                    className={`phase-card ${r.phase}`}
                    key={`${r.phase}-${r.night}`}
                    aria-hidden="true"
                  >
                    <strong>
                      {r.phase === "night"
                        ? `Night ${r.night}`
                        : r.completed
                          ? `Dawn ${r.completed}`
                          : TOWNS[r.town].name}
                    </strong>
                    <span>
                      {r.phase === "night"
                        ? currentEncounter(r).name
                        : r.completed
                          ? hasFutureDawn(r)
                            ? r.endless
                              ? watchToBeat && r.completed === watchToBeat + 1
                                ? "The longest watch yet."
                                : "The watch goes on."
                              : `${nightsOf(r) - r.completed} nights ${r.road ? "to hold" : "to the beacon"}.`
                            : "One last night."
                          : r.road
                            ? "Three nights, and then the road again."
                            : TOWNS[r.town].subtitle}
                    </span>
                  </div>
                )}
                {r.phase === "night" && <NightHud r={r} />}
              </VillageMap>
              <div className="map-footer">
                <span>
                  {r.phase === "day"
                    ? hasFutureDawn(r)
                      ? `Dawn pays ${dawnIncome(r)} Glow from your standing village.`
                      : `Survive this night to ${r.road ? "walk on" : "restore the beacon"}.`
                    : over
                      ? `${r.stats.kills} enemies banished · ${r.stats.lost} buildings lost`
                      : `${r.paused ? "Paused · " : ""}Night ${r.night}`}
                  {r.phase === "night" && (
                    <span className="still-coming">
                      {" "}
                      · {r.enemies.length}{" "}
                      {r.enemies.length === 1 ? "enemy" : "enemies"} on the
                      roads · {r.wave.filter((e) => !e.spawned).length} still to
                      come
                    </span>
                  )}
                </span>
                {r.phase === "night" && (
                  <div className="button-row">
                    <div
                      className="speed-control"
                      role="group"
                      aria-label="Night speed"
                    >
                      {SPEEDS.map((speed) => (
                        <button
                          key={speed}
                          aria-pressed={state.settings.speed === speed}
                          aria-label={`${speed === 0.5 ? "½" : speed}× speed`}
                          onClick={() =>
                            act({ type: "setting", key: "speed", value: speed })
                          }
                        >
                          {speed === 0.5 ? "½" : speed}×
                        </button>
                      ))}
                    </div>
                    <button
                      className={`beckon ${tip?.press?.beckon ? "recommended" : ""}`}
                      disabled={!beckonSkip(r)}
                      onClick={() => act({ type: "beckon" })}
                      aria-label="Call the next group now"
                      title="Call the next group now. Every 4 seconds skipped pays 1 Glow at dawn. Key N."
                    >
                      ≫ <span>Call next</span>
                      {beckonGlow(r) > 0 && <b>+{beckonGlow(r)}</b>}
                    </button>
                    <button onClick={() => act({ type: "pause" })}>
                      {r.paused ? "Resume night" : "Pause"}
                    </button>
                  </div>
                )}
              </div>
              {r.phase === "night" && r.paused && (
                <p className="pause-note" role="status">
                  Paused. You can choose the Warden’s next position, then
                  resume.
                </p>
              )}
              <details className="tale battlefield-tale">
                <summary>The night’s story</summary>
                {r.tale.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </details>
            </div>
            <aside
              className={`command-panel view-${view} ${b ? "inspecting" : ""} ${r.offers.length ? "choosing-blessing" : ""}`}
            >
              {!over && r.phase === "day" && (
                <nav className="panel-tabs" aria-label="Planning panels">
                  <button
                    aria-pressed={view === "build"}
                    onClick={() => setView("build")}
                  >
                    Build{r.offers.length ? " · gift" : ""}
                  </button>
                  <button
                    aria-pressed={view === "forecast"}
                    onClick={() => setView("forecast")}
                  >
                    Approach
                  </button>
                  <button
                    aria-pressed={view === "story"}
                    onClick={() => setView("story")}
                  >
                    Dawn & story
                  </button>
                </nav>
              )}
              <div className="command-scroll" ref={panel}>
                {!over && r.phase === "day" && (
                  <section className="panel story-panel">
                    <h2>
                      {r.dawnReport
                        ? `Dawn ${r.dawnReport.night} · ${r.endless ? "another night held" : "one night closer"}`
                        : "The village chronicle"}
                    </h2>
                    {dawnLine(r) && <p className="dawn-line">{dawnLine(r)}</p>}
                    {r.dawnReport && (
                      <p>
                        {r.dawnReport.kills} enemies banished.{" "}
                        {r.dawnReport.standing} buildings standing;{" "}
                        {r.dawnReport.lost} lost. {r.dawnReport.damage} Hearth
                        damage. Dawn paid {r.dawnReport.income} Glow, including{" "}
                        {r.dawnReport.farms} from farms.
                      </p>
                    )}
                    {(r.incidents || [])
                      .filter(
                        (incident) =>
                          incident.type === "heart" &&
                          incident.night === r.completed,
                      )
                      .map((incident, i) => (
                        <p className="danger-text" key={`breach-${i}`}>
                          {incident.text}
                        </p>
                      ))}
                    {[...r.tale].reverse().map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </section>
                )}
                {over ? (
                  <Results
                    r={r}
                    state={state}
                    handed={handed}
                    onNext={(id, tier, challenge) => {
                      act({ type: "collect" });
                      // The same nights again, if it is only the telling that changes.
                      begin(id, { tier, challenge, seed: challenge && r.seed });
                    }}
                    defeat={defeat}
                    onCollect={() => {
                      const before = finished(state);
                      act({ type: "collect" });
                      if (
                        !before &&
                        finished(command(state, { type: "collect" }))
                      )
                        setEnding(true);
                      setSelected(null);
                      setCard(null);
                      window.scrollTo?.(0, 0);
                    }}
                    onTurnBack={() => {
                      setState(turnBack);
                      setSelected(null);
                      setCard(null);
                      setMoving(null);
                      setView("story");
                    }}
                    onRetry={() => {
                      setState((s) =>
                        startWith(
                          command(s, { type: "collect" }),
                          r,
                          r.town,
                          r.seed,
                          r.endless,
                          r.challenge,
                          r.tier,
                        ),
                      );
                      setSelected(null);
                      setCard(null);
                      setMoving(null);
                      setRetiring(false);
                    }}
                  />
                ) : (
                  <>
                    {tip && (
                      <div className="guide tip" role="status">
                        <span className="guide-star">✧</span>
                        <div>
                          <strong>{tip.title}</strong>
                          <p>{tip.text}</p>
                          <button onClick={() => act({ type: "pause" })}>
                            Go on
                          </button>
                        </div>
                      </div>
                    )}
                    {lesson && (
                      <div className="guide">
                        <span className="guide-star">✧</span>
                        <div>
                          <strong>{lesson.title}</strong>
                          <p className="full">{lesson.text}</p>
                          <p className="brief">{lesson.brief}</p>
                          <button
                            className="skip-guide"
                            onClick={() =>
                              act({
                                type: "setting",
                                key: "guide",
                                value: false,
                              })
                            }
                          >
                            Skip guide
                          </button>
                        </div>
                      </div>
                    )}
                    {r.phase === "day" ? (
                      <Planning
                        r={r}
                        guestbook={state.guestbook}
                        book={
                          state.settings.guide && !lesson ? state.book : null
                        }
                        fresh={!state.wins[r.town]}
                        guide={state.settings.guide}
                        lesson={lesson}
                        card={card}
                        setCard={setCard}
                        pending={pending}
                        setPending={setPending}
                        setPreview={setPreview}
                        moving={moving}
                        setMoving={setMoving}
                        selected={selected}
                        setSelected={setSelected}
                        b={b}
                        act={act}
                        onSlot={onSlot}
                      />
                    ) : (
                      <BattleControls
                        r={r}
                        act={act}
                        onRoad={onRoad}
                        press={lesson?.press || tip?.press}
                      />
                    )}
                    <HeldBlessings
                      ids={[...r.blessings, ...(r.bargains || [])]}
                    />
                    <button
                      className="retire"
                      onClick={() => {
                        if (retiring) {
                          act({ type: "retire" });
                          setRetiring(false);
                        } else {
                          setRetiring(true);
                          if (r.phase === "night" && !r.paused)
                            act({ type: "pause" });
                        }
                      }}
                    >
                      {retiring
                        ? `Confirm retirement · keep ${reward({ ...r, phase: "retired" })} earned Embers`
                        : "Bank the fire and retire"}
                    </button>
                    {retiring && (
                      <button
                        className="retire"
                        onClick={() => setRetiring(false)}
                      >
                        Keep defending
                      </button>
                    )}
                  </>
                )}
              </div>
              {!over && r.phase === "day" && (
                <div className="planning-actions">
                  <button
                    disabled={!r.undo}
                    onClick={() => act({ type: "undo" })}
                  >
                    ↶ Undo last change
                  </button>
                  {r.offers.length > 0 ? (
                    <button
                      className="to-gift"
                      onClick={() => {
                        setView("build");
                        setSelected(null);
                        if (panel.current) panel.current.scrollTop = 0;
                      }}
                    >
                      {BLESSINGS[r.offers[0]].teaching
                        ? "Choose a lesson first"
                        : "Choose a gift first"}
                    </button>
                  ) : (
                    <button
                      className="primary"
                      onClick={() => {
                        act({ type: "start" });
                        setCard(null);
                        setSelected(null);
                        setPreview(null);
                        setMoving(null);
                      }}
                    >
                      Start Night {r.night} <span>→</span>
                    </button>
                  )}
                </div>
              )}
            </aside>
          </div>
        </>
      )}
      <footer className="footer">
        <span>Every light leaves a memory.</span>
        <span>
          built from <code>{__COMMIT__}</code>
        </span>
      </footer>
      {ending && (
        <Ending
          state={state}
          motion={state.settings.motion && !reduce}
          onClose={closeEnding}
        />
      )}
      {settings && (
        <Settings
          state={state}
          act={act}
          onClose={closeSettings}
          onImport={onImport}
          onWorkshop={() => {
            setSettings(false);
            suspendScore();
            setWorkshop(true);
          }}
        />
      )}
    </main>
  );
}
