import {
  AURA,
  SNUFF,
  ENEMIES,
  TOWNS,
  mapLanes,
  routePoint,
  wardenRank,
} from "../engine/content.js";
import {
  buildingRange,
  enemyPosition,
  planted,
  twinsPost,
  watchHp,
  WATCH_REST,
  WISP_TIME,
  BEAM,
  CALL,
  DOG,
  beamOf,
  TIDE,
  hasDog,
  VENT,
  ventIn,
  ventsOf,
  wardenReach,
} from "../engine/campaign.js";
import {
  SIZE,
  TAU,
  circle,
  ellipse,
  line,
  path,
  glow,
  pt,
  stamp,
} from "./art/shapes.js";
import { MILL, paintSails } from "./art/buildings.js";
import { paintDaylife } from "./art/daylife.js";
import { paintTraveller } from "./art/guests.js";
import {
  HEAD,
  WATCH,
  beginFrame,
  paintCreature,
  paintDog,
  paintBees,
  paintWarden,
  spriteScale,
} from "./art/creatures.js";
import { LIGHTHOUSE, coast } from "./art/ground.js";
import { flame } from "./art/fire.js";
import { boltStyle } from "./art/effects.js";

export { SIZE };
export { paintGround } from "./art/ground.js";
export { paintLight } from "./art/light.js";
import { candles } from "./art/buildings.js";
export { drawBuilding, paintBuildings } from "./art/buildings.js";

function roadLine(ctx, r, lane, color, width, steps = 24) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const p = pt(routePoint(lane, i / steps, r.town, r.rules || 2, r.layout));
    if (i) ctx.lineTo(p.x, p.y);
    else ctx.moveTo(p.x, p.y);
  }
  ctx.stroke();
}
function ring(ctx, x, y, radius, color, width, from = 0, to = TAU) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, radius, from, to);
  ctx.stroke();
}
function tag(ctx, text, x, y, color, back = "#1b1620e6") {
  ctx.font = "700 11px system-ui";
  ctx.textAlign = "center";
  const half = text.length * 3.7 + 7;
  ctx.fillStyle = back;
  ctx.fillRect(x - half, y - 11, half * 2, 15);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

// The protective veil is one cached image: its soft edge and dashed rim are
// among the most expensive shapes on the map.
let veilImage = null;
function veil(res) {
  if (veilImage?.res === res) return veilImage;
  const image = document.createElement("canvas"),
    half = Math.round(104 * res);
  image.width = image.height = half * 2;
  const ctx = image.getContext("2d");
  ctx.translate(half, half);
  ctx.scale(res, res);
  glow(ctx, 0, 0, 0.14 * SIZE, "#a9ecea", 0.19, 0.75);
  ctx.setLineDash([5, 7]);
  ring(ctx, 0, 0, 0.14 * SIZE, "#a9ecea88", 1.5);
  veilImage = { image, half, res };
  return veilImage;
}

// The Hearth's flame grows with each night held and gutters as it is hurt.
function hearth(ctx, r, clock, lively) {
  for (const a of [0.35, -0.35]) {
    ctx.save();
    ctx.translate(360, 362);
    ctx.rotate(a);
    ctx.fillStyle = "#4c3626";
    ctx.fillRect(-17, -3.5, 34, 7);
    ctx.fillStyle = "#7a5638";
    ctx.fillRect(-17, -3.5, 34, 2.4);
    ctx.restore();
  }
  if (r.phase === "lost") {
    // Out, but not cold: the coals still breathe, and the smoke still climbs.
    const breath = lively ? 0.5 + 0.5 * Math.sin(clock * 1.5) : 0.6;
    glow(ctx, 360, 358, 30, "#e0713c", 0.22 + breath * 0.2);
    for (let i = 0; i < 6; i++) {
      const f = lively ? (clock * 0.11 + i / 6) % 1 : (i + 0.5) / 6;
      ctx.globalAlpha = 0.24 * Math.min(1, f * 5) * (1 - f);
      circle(
        ctx,
        360 + Math.sin(f * 7 + 1) * (5 + f * 16) + f * 22,
        352 - f * 150,
        5 + f * 19,
        "#b9c3c4",
      );
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 5; i++)
      circle(
        ctx,
        346 + i * 7,
        359 - (i % 2) * 3,
        2.2,
        i % 2 ? "#ffb066" : `rgba(224,113,60,${0.45 + breath * 0.5})`,
      );
    return;
  }
  const size = (0.72 + 0.3 * (r.heart / 100)) * (1 + r.completed * 0.035);
  const t = lively ? clock : 0;
  const halo = 48 * size + (lively ? Math.sin(clock * 7) * 2 : 0);
  const { halo: warmth, tongues } = flame();
  glow(ctx, 360, 344, halo, warmth, 0.46);
  for (const [w, h, color, speed, offset] of [
    [15, 46, tongues[0], 5.1, 0],
    [11, 36, tongues[1], 6.7, 1.6],
    [7.4, 25, tongues[2], 8.3, 3.1],
    [3.8, 14, tongues[3], 9.7, 4.4],
  ]) {
    const sway = Math.sin(t * speed + offset) * w * 0.32,
      tall = h * size * (1 + Math.sin(t * speed * 1.37 + offset) * 0.09),
      half = w * size;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(360, 364);
    ctx.bezierCurveTo(
      360 - half * 1.7,
      362,
      360 - half,
      364 - tall * 0.55,
      360 + sway,
      364 - tall,
    );
    ctx.bezierCurveTo(
      360 + half * 0.7,
      364 - tall * 0.6,
      360 + half * 1.8,
      360,
      360,
      364,
    );
    ctx.fill();
  }
}
function beacon(ctx, r, clock, lively) {
  if (r.phase !== "won") return;
  const pulse = lively ? Math.sin(clock * 1.7) * 0.06 : 0;
  const beam = ctx.createLinearGradient(0, 350, 0, 0);
  beam.addColorStop(0, `rgba(${flame().beam},${0.85 + pulse})`);
  beam.addColorStop(1, `rgba(${flame().beam},0)`);
  for (const w of [12, 26, 44]) {
    ctx.globalAlpha = 0.45;
    path(
      ctx,
      [
        [360 - w * 0.4, 350],
        [360 - w * 1.5, 0],
        [360 + w * 1.5, 0],
        [360 + w * 0.4, 350],
      ],
      beam,
    );
  }
  ctx.globalAlpha = 1;
}
function candleFlames(ctx, r, clock, lively) {
  for (const [i, { x, y, lit }] of candles(r).entries())
    if (lit) {
      const h = lively ? Math.sin(clock * 9 + i * 2) * 2 : 0;
      ctx.drawImage(flameSprite(), x - 10, y - 20 - h, 20, 24 + h);
    }
}
let flameImage = null;
function flameSprite() {
  if (flameImage) return flameImage;
  flameImage = document.createElement("canvas");
  flameImage.width = 40;
  flameImage.height = 48;
  const ctx = flameImage.getContext("2d");
  ctx.scale(2, 2);
  glow(ctx, 10, 13, 10, "#ffce70", 0.6);
  ellipse(ctx, 10, 14, 2.8, 6, "#ffb257");
  ellipse(ctx, 10, 15.5, 1.4, 3.2, "#fff4c9");
  return flameImage;
}

function arrange(r, lanes, placed, effects, dt) {
  const walls = r.slots.filter((s) => s.building?.type === "wall");
  const queues = lanes.map(() => []);
  for (const p of placed) {
    const { enemy } = p;
    if (enemy.raid) continue;
    const n = Number(String(enemy.id).split("-").at(-1)) || 0;
    const blocked = walls.some(
      (s) =>
        enemy.type !== "moth" &&
        s.lane === enemy.lane &&
        Math.abs(s.progress - enemy.progress) < 0.006,
    );
    const ahead = queues[enemy.lane].filter(
      (q) => Math.abs(q - enemy.progress) < 0.012,
    ).length;
    queues[enemy.lane].push(enemy.progress);
    const wanted = Math.min(70, (blocked ? 24 : 0) + ahead * 15);
    const back = effects ? effects.stance(enemy.id, wanted, dt) : wanted;
    const lane = lanes[enemy.lane];
    const at = pt(
        routePoint(lane, enemy.progress, r.town, r.rules || 2, r.layout),
      ),
      behind = pt(
        routePoint(
          lane,
          Math.max(0, enemy.progress - 0.05),
          r.town,
          r.rules || 2,
          r.layout,
        ),
      );
    const d = Math.hypot(behind.x - at.x, behind.y - at.y);
    if (d < 0.5) continue;
    const ux = (behind.x - at.x) / d,
      uy = (behind.y - at.y) / d,
      side = ENEMIES[enemy.type].boss ? 0 : ((n * 2) % 5) - 2;
    p.x += ux * back - uy * side * 3.6;
    p.y += uy * back + ux * side * 3.6;
    p.left = Math.abs(ux) > 0.15 ? ux > 0 : p.x > 380;
  }
}

// The marsh comes up over the outer roads, foam first, and drains away again.
function paintTide(ctx, r, lanes, clock, lively) {
  if (r.town !== "marsh" || !(r.skies >= 7) || r.scenario) return;
  const level = Math.max(
    0,
    ...TIDE.at.map((at) =>
      Math.min(
        1,
        (r.waveTime - at + 3) / 3,
        (at + TIDE.lasts + 1.5 - r.waveTime) / 1.5,
      ),
    ),
  );
  if (level <= 0) return;
  const drift = lively ? clock * 9 : 0;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const lane of lanes) {
    const shore = TIDE.reach * (0.35 + 0.65 * level);
    const start = pt(routePoint(lane, 0, r.town, r.rules || 2, r.layout));
    const next = pt(routePoint(lane, 0.05, r.town, r.rules || 2, r.layout));
    const water = (width, color, dash = [], dx = 0, dy = 0) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.lineDashOffset = -drift - dx * 3;
      ctx.beginPath();
      // It runs on past the square, wherever the scenery does.
      ctx.moveTo(
        start.x * 25 - next.x * 24 + dx,
        start.y * 25 - next.y * 24 + dy,
      );
      for (let i = 0; i <= 10; i++) {
        const p = pt(
          routePoint(lane, (i / 10) * shore, r.town, r.rules || 2, r.layout),
        );
        ctx.lineTo(p.x + dx, p.y + 4 + dy);
      }
      ctx.stroke();
    };
    ctx.globalAlpha = level * 0.72;
    water(74, "#7fbdb52e");
    water(66, "#17505c");
    water(44, "#1f6570");
    ctx.globalAlpha = level * 0.6;
    water(1.8, "#bdeee6", [13, 34], -13, -7);
    water(1.8, "#bdeee6", [10, 41], 2, 1);
    water(1.8, "#bdeee6", [15, 37], 15, 8);
  }
  ctx.setLineDash([]);
  ctx.lineDashOffset = 0;
  ctx.globalAlpha = 1;
}
// The lighthouse beam lies along one road at a time and swings to the next.
function paintBeam(ctx, r, lanes, clock, lively, contrast) {
  const beam = beamOf(r);
  if (!beam) return;
  const x = LIGHTHOUSE.x,
    y = LIGHTHOUSE.y - LIGHTHOUSE.lamp + 3;
  const road = (lane, at) =>
    pt(routePoint(lanes[lane], at, r.town, r.rules || 2, r.layout));
  const swing = Math.max(0, 1 - beam.left / 0.9),
    f = swing * swing * (3 - 2 * swing);
  const here = road(beam.lane, 0.42),
    there = road(beam.next, 0.42);
  const to = {
    x: here.x + (there.x - here.x) * f,
    y: here.y + (there.y - here.y) * f,
  };
  const angle = Math.atan2(to.y - y, to.x - x),
    reach = Math.hypot(to.x - x, to.y - y) + 90;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.globalAlpha = 1 - f;
  ctx.beginPath();
  // The light runs on past the square, wherever the road does.
  const start = road(beam.lane, 0),
    next = road(beam.lane, 0.05);
  ctx.moveTo(start.x * 25 - next.x * 24, start.y * 25 - next.y * 24);
  for (let i = 0; i <= 12; i++) {
    const p = road(beam.lane, i / 12);
    ctx.lineTo(p.x, p.y);
  }
  for (const [w, color] of [
    [58, "#fff1b826"],
    [36, "#fff1b848"],
  ]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.stroke();
  }
  if (contrast) {
    ctx.setLineDash([10, 9]);
    ctx.strokeStyle = "#fff6cf";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.globalAlpha = lively ? 0.94 + 0.06 * Math.sin(clock * 9) : 1;
  ctx.translate(x, y);
  ctx.rotate(angle);
  const wash = ctx.createLinearGradient(0, 0, reach, 0);
  wash.addColorStop(0, "#fff6cfb8");
  wash.addColorStop(0.35, "#fff1b84a");
  wash.addColorStop(1, "#fff1b800");
  ctx.fillStyle = wash;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(reach, -reach * 0.2);
  ctx.lineTo(reach, reach * 0.2);
  ctx.lineTo(0, 4);
  ctx.fill();
  ctx.restore();
  glow(ctx, x, y, 34, "#fff3c2", 0.95);
  circle(ctx, x, y, 5.5, "#fffbe8");
}
// Two thin lines of surf that breathe along the sand.
function paintSurf(ctx, clock) {
  for (const [out, phase] of [
    [4, 0],
    [15, 2.4],
  ]) {
    const breath = Math.sin(clock * 0.7 + phase);
    ctx.globalAlpha = 0.4 + 0.25 * breath;
    ctx.strokeStyle = "#eefaf0";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let y = -10; y <= SIZE + 10; y += 26) {
      const x = coast(y) + out - breath * 5 + Math.sin(y * 0.05 + phase) * 3;
      if (y < 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
// A crack in the road: dull by day, and brighter as the next burst nears.
function paintVent(ctx, r, vent, clock, lively) {
  const { x, y } = pt(vent);
  const left = r.phase === "night" ? ventIn(vent, r.waveTime) : VENT.every;
  const heat = Math.max(0, 1 - left / 3.5);
  const beat = lively ? 0.5 + 0.5 * Math.sin(clock * (3 + heat * 12)) : 0.5;
  const crack = [
    [x - 25, y + 5],
    [x - 14, y - 3],
    [x - 5, y + 4],
    [x + 6, y - 5],
    [x + 14, y + 3],
    [x + 26, y - 4],
  ];
  glow(ctx, x, y, 30 + heat * 26, "#ff8a3d", 0.3 + heat * 0.5);
  line(ctx, crack, "#1a0f0c", 10);
  line(ctx, crack, "#c8451f", 5.5);
  ctx.globalAlpha = 0.35 + 0.35 * beat + 0.3 * heat;
  line(ctx, crack, heat > 0 ? "#ffe39a" : "#ff9a4a", 2.4);
  ctx.globalAlpha = 1;
  if (heat > 0) {
    ctx.globalAlpha = heat;
    ring(ctx, x, y, VENT.reach * SIZE, "#ffb066", 2);
    ctx.globalAlpha = 1;
  }
}
export function paintLiving(
  ctx,
  r,
  previous,
  mix,
  {
    selected = null,
    motion = true,
    clock = 0,
    effectTimes = null,
    intensity = 1,
    contrast = false,
    effects = null,
    dt = 0.016,
    bleed = 0,
    petted = 1,
  } = {},
) {
  ctx.clearRect(-SIZE, 0, SIZE * 3, SIZE);
  beginFrame();
  const lanes = mapLanes(r.town);
  const lively = motion && intensity > 0;
  const night = r.phase === "night";
  const activeRoad = night
    ? r.warden.deployed
      ? r.warden.lane
      : null
    : r.slots.find((s) => s.id === selected)?.lane;
  if (contrast)
    for (const lane of lanes) roadLine(ctx, r, lane, "#f4e8ba88", 3);
  if (Number.isInteger(activeRoad) && lanes[activeRoad]) {
    if (lively) {
      ctx.setLineDash([14, 16]);
      ctx.lineDashOffset = -clock * 26;
    }
    roadLine(ctx, r, lanes[activeRoad], contrast ? "#adffdc" : "#a4eed68c", 4);
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
  }
  const chosen = selected && r.slots.find((s) => s.id === selected);
  if (chosen) {
    const p = pt(chosen);
    const range = chosen.building && buildingRange(chosen.building, r, chosen);
    if (range) {
      circle(ctx, p.x, p.y, range * SIZE, "#ffe9a21a");
      ring(ctx, p.x, p.y, range * SIZE, "#ffe9a2a8", 1.8);
    }
    ring(ctx, p.x, p.y, 31, "#fff1bb", 2.4);
  }
  // Tie lines show which towers stand inside a lantern's field.
  if (chosen?.building?.type === "lantern" || contrast)
    for (const lamp of r.slots.filter(
      (s) => s.building?.type === "lantern" && (contrast || s.id === selected),
    ))
      for (const tower of r.slots.filter(
        (s) =>
          s.building?.type === "tower" &&
          Math.hypot(s.x - lamp.x, s.y - lamp.y) <=
            buildingRange(lamp.building, r),
      )) {
        ctx.setLineDash([3, 7]);
        line(
          ctx,
          [
            [lamp.x * SIZE, lamp.y * SIZE],
            [tower.x * SIZE, tower.y * SIZE],
          ],
          "#ffe59b",
          2,
        );
        ctx.setLineDash([]);
      }
  if (r.town === "first" || r.town === "meadow")
    paintSails(ctx, lively ? clock * (night ? 0.9 : 0.55) : 0.5);
  if (lively && !["night", "lost"].includes(r.phase)) {
    paintDaylife(ctx, r, lanes, clock);
    for (const [i, [x, y]] of [
      [0, [320, 362]],
      [1, [399, 351]],
      [2, [362, 389]],
    ])
      for (let j = 0; j < 4; j++) {
        const f = (clock * 0.22 + j * 0.25 + i * 0.1) % 1;
        circle(
          ctx,
          x + Math.sin(f * 5 + i) * 5 + f * 8,
          y - f * 34,
          2.5 + f * 6,
          `rgba(235,235,220,${(1 - f) * 0.2})`,
        );
      }
  }
  if (r.town === "shore") paintSurf(ctx, lively ? clock : 0);
  hearth(ctx, r, clock, lively);
  candleFlames(ctx, r, clock, lively);
  beacon(ctx, r, clock, lively);

  const before = new Map(previous?.enemies.map((e) => [e.id, e]) || []);
  const placed = r.enemies
    .map((enemy) => {
      const old = before.get(enemy.id);
      const at = enemyPosition(r, enemy),
        from = old ? enemyPosition(r, old) : at;
      return {
        enemy,
        moving:
          motion &&
          !r.paused &&
          enemy.stun <= 0 &&
          Math.hypot(at.x - from.x, at.y - from.y) > 1e-5,
        left: from.x > at.x + 1e-6 || (from.x === at.x && at.x > 0.53),
        ...pt({
          x: from.x + (at.x - from.x) * mix,
          y: from.y + (at.y - from.y) * mix,
        }),
      };
    })
    .sort((a, b) => b.enemy.progress - a.enemy.progress);
  arrange(r, lanes, placed, effects, dt);
  placed.sort((a, b) => a.y - b.y);
  effects?.remember(placed);
  for (const vent of ventsOf(r)) paintVent(ctx, r, vent, clock, lively);
  if (night) paintTide(ctx, r, lanes, clock, lively);
  if (night) paintBeam(ctx, r, lanes, clock, lively, contrast);
  // Where the scenery runs on beside the square, they are seen coming.
  const entering = bleed > 40 ? 0.55 : 0.15;
  if (night && bleed > 40) {
    const then = previous?.phase === "night" ? previous.waveTime : r.waveTime;
    const now = then + (r.waveTime - then) * mix;
    for (const spawn of r.wave) {
      if (spawn.spawned || spawn.at - now > 5) continue;
      const lane = lanes[spawn.lane];
      const from = pt(routePoint(lane, 0, r.town, r.rules || 2, r.layout));
      const to = pt(routePoint(lane, 0.02, r.town, r.rules || 2, r.layout));
      const away =
        Math.max(0, spawn.at - now) * ENEMIES[spawn.type].speed * 0.405 * SIZE;
      const step = away / Math.hypot(to.x - from.x, to.y - from.y);
      const x = from.x - (to.x - from.x) * step;
      const y = from.y - (to.y - from.y) * step;
      const fade = entering * Math.min(1, (bleed - away) / (bleed * 0.7));
      if (fade <= 0.02 || y < -30 || y > SIZE + 40) continue;
      paintCreature(ctx, spawn, x, y, clock, {
        left: to.x < from.x,
        moving: motion && !r.paused,
        fade,
      });
    }
  }
  // A lamp that has been put out: cold glass and a thread of smoke.
  for (const id of r.tonight?.dark || []) {
    const slot = r.slots.find((s) => s.id === id);
    if (!slot?.building) continue;
    const { x, y } = pt(slot);
    ellipse(ctx, x + 14, y - 19, 6, 7, "#1b2036d9");
    for (let i = 0; i < 3; i++) {
      const f = lively ? (clock * 0.5 + i / 3) % 1 : i / 3;
      ctx.globalAlpha = (1 - f) * 0.45;
      circle(
        ctx,
        x + 14 + Math.sin(f * 5 + i) * 4,
        y - 30 - f * 24,
        2 + f * 4,
        "#aab0cc",
      );
    }
    ctx.globalAlpha = 1;
  }
  for (const p of placed) {
    const { enemy } = p;
    if (enemy.type === "mist" && enemy.stun <= 0) {
      const { image, half, res } = veil(spriteScale());
      stamp(ctx, image, p.x, p.y, res, half, half);
      if (contrast) ring(ctx, p.x, p.y, AURA * SIZE, "#e2ffff", 1.5);
    }
    if (enemy.type === "snuffer" && enemy.stun <= 0) {
      // The dark it brings along, drawn in toward the cone it carries.
      const f = lively ? 1 - ((clock * 0.6) % 1) : 0.7;
      ctx.globalAlpha = 0.6 * (1 - Math.abs(f * 2 - 1));
      ring(ctx, p.x, p.y, 24 + f * (SNUFF * SIZE - 24), "#8f97c4", 2);
      ctx.globalAlpha = 1;
      if (contrast) ring(ctx, p.x, p.y, SNUFF * SIZE, "#d5daff", 1.5);
    }
    if (enemy.type === "herald" && enemy.stun <= 0) {
      const f = lively ? (clock * 1.2) % 1 : 0.8;
      ctx.globalAlpha = lively ? (1 - f) * 0.7 : 0.5;
      ring(ctx, p.x, p.y, 20 + f * (AURA * SIZE - 20), "#ff9b7c", 2.6);
      ctx.globalAlpha = 1;
      if (contrast) ring(ctx, p.x, p.y, AURA * SIZE, "#ffd2c2", 1.5);
    }
  }
  for (const p of placed) {
    const { enemy } = p,
      top = p.y - HEAD[enemy.type];
    if (enemy.raid) {
      const farm = r.slots.find((s) => s.id === enemy.raid);
      if (farm) {
        ctx.setLineDash([4, 4]);
        line(
          ctx,
          [
            [p.x, p.y],
            [farm.x * SIZE, farm.y * SIZE],
          ],
          "#ffa88d",
          2,
        );
        ctx.strokeRect(farm.x * SIZE - 30, farm.y * SIZE - 27, 60, 53);
        ctx.setLineDash([]);
      }
    }
    if (enemy.dive > 0) {
      // Under the water: a pool that travels, rings, and the tips of her crown.
      const f = lively ? (clock * 0.7) % 1 : 0.5;
      ctx.save();
      ctx.translate(p.x, p.y + 10);
      ctx.scale(1, 0.42);
      circle(ctx, 0, 0, 46, "#8fe6d4");
      circle(ctx, 0, 0, 42, "#1f6a6c");
      circle(ctx, 0, 4, 31, "#0f3b40");
      for (const age of [f, (f + 0.5) % 1]) {
        ctx.globalAlpha = 1 - age;
        ring(ctx, 0, 0, 30 + age * 46, "#c9fff2", 3.4);
      }
      ctx.restore();
      for (const x of [-12, -6, 0, 6, 12]) {
        const top = p.y - 6 + Math.abs(x) * 0.7;
        line(
          ctx,
          [
            [p.x + x, p.y + 12],
            [p.x + x * 1.15, top],
          ],
          "#a5bd74",
          2,
        );
        line(
          ctx,
          [
            [p.x + x * 1.15, top + 5],
            [p.x + x * 1.15, top - 2],
          ],
          "#a86c43",
          4,
        );
      }
      continue;
    }
    if (enemy.type === "elder" && enemy.stun <= 0 && enemy.call < 2.5) {
      // The lamp brightens before it is lifted.
      const f = 1 - enemy.call / 2.5;
      ctx.globalAlpha = 0.35 + 0.65 * f;
      ring(ctx, p.x, p.y, 66 - f * 30, "#bdf4ff", 2 + f * 2);
      ctx.globalAlpha = 1;
      glow(ctx, p.x, p.y - 36, 26 + f * 34, "#9fefff", 0.3 + f * 0.6);
    }
    if (enemy.wisp && r.skies >= 5) {
      // It carries somebody's light, and drops it when banished.
      const bob = lively ? Math.sin(clock * 3 + p.x) * 2 : 0;
      glow(ctx, p.x + 13, p.y - 24 + bob, 15, "#bff7ff", 0.75);
      circle(ctx, p.x + 13, p.y - 24 + bob, 2.8, "#f3ffff");
    }
    // Once the fire is out they have what they came for, and thin away.
    const over = r.phase === "lost";
    paintCreature(ctx, enemy, p.x, p.y, clock, {
      left: p.left,
      moving: p.moving,
      fade: over ? 0.3 : Math.min(1, entering + enemy.progress / 0.045),
    });
    if (over) continue;
    if (contrast)
      ring(ctx, p.x, p.y, enemy.type === "brute" ? 27 : 21, "#ffffff", 2);
    if (enemy.id === r.warden.targetEnemy)
      path(
        ctx,
        [
          [p.x - 8, top - 13],
          [p.x, top - 6],
          [p.x + 8, top - 13],
        ],
        null,
        "#9ff5e0",
        3,
        false,
      );
    if (enemy.burn > 0)
      for (let i = 0; i < 3; i++)
        ellipse(
          ctx,
          p.x - 8 + i * 8,
          p.y + 4 - ((clock * 26 + i * 7) % 16),
          2.6,
          5,
          "#ffad5c",
        );
    if (enemy.hp < enemy.maxHp && !ENEMIES[enemy.type].boss) {
      const w = enemy.type === "brute" ? 36 : 24;
      ctx.fillStyle = "#12100f";
      ctx.fillRect(p.x - w / 2 - 1, top - 4, w + 2, 5);
      ctx.fillStyle = "#f08f7f";
      ctx.fillRect(p.x - w / 2, top - 3, (w * enemy.hp) / enemy.maxHp, 3);
    }
    if (enemy.stun > 0) {
      for (let i = 0; i < 3; i++) {
        const a = (lively ? clock * 4 : 0) + (i * TAU) / 3;
        circle(
          ctx,
          p.x + Math.cos(a) * 14,
          top + 2 + Math.sin(a) * 4,
          2.6,
          "#d2fff0",
        );
      }
    } else if (enemy.warned) {
      const def = ENEMIES[enemy.type];
      const f = 1 - Math.max(0, enemy.windup) / Math.min(1.1, def.interval);
      ring(ctx, p.x, p.y, 34, "#2a1512b0", 7);
      ring(
        ctx,
        p.x,
        p.y,
        34,
        "#ffc67d",
        5,
        -Math.PI / 2,
        -Math.PI / 2 + f * TAU,
      );
    } else if (enemy.windup < ENEMIES[enemy.type].interval - 0.05)
      ring(
        ctx,
        p.x,
        p.y,
        23,
        "#f6b195b0",
        2.2,
        -Math.PI / 2,
        -Math.PI / 2 + (1 - enemy.windup / ENEMIES[enemy.type].interval) * TAU,
      );
  }

  const old = previous?.warden ?? r.warden;
  const w = {
    x: (old.x + (r.warden.x - old.x) * mix) * SIZE,
    y: (old.y + (r.warden.y - old.y) * mix) * SIZE,
  };
  // Before the first order he waits by the fire rather than in it, and when
  // it goes out he comes back to it.
  if (
    r.phase === "lost" ||
    (Math.hypot(w.x - 360, w.y - 367) < 30 && !r.warden.deployed)
  ) {
    w.x = 402;
    w.y = 338;
  }
  // Standing beside a foe, not on top of it, keeps both silhouettes readable.
  const foe = placed.find((p) => p.enemy.id === r.warden.targetEnemy);
  const gap = foe ? Math.hypot(foe.x - w.x, foe.y - w.y) : 99;
  const reach = foe && ENEMIES[foe.enemy.type].boss ? 46 : 32;
  if (foe && gap < reach) {
    const toHearth = Math.atan2(362 - foe.y, 360 - foe.x) - 0.55;
    const push = reach - gap;
    w.x += Math.cos(toHearth) * push;
    w.y += Math.sin(toHearth) * push;
  }
  const travelling =
    motion &&
    !r.paused &&
    night &&
    Math.hypot(r.warden.x - old.x, r.warden.y - old.y) > 1e-4;
  if (r.warden.deployed && night) {
    const target = pt({ x: r.warden.targetX, y: r.warden.targetY });
    if (Math.hypot(target.x - w.x, target.y - w.y) > 22) {
      ctx.setLineDash([4, 6]);
      line(
        ctx,
        [
          [w.x, w.y],
          [target.x, target.y],
        ],
        "#a1e7d8",
        2,
      );
      ctx.setLineDash([]);
      line(
        ctx,
        [
          [target.x, target.y],
          [target.x, target.y - 20],
        ],
        "#b6efdf",
        2.4,
      );
      path(
        ctx,
        [
          [target.x + 1, target.y - 20],
          [target.x + 15, target.y - 15],
          [target.x + 1, target.y - 10],
        ],
        "#7fd8c3",
      );
    }
    ring(
      ctx,
      w.x,
      w.y,
      wardenReach(r) * SIZE,
      contrast ? "#b6ffec" : "#a7ddd066",
      1.2,
    );
    glow(ctx, w.x, w.y - 8, 52, "#ffe2a0", 0.24);
    if (r.blessings.includes("lamp"))
      glow(ctx, w.x, w.y - 10, 84, "#ffcf7a", 0.42);
    if (r.blessings.includes("stand"))
      circle(ctx, w.x, w.y, wardenReach(r) * SIZE, "#8fe6d614");
    // Set on his feet: two short marks either side, like boots dug in.
    if (planted(r))
      for (const side of [-1, 1])
        line(
          ctx,
          [
            [w.x + side * 15, w.y + 15],
            [w.x + side * 24, w.y + 10],
            [w.x + side * 27, w.y + 1],
          ],
          "#c6fff0",
          3,
        );
    ring(
      ctx,
      w.x,
      w.y + 2,
      21,
      "#9ff5e0",
      2.4,
      -Math.PI / 2,
      -Math.PI / 2 +
        TAU *
          Math.max(
            0,
            1 -
              r.warden.cooldown / (r.blessings.includes("steady") ? 0.85 : 1.1),
          ),
    );
  }
  // Relieved of his watch, he sits by the fire at last.
  if (r.town === "shore" && r.phase === "won")
    paintCreature(ctx, { type: "elder", id: "0" }, 300, 352, 0, {
      left: false,
      moving: false,
    });
  if (hasDog(r)) {
    const dog = r.tonight.dog || DOG.home,
      was = previous?.tonight?.dog || dog;
    const at = pt({
      x: was.x + (dog.x - was.x) * mix,
      y: was.y + (dog.y - was.y) * mix,
    });
    const foe = dog.foe && placed.find((p) => p.enemy.id === dog.foe);
    // She stands in front of whoever she is holding, on the Hearth side.
    if (foe && dog.hold > 0) {
      const a = Math.atan2(362 - foe.y, 360 - foe.x) + 0.6;
      at.x = foe.x + Math.cos(a) * 25;
      at.y = foe.y + Math.sin(a) * 25;
    }
    const hop = petted < 1 && lively ? Math.abs(Math.sin(petted * TAU)) * 9 : 0;
    paintDog(ctx, at.x, at.y, lively ? clock : 0, {
      left: foe ? foe.x < at.x : dog.x < was.x,
      moving:
        night &&
        !r.paused &&
        motion &&
        Math.hypot(dog.x - was.x, dog.y - was.y) > 1e-4,
      hold: dog.hold > 0,
      hop,
    });
    if (petted < 1) {
      ctx.globalAlpha = Math.min(1, (1 - petted) * 2);
      const y = at.y - 26 - (lively ? petted * 16 : 6);
      circle(ctx, at.x + 5, y, 4.4, "#ff9b8c");
      circle(ctx, at.x + 12, y, 4.4, "#ff9b8c");
      path(
        ctx,
        [
          [at.x + 1.2, y + 2],
          [at.x + 15.8, y + 2],
          [at.x + 8.5, y + 10],
        ],
        "#ff9b8c",
      );
      ctx.globalAlpha = 1;
    }
  }
  const guest = night && r.tonight.guest;
  if (guest?.state === "walking") {
    const was = previous?.tonight?.guest || guest;
    const on = (progress) =>
      pt(routePoint(lanes[guest.lane], progress, r.town, r.rules, r.layout));
    const at = on(was.progress + (guest.progress - was.progress) * mix),
      ahead = on(Math.min(1, guest.progress + 0.02));
    // They keep to the verge, where a crowd on the road does not hide them.
    const way = Math.atan2(ahead.y - at.y, ahead.x - at.x);
    at.x += Math.sin(way) * 26;
    at.y -= Math.cos(way) * 26;
    paintTraveller(ctx, guest.name, at.x, at.y, lively ? clock : 0, {
      left: ahead.x < at.x,
      moving: !guest.waiting && !r.paused,
      fear: guest.fear,
    });
    if (contrast)
      ring(ctx, at.x, at.y - 12, 24, guest.fear > 0 ? "#ffb08c" : "#ffe08a", 3);
  }
  paintWarden(ctx, w.x, w.y, clock, {
    left: foe ? foe.x < w.x : r.warden.targetX * SIZE < w.x - 1,
    moving: travelling,
    strike: effects?.strike() || 0,
    rank: r.rules >= 5 ? wardenRank(r.stats.wardenKills) : 0,
  });

  const post = night && r.rules >= 5 && twinsPost(r);
  if (post) {
    const { x, y } = pt(post);
    const blow = r.events.findLast(
      (e) => e.type === "hit" && e.source === "twins",
    );
    const swing = blow ? Math.max(0, 1 - (r.time - blow.time) / 0.25) : 0;
    for (const [i, dx, dy] of [
      [0, -13, -5],
      [1, 12, 5],
    ])
      paintWarden(ctx, x + dx, y + dy, clock + i, {
        left: blow ? blow.to.x < post.x : i === 0,
        moving: false,
        strike: swing,
        rank: 4,
      });
  }
  for (const wisp of night ? r.wisps || [] : []) {
    const { x, y } = pt(wisp);
    const bob = lively ? Math.sin(clock * 2.6 + x) * 3 : 0;
    glow(ctx, x, y - 6 + bob, 30, "#9fefff", 0.9);
    circle(ctx, x, y - 6 + bob, 5.4, "#d9fbff");
    circle(ctx, x, y - 6 + bob, 2.6, "#ffffff");
    ring(
      ctx,
      x,
      y - 6 + bob,
      12,
      "#c8f8ff",
      2,
      -Math.PI / 2,
      -Math.PI / 2 + (TAU * Math.max(0, wisp.ttl)) / WISP_TIME,
    );
  }
  for (const slot of r.slots) {
    if (slot.building?.type !== "lodge") continue;
    const door = pt(slot);
    const before = previous?.slots.find((s) => s.id === slot.id)?.building
      ?.watch;
    for (const i of [0, 1]) {
      const one = night && slot.building.watch?.[i];
      if (!one || one.rest > 0) {
        // By the door: waiting for dusk, or getting their breath back.
        const x = door.x + (i ? 24 : -24),
          y = door.y + 16;
        paintWarden(ctx, x, y, clock + i, {
          left: !i,
          moving: false,
          rank: WATCH + i,
        });
        if (one) {
          ring(ctx, x, y - 34, 6, "#0c1a1cb0", 4);
          ring(
            ctx,
            x,
            y - 34,
            6,
            "#ffd58a",
            2.6,
            -Math.PI / 2,
            -Math.PI / 2 + TAU * (1 - one.rest / WATCH_REST),
          );
        }
        continue;
      }
      const was = before?.[i]?.rest === 0 ? before[i] : one;
      const x = (was.x + (one.x - was.x) * mix) * SIZE,
        y = (was.y + (one.y - was.y) * mix) * SIZE;
      const foe = one.foe && r.enemies.find((e) => e.id === one.foe);
      const at = foe && pt(enemyPosition(r, foe));
      paintWarden(ctx, x, y, clock + i, {
        left: at ? at.x < x : !i,
        moving: Math.hypot(one.x - was.x, one.y - was.y) > 1e-4,
        strike: foe ? Math.max(0, (one.cooldown - 0.75) * 4) : 0,
        rank: WATCH + i,
      });
      const full = watchHp(slot.building, r.kit);
      if (one.hp < full) {
        ctx.fillStyle = "#0c1a1ccc";
        ctx.fillRect(x - 11, y - 34, 22, 4);
        ctx.fillStyle = "#a9d98f";
        ctx.fillRect(x - 10, y - 33, (20 * Math.max(0, one.hp)) / full, 2);
      }
    }
  }
  for (const slot of r.slots) {
    if (slot.building?.type !== "skep") continue;
    const now = (night && slot.building.swarm) || slot;
    const was =
      (night &&
        previous?.slots.find((s) => s.id === slot.id)?.building?.swarm) ||
      now;
    const out = Boolean(now.foe);
    paintBees(
      ctx,
      (was.x + (now.x - was.x) * mix) * SIZE,
      (was.y + (now.y - was.y) * mix) * SIZE - (out ? 14 : 12),
      clock,
      out ? 15 : 5,
    );
  }
  // The warning goes over whoever is standing in front of it.
  for (const { enemy, x, y } of placed)
    if (
      r.phase !== "lost" &&
      enemy.warned &&
      enemy.stun <= 0 &&
      !(enemy.dive > 0)
    )
      tag(
        ctx,
        "STRIKE",
        x,
        y > 610 ? y - HEAD[enemy.type] - 18 : y + 46,
        "#ffe5b6",
      );
  for (const e of r.events) {
    const age = effectTimes
      ? clock - (effectTimes.get(e.id) ?? clock)
      : r.time - e.time;
    if (age < 0 || age > 0.75) continue;
    ctx.globalAlpha = 1 - age / 0.75;
    if (e.type === "shot" && e.from && e.to) {
      const f = age / 0.15;
      if (f < 1 || !motion)
        bolt(ctx, r, e, motion ? f : 1, effects?.where(e.enemy));
    } else if (e.type === "hit" && e.from && e.to && age < 0.45) {
      const to = effects?.where(e.enemy) || pt(e.to),
        from = pt(e.from);
      const warden = e.source === "warden";
      if (warden && age < 0.24) {
        const a = Math.atan2(to.y - from.y, to.x - from.x);
        ctx.globalAlpha = 1 - age / 0.24;
        ring(
          ctx,
          to.x - Math.cos(a) * 14,
          to.y - Math.sin(a) * 14,
          24,
          "#d8fff3",
          5,
          a - 0.9,
          a - 0.9 + Math.min(1, age / 0.1) * 1.8,
        );
      } else if (!warden)
        ring(ctx, to.x, to.y, 7 + (lively ? age * 24 : 0), "#ffe2a0", 2);
      if (!motion)
        line(
          ctx,
          [
            [from.x, from.y],
            [to.x, to.y],
          ],
          "#ffe2a0",
          1,
        );
    } else if (["bite", "fall"].includes(e.type) && Number.isFinite(e.x)) {
      const p = pt(e);
      ring(ctx, p.x, p.y, 30, "#ffc0a4", 3);
      if (e.type === "fall") {
        line(
          ctx,
          [
            [p.x - 12, p.y - 10],
            [p.x + 12, p.y + 10],
          ],
          "#ffc0a4",
          4,
        );
        line(
          ctx,
          [
            [p.x + 12, p.y - 10],
            [p.x - 12, p.y + 10],
          ],
          "#ffc0a4",
          4,
        );
      }
    } else if (e.type === "burst") flare(ctx, r, lanes[e.lane], age, lively);
    else if (
      ["build", "repair", "upgrade"].includes(e.type) &&
      Number.isFinite(e.x)
    )
      ring(
        ctx,
        e.x * SIZE,
        e.y * SIZE,
        20 + (lively ? age * 26 : 0),
        "#f3de9e",
        2.4,
      );
    else if (e.type === "toll" && Number.isFinite(e.x)) {
      const f = lively ? Math.min(1, age / 0.6) : 0.7;
      ring(ctx, e.x * SIZE, e.y * SIZE - 8, f * 0.2 * SIZE, "#ffe2a0", 4);
      ring(ctx, e.x * SIZE, e.y * SIZE - 8, f * 0.14 * SIZE, "#fff4cf", 2);
    } else if (e.type === "lastlight") {
      const f = lively ? age / 0.75 : 0.6;
      ring(ctx, 360, 355, 40 + f * 330, "#fff0bd", 14 * (1 - f) + 2);
      ring(ctx, 360, 355, 30 + f * 250, "#ffb95c", 9 * (1 - f) + 2);
    } else if (["call", "split"].includes(e.type) && Number.isFinite(e.x))
      ring(
        ctx,
        e.x * SIZE,
        e.y * SIZE - 6,
        16 + (lively ? age * 60 : 20),
        e.type === "call" ? "#d5e6ff" : "#ffe0a0",
        2.6,
      );
    else if (e.type === "heart")
      ring(ctx, 360, 360, 58 + (lively ? age * 30 : 0), "#ff9d80", 5);
    else if (e.type === "rally" && Number.isFinite(e.x))
      ring(
        ctx,
        e.x * SIZE,
        e.y * SIZE,
        34 - (lively ? age * 26 : 0),
        "#a1e7d8",
        2.6,
      );
    ctx.globalAlpha = 1;
  }
}
function bolt(ctx, r, e, f, shown) {
  const from = pt(e.from),
    to = shown || pt(e.to);
  const y0 = from.y - 26;
  const x = from.x + (to.x - from.x) * f,
    y = y0 + (to.y - y0) * f;
  const dx = to.x - from.x,
    dy = to.y - y0,
    d = Math.hypot(dx, dy) || 1;
  const style = boltStyle(r, e);
  if (style === "pierce") {
    line(
      ctx,
      [
        [from.x, y0],
        [x, y],
      ],
      "#ffe9a555",
      7,
    );
    line(
      ctx,
      [
        [from.x, y0],
        [x, y],
      ],
      "#fff7d6",
      2.4,
    );
    circle(ctx, x, y, 5, "#fffbe6");
    return;
  }
  const tail = style === "volley" ? 13 : 19;
  line(
    ctx,
    [
      [x - (dx / d) * tail, y - (dy / d) * tail],
      [x, y],
    ],
    style === "volley" ? "#bff0dd" : "#ffe2a0",
    2.6,
  );
  circle(ctx, x, y, 2.6, "#fff4c4");
}
// A flare rolls outward from the Hearth along the whole road.
function flare(ctx, r, lane, age, lively) {
  if (!lane) return;
  const reach = lively ? Math.min(1, age / 0.34) : 1;
  const points = [];
  for (let i = 0; i <= 24; i++) {
    const at = 1 - (i / 24) * reach;
    const p = pt(routePoint(lane, at, r.town, r.rules || 2, r.layout));
    points.push([p.x, p.y]);
  }
  line(ctx, points, "#ffb95c40", lively ? 46 : 14);
  line(ctx, points, "#ffe3a080", lively ? 24 : 8);
  line(ctx, points, "#fffbe4", lively ? 7 : 3);
  const [x, y] = points.at(-1);
  circle(ctx, x, y, lively ? 26 : 10, "#fff6d0a0");
  ring(ctx, 360, 355, 40 + (lively ? age * 90 : 0), "#ffecb0", 4);
}
export { MILL };
