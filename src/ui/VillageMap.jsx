import { NEIGHBORS, neighborsOf } from "../engine/neighbors.js";
import { soundEvent } from "./score.js";
import { dawnLine } from "./dawns.js";
import { useEffect, useRef } from "react";
import { BUILDINGS, ENEMIES, counted, mapLanes } from "../engine/content.js";
import { setSpriteScale, warmPoses } from "./art/creatures.js";
import {
  SIZE,
  paintGround,
  paintBuildings,
  paintLight,
  paintLiving,
} from "./village-draw.js";
import {
  DOG,
  buildingRange,
  hasDog,
  traveller,
  maxHp,
  skyOf,
  WISP_GLOW,
} from "../engine/campaign.js";
import { Sky } from "./Sky.jsx";
import { BuildingIcon } from "./BuildingIcon.jsx";
import { roadLabels } from "./map-labels.js";
import { createEffects } from "./art/effects.js";

// Shared by every map in this visit, so a slow device is measured only once.
let detail = 1;
const BLEED = 210;
export function VillageMap({
  round,
  selected,
  card,
  recommended,
  preview,
  onPreview,
  onSlot,
  onRoad,
  onFetch,
  motion,
  contrast,
  intensity = 1,
  metrics,
  children,
}) {
  const touchInput = useRef(false);
  const pet = useRef(-Infinity);
  const candidate =
    card && round.slots.find((s) => s.id === preview && !s.building);
  const range =
    candidate &&
    (round.rules >= 5
      ? buildingRange({ type: card }, round, candidate)
      : BUILDINGS[card].range || 0);
  const sky = round.rules >= 5 ? skyOf(round) : null;
  const frameRef = useRef(null),
    lightRef = useRef(null),
    townRef = useRef(null),
    liveRef = useRef(null);
  const out =
    round.phase === "day" ? traveller(round) : round.tonight?.guest || null;
  const guest =
    round.phase === "day" || ["coming", "walking"].includes(out?.state)
      ? out
      : null;
  const data = useRef({
    round,
    previous: round,
    selected,
    motion,
    contrast,
    intensity,
    at: 0,
  });
  useEffect(() => {
    const old = data.current;
    data.current = {
      round,
      previous: old.round,
      selected,
      motion,
      contrast,
      intensity,
      at: performance.now(),
    };
  }, [round, selected, motion, contrast, intensity]);
  useEffect(() => {
    const light = lightRef.current,
      town = townRef.current,
      live = liveRef.current;
    // The village is stamped onto the scenery, so the browser composites one
    // static picture instead of two.
    const ground = document.createElement("canvas");
    const effects = createEffects();
    let townKey = "",
      stood = [],
      lightKey = "",
      painted = null,
      margin = 0,
      dimensions = "",
      shaken = false,
      frame,
      running = true;
    // On a slow device the moving layer gives up sharpness before smoothness.
    let resolution = 1,
      slow = 0,
      samples = 0;
    const sizeLiving = () => {
      const scale = resolution * detail;
      setSpriteScale(scale);
      // Mist, reach and sparks spill past the square, where there is room.
      const bleed = Math.min(margin, BLEED);
      live.width = Math.round((SIZE + bleed * 2) * scale);
      live.height = Math.round(SIZE * scale);
      live.style.width = `${(1 + (bleed * 2) / SIZE) * 100}%`;
      live.style.left = `${(-bleed / SIZE) * 100}%`;
      live
        .getContext("2d")
        .setTransform(scale, 0, 0, scale, Math.round(bleed * scale), 0);
    };
    const adapt = (interval) => {
      if (interval > 200) return;
      samples++;
      if (interval > 21) slow++;
      if (samples < 20) return;
      if (slow > 3 && detail > 0.6) {
        detail = detail === 1 ? 0.78 : 0.6;
        sizeLiving();
      }
      samples = slow = 0;
    };
    // Once night has settled its shadows are stamped into the scenery.
    let baked = false,
      darkSince = null;
    // Scenery fills the frame beside the square map; play stays inside it.
    const size = () => {
      if (!frameRef.current) return;
      const width = live.parentElement.clientWidth;
      const frameWidth = frameRef.current.clientWidth;
      // Big monitors enlarge the whole page, and the canvas with it.
      const zoom = live.currentCSSZoom || 1;
      const scale = Math.min(
        2,
        Math.max(0.75, (width * zoom * (window.devicePixelRatio || 1)) / SIZE),
      );
      margin = width
        ? Math.max(0, Math.ceil((((frameWidth / width - 1) * SIZE) / 2) * 1.01))
        : 0;
      const next = `${scale}:${margin}`;
      if (next === dimensions) return;
      dimensions = next;
      resolution = scale;
      sizeLiving();
      const spread = SIZE + margin * 2;
      for (const canvas of [ground, light, town]) {
        canvas.width = Math.round(spread * scale);
        canvas.height = Math.round(SIZE * scale);
        canvas.style.width = `${(spread / SIZE) * 100}%`;
        canvas.style.left = `${(-margin / SIZE) * 100}%`;
        canvas
          .getContext("2d")
          .setTransform(scale, 0, 0, scale, margin * scale, 0);
      }
      paintGround(
        ground.getContext("2d"),
        data.current.round.town,
        data.current.round.rules || 2,
        data.current.round.layout,
        margin,
      );
      townKey = "";
      lightKey = "";
      painted = null;
    };
    const observer = new ResizeObserver(size);
    observer.observe(live.parentElement);
    observer.observe(frameRef.current);
    size();
    let last = 0,
      doted = false;
    const effectTimes = new Map();
    const draw = (now) => {
      if (!running) return;
      const current = data.current;
      if (document.visibilityState === "visible") {
        const standing = current.round.slots.map((s) =>
          s.building
            ? `${s.building.type}:${s.building.branch}:${s.building.craft || 0}:${s.building.name || ""}:${Math.ceil((s.building.hp / maxHp(s.building, current.round)) * 24)}`
            : "",
        );
        const key =
          current.contrast +
          ":" +
          current.round.completed +
          JSON.stringify(current.round.ruins);
        const start = performance.now();
        // Light depends on what stands, not on how badly it is damaged.
        const glow =
          current.round.slots
            .map((s) => (s.building ? s.building.type + s.building.branch : ""))
            .join("|") +
          current.round.completed +
          current.round.night +
          Math.ceil(current.round.heart / 5) +
          (current.round.phase === "lost") +
          (current.round.tonight?.dark || []);
        const dark = ["night", "lost"].includes(current.round.phase);
        if (!dark) darkSince = null;
        else darkSince ??= now;
        const bake = dark && now - darkSince > 1700;
        const whole = key !== townKey || glow !== lightKey || bake !== baked;
        const changed = whole
          ? []
          : current.round.slots.filter((_, i) => standing[i] !== stood[i]);
        if (whole || changed.length) {
          if (glow !== lightKey)
            paintLight(light.getContext("2d"), current.round, margin);
          const scenery = town.getContext("2d");
          scenery.save();
          // A bitten wall redraws its own corner, not the whole village.
          if (!whole) {
            scenery.beginPath();
            for (const { x, y } of changed)
              scenery.rect(x * SIZE - 120, y * SIZE - 110, 240, 200);
            scenery.clip();
          }
          scenery.drawImage(ground, -margin, 0, SIZE + margin * 2, SIZE);
          paintBuildings(scenery, current.round, current.contrast);
          if (bake)
            scenery.drawImage(light, -margin, 0, SIZE + margin * 2, SIZE);
          scenery.restore();
          if (bake !== baked) {
            light.style.display = bake ? "none" : "";
            if (!bake && !dark && current.motion)
              light.animate([{ opacity: 1 }, { opacity: 0 }], 1600);
          }
          stood = standing;
          townKey = key;
          lightKey = glow;
          baked = bake;
        }
        const interpolation =
          current.round.paused || current.round.phase !== "night"
            ? 1
            : Math.min(1, (now - current.at) / 100);
        for (const e of current.round.events)
          if (!effectTimes.has(e.id))
            effectTimes.set(
              e.id,
              now / 1000 - Math.max(0, current.round.time - e.time),
            );
        for (const [id, time] of effectTimes)
          if (
            now / 1000 - time > 2 &&
            !current.round.events.some((e) => e.id === id)
          )
            effectTimes.delete(id);
        const animate =
          (current.motion && current.intensity > 0) ||
          (current.round.phase === "night" && !current.round.paused);
        const recent = [...effectTimes.values()].some(
          (t) => now / 1000 - t <= 0.75,
        );
        const lively = current.motion ? current.intensity : 0;
        effects.consume(current.round, lively);
        const petted = Math.min(1, (now - pet.current) / 1100);
        // One more frame after the heart fades, so it does not stay.
        const fond = petted < 1;
        if (
          fond ||
          doted ||
          animate ||
          recent ||
          effects.busy() ||
          painted !== current
        ) {
          const live2d = live.getContext("2d");
          const clock = now / 1000;
          paintLiving(live2d, current.round, current.previous, interpolation, {
            selected: current.selected,
            motion: current.motion,
            clock,
            effectTimes,
            intensity: current.intensity,
            contrast: current.contrast,
            effects,
            bleed: Math.min(margin, BLEED),
            petted,
            dt: last ? Math.min(0.1, (now - last) / 1000) : 0,
          });
          if (!current.round.paused)
            effects.ambient(current.round, clock, lively);
          effects.draw(live2d, last ? (now - last) / 1000 : 0, clock);
        }
        doted = fond;
        const shake = lively ? effects.shake() * lively : 0;
        if (shake > 0.05 || shaken) {
          shaken = shake > 0.05;
          frameRef.current.style.setProperty(
            "--shake",
            shaken
              ? `translate(${(Math.sin(now * 0.09) * shake).toFixed(1)}px, ${(Math.cos(now * 0.117) * shake).toFixed(1)}px)`
              : "none",
          );
        }
        painted = current;
        if (last && animate) adapt(now - last);
        if (last && metrics) {
          metrics.current.frames.push(now - last);
          if (metrics.current.frames.length > 600)
            metrics.current.frames.shift();
          metrics.current.paint.push(performance.now() - start);
          if (metrics.current.paint.length > 600) metrics.current.paint.shift();
        }
      }
      last = document.visibilityState === "visible" ? now : 0;
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      running = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [round.town, round.rules, round.layout, metrics]);
  // Tonight's creatures are drawn ahead of time, in the pauses while planning.
  const expected = [...new Set(round.wave.map((e) => e.type))].join();
  useEffect(() => {
    // Safari has no idle callback, so there it takes short turns on a timer.
    const idles = Boolean(window.requestIdleCallback);
    let id;
    const wait = () => {
      id = idles ? requestIdleCallback(work) : setTimeout(work, 80);
    };
    const work = (idle) => {
      const until = performance.now() + 4;
      const spare = idles
        ? () => idle.timeRemaining() > 6
        : () => performance.now() < until;
      if (!warmPoses(expected.split(","), spare)) wait();
    };
    wait();
    return () => (idles ? cancelIdleCallback(id) : clearTimeout(id));
  }, [expected]);
  const labels = roadLabels(round.town, round.rules || 2, round.layout);
  const dark = ["night", "lost"].includes(round.phase);
  return (
    <div className="map-frame" ref={frameRef}>
      <div
        className={`village-map ${contrast ? "contrast-map" : ""} ${card ? "placing" : ""} ${dark ? "after-dark" : ""}`}
        aria-label="Village battlefield"
      >
        <canvas ref={townRef} className="map-layer" aria-hidden="true" />
        <canvas
          ref={lightRef}
          className="map-layer night-light"
          style={{ opacity: dark ? 1 : 0 }}
          aria-hidden="true"
        />
        <canvas ref={liveRef} className="map-layer living" aria-hidden="true" />
        {sky && <Sky id={sky} town={round.town} dark={dark} motion={motion} />}
        {round.phase !== "lost" && (
          <div
            className="hearth-label"
            aria-label={`Hearth, ${round.heart} health`}
          >
            ♨ Hearth <strong>{Math.ceil(round.heart)}</strong>
          </div>
        )}
        {candidate && (
          <div
            className={`placement-preview ${range ? "ranged" : ""}`}
            style={{
              left: `${candidate.x * 100}%`,
              top: `${candidate.y * 100}%`,
              width: `${range ? range * 200 : 8}%`,
              height: `${range ? range * 200 : 8}%`,
            }}
          >
            <span>
              {range
                ? `${BUILDINGS[card].name} coverage`
                : card === "wall"
                  ? "Blocks this road"
                  : `+${round.kit === "gardener" ? 17 : 12} Glow at dawn`}
              {[
                ...new Set(
                  neighborsOf(round, candidate, card).map(
                    ({ id }) => ` · ${NEIGHBORS[id].name}`,
                  ),
                ),
              ]}
            </span>
          </div>
        )}
        <div
          className="plot-buttons"
          role="group"
          aria-label={
            round.phase === "day"
              ? "Building positions"
              : "Warden rally positions"
          }
        >
          {round.slots.map((slot) => (
            <button
              key={slot.id}
              className={`plot ${recommended === slot.id ? "recommended" : ""} ${selected === slot.id ? "selected" : ""} ${slot.building ? "built" : ""} ${card && !slot.building && neighborsOf(round, slot, card).length ? "friendly" : ""}`}
              style={{ left: `${slot.x * 100}%`, top: `${slot.y * 100}%` }}
              onPointerDown={(e) => {
                touchInput.current = e.pointerType === "touch";
              }}
              onMouseEnter={() => onPreview?.(slot.id)}
              onMouseLeave={() => onPreview?.(null)}
              onFocus={() => onPreview?.(slot.id)}
              onBlur={() => onPreview?.(null)}
              onClick={() => onSlot(slot, touchInput.current)}
              aria-label={`${mapLanes(round.town)[slot.lane].name}, plot ${slot.index + 1}${
                slot.building
                  ? `, ${slot.building.name ? `${slot.building.name}, ` : ""}${BUILDINGS[slot.building.type].name}, ${Math.ceil(slot.building.hp)} health`
                  : `, empty${
                      card
                        ? `${neighborsOf(round, slot, card)
                            .map((n) => `, ${NEIGHBORS[n.id].name}`)
                            .join("")}, build ${BUILDINGS[card].name}`
                        : ""
                    }`
              }`}
              aria-describedby={
                recommended === slot.id ? "plot-recommendation" : undefined
              }
              title={`${mapLanes(round.town)[slot.lane].name} · ${slot.building ? slot.building.name || BUILDINGS[slot.building.type].name : `plot ${slot.index + 1}`}`}
            >
              {!slot.building && (
                <span className="plot-number">{slot.index + 1}</span>
              )}
            </button>
          ))}
        </div>
        {mapLanes(round.town).map((lane) => {
          const { x, y } = labels[lane.id];
          const coming = round.wave.filter(
            (e) => e.lane === lane.id && (round.phase === "day" || !e.spawned),
          );
          const summary = Object.keys(ENEMIES)
            .map((type) => {
              const n = coming.filter((e) => e.type === type).length;
              return n ? counted(n, type) : null;
            })
            .filter(Boolean)
            .join(", ");
          const symbols = {
            shade: "◆",
            runner: "➤",
            brute: "⬟",
            mist: "◌",
            king: "♛",
            moth: "✣",
            brood: "⬢",
            herald: "⚑",
            snuffer: "▼",
            mother: "♕",
            queen: "♛",
            slag: "♛",
            elder: "♜",
          };
          return (
            <button
              key={lane.id}
              className={`road-label ${coming.length || guest?.lane === lane.id ? "" : "quiet-road"}`}
              style={{
                left: `${x * 100}%`,
                top: `${y * 100}%`,
              }}
              onClick={() => onRoad(lane.id)}
              aria-label={`${lane.name}. ${guest?.lane === lane.id ? `${guest.name} is on this road. ` : ""}${summary || "No more enemies approaching"}. ${round.phase === "night" ? "Guard this road" : "Inspect this approach"}`}
              title={summary || "Quiet tonight"}
            >
              {lane.name}
              {guest?.lane === lane.id && <br />}
              {guest?.lane === lane.id && (
                <span className="road-guest">{guest.name}</span>
              )}
              {coming.length > 0 && (
                <span
                  className="road-count"
                  aria-label={`${coming.length} approaching`}
                >
                  {coming.length}{" "}
                  <span aria-hidden="true">
                    {[...new Set(coming.map((e) => symbols[e.type]))].join("")}
                  </span>
                </span>
              )}
            </button>
          );
        })}
        {round.phase === "day" && hasDog(round) && (
          <button
            className="mill-dog"
            style={{
              left: `${DOG.home.x * 100}%`,
              top: `${DOG.home.y * 100}%`,
            }}
            onClick={() => {
              pet.current = performance.now();
              soundEvent({ type: "bark", ...DOG.home });
            }}
            aria-label="Pet Bramble, the mill dog"
            title="Bramble, the mill dog"
          />
        )}
        {round.phase === "night" &&
          round.wisps?.map((wisp) => (
            <button
              key={wisp.id}
              className={`wisp ${wisp.ttl < 4 ? "fading" : ""} ${round.warden.errand === wisp.id ? "fetching" : ""}`}
              style={{ left: `${wisp.x * 100}%`, top: `${wisp.y * 100}%` }}
              onClick={() => onFetch?.(wisp.id)}
              aria-label={`Wisp, ${WISP_GLOW} Glow. Send the Warden to fetch it`}
              title="Send the Warden for it. Key F."
            >
              <span>✦{WISP_GLOW}</span>
            </button>
          ))}
        {recommended && (
          <span id="plot-recommendation" className="sr-only">
            Recommended plot for the current lesson
          </span>
        )}
        {round.phase !== "night" && (
          <div className="map-caption">
            {round.phase === "day"
              ? card
                ? `Choose a plot for your ${BUILDINGS[card].name.toLowerCase()}`
                : dawnLine(round) || "Your village. Your next line of defense."
              : round.phase === "won"
                ? "The light will last."
                : round.phase === "lost"
                  ? "The embers are still warm."
                  : "The fire is banked for another night."}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
