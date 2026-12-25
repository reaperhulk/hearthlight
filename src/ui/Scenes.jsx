import { useEffect, useRef } from "react";
import { createMap } from "../engine/content.js";
import { BUILDINGS, TOWNS } from "../engine/content.js";
import {
  SIZE,
  paintBuildings,
  paintGround,
  paintLight,
} from "./village-draw.js";
import { soundEvent } from "./score.js";
import { festival } from "./art/festival.js";
import { HERO, paintHero, paintHeroFire } from "./art/hero.js";

export function HeroScene({
  saved,
  motion,
  burning,
  guests = "",
  dog = false,
  cloak = null,
}) {
  const back = useRef(null),
    fire = useRef(null),
    poked = useRef(-Infinity);
  useEffect(() => {
    const canvas = back.current;
    canvas.width = HERO.width;
    canvas.height = HERO.height;
    const shown =
      HERO.width *
      (canvas.parentNode.parentNode.clientWidth /
        canvas.parentNode.clientWidth || 1);
    paintHero(
      canvas.getContext("2d"),
      saved,
      Math.min(1, shown / 1520),
      guests ? guests.split("|") : [],
      dog,
      cloak,
    );
  }, [saved, guests, dog, cloak]);
  useEffect(() => {
    const canvas = fire.current;
    canvas.width = 480;
    canvas.height = 520;
    const ctx = canvas.getContext("2d");
    ctx.scale(2, 2);
    paintHeroFire(ctx, 1);
    if (!motion) return;
    let frame,
      last = 0;
    const draw = (now) => {
      if (now - last > 32 && document.visibilityState === "visible") {
        paintHeroFire(ctx, now / 1000, (now - poked.current) / 1000);
        last = now;
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [motion, burning]);
  // Poke the fire. The scene sits behind the words, so listen in front of it.
  useEffect(() => {
    const section = fire.current.closest(".hero-scene").parentNode;
    const poke = (e) => {
      if (e.target.closest("button, a")) return;
      const box = fire.current.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width,
        y = (e.clientY - box.top) / box.height;
      if (Math.abs(x - 0.5) > 0.24 || y < 0.35 || y > 0.98) return;
      poked.current = performance.now();
      soundEvent({ type: "stoke" });
    };
    section.addEventListener("click", poke);
    return () => section.removeEventListener("click", poke);
  }, []);
  return (
    <div className="hero-scene" aria-hidden="true">
      <div className="hero-canvas">
        <canvas ref={back} />
        <canvas ref={fire} className="hero-fire" />
        {festival() === "midwinter" && (
          <div className={`hero-snow ${motion ? "" : "still"}`} />
        )}
      </div>
    </div>
  );
}

// A small, true picture of each town: its own roads, trees and light.
export function TownScene({ town, saved, locked }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current,
      scale = 0.95;
    canvas.width = Math.round(SIZE * scale);
    canvas.height = Math.round(330 * scale);
    const ctx = canvas.getContext("2d");
    const map = createMap(town);
    const round = {
      ...map,
      town,
      rules: 5,
      layout: null,
      kit: "keeper",
      heart: 100,
      tier: 0,
      keepsakes: [],
      blessings: [],
      phase: "day",
      ruins: [],
      completed: saved ? TOWNS[town].nights : 0,
      slots: map.slots.map((slot) => {
        const type = saved
          ? ["wall", "tower", "farm", "lantern"][slot.index]
          : null;
        return {
          ...slot,
          building: type
            ? { type, branch: null, hp: BUILDINGS[type].hp }
            : null,
        };
      }),
    };
    // Farlight is framed higher, to show what it is named for.
    const top = town === "shore" ? 4 : 195;
    ctx.setTransform(scale, 0, 0, scale, 0, -top * scale);
    paintGround(ctx, town);
    paintBuildings(ctx, round);
    if (!saved || locked) {
      const shade = document.createElement("canvas");
      shade.width = shade.height = SIZE;
      paintLight(shade.getContext("2d"), { ...round, heart: locked ? 5 : 60 });
      ctx.globalAlpha = locked ? 1 : 0.5;
      ctx.drawImage(shade, 0, 0);
      ctx.globalAlpha = 1;
    }
  }, [town, saved, locked]);
  return <canvas className="town-scene" ref={ref} aria-hidden="true" />;
}
