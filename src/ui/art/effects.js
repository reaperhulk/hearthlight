import { BUILDINGS, RANKS } from "../../engine/content.js";
import { farmIncome } from "../../engine/campaign.js";
import { SIZE, TAU, circle, pt } from "./shapes.js";

const MAX_PARTICLES = 180,
  MAX_LABELS = 24;
// Embers over the ridge and cold sparks over the hollow; fireflies elsewhere.
const MOTES = { ridge: "#ff9d5c", hollow: "#b79cf0" };

// Cosmetic only: particles read events and never influence the simulation.
export function createEffects() {
  let particles = [],
    labels = [],
    shake = 0,
    last = null,
    strikeAt = -10,
    ambientAt = 0;
  const seen = new Set(),
    stances = new Map(),
    shown = new Map();
  const spray = (n, make) => {
    for (let i = 0; i < n && particles.length < MAX_PARTICLES; i++)
      particles.push({ age: 0, drag: 1.6, lift: 0, ...make(i) });
  };
  const burst = (
    x,
    y,
    n,
    colors,
    { speed = 60, life = 0.6, size = 2.6, lift = 0, drag = 2.4 } = {},
  ) =>
    spray(n, () => {
      const a = Math.random() * TAU,
        v = speed * (0.35 + Math.random() * 0.75);
      return {
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v * 0.75,
        life: life * (0.6 + Math.random() * 0.7),
        size: size * (0.6 + Math.random() * 0.8),
        color: colors[Math.floor(Math.random() * colors.length)],
        lift,
        drag,
      };
    });
  const label = (x, y, text, color, size = 15) => {
    labels.push({ x, y, text, color, size, age: 0 });
    if (labels.length > MAX_LABELS) labels.shift();
  };
  const react = (e, r, amount) => {
    const n = (count) => Math.ceil(count * amount);
    const p = Number.isFinite(e.x) ? pt(e) : null;
    switch (e.type) {
      case "build":
      case "upgrade":
      case "repair":
        if (p)
          burst(
            p.x,
            p.y + 8,
            n(e.type === "repair" ? 8 : 14),
            e.type === "build"
              ? ["#d8c79b", "#b49a6d", "#8f7a55"]
              : ["#ffe9a6", "#f6c766", "#fff6d8"],
            { speed: 70, lift: e.type === "build" ? 10 : -55 },
          );
        break;
      case "hit": {
        const to = shown.get(e.enemy) || pt(e.to);
        if (e.source === "warden") strikeAt = 0;
        burst(
          to.x,
          to.y,
          n(e.source === "warden" ? 6 : 4),
          e.source === "warden"
            ? ["#c6fff0", "#8ce8d3"]
            : ["#ffe9ad", "#ffc56e"],
          { speed: 85, life: 0.32, size: 2 },
        );
        break;
      }
      case "banish":
        if (p)
          burst(p.x, p.y, n(13), ["#d9d0ff", "#a89cd8", "#fff2c4"], {
            speed: 48,
            life: 0.95,
            size: 3.4,
            lift: -48,
            drag: 1.7,
          });
        break;
      case "bite":
        burst(
          p.x,
          p.y,
          n(e.damage > 15 ? 12 : 5),
          e.material === "farm"
            ? ["#8bb16b", "#6b5138"]
            : ["#cba777", "#8f6f49"],
          { speed: 75, life: 0.45, lift: 90 },
        );
        if (e.damage > 10) {
          label(p.x, p.y - 26, `−${e.damage}`, "#ffc4a0", 14);
          shake = Math.max(shake, 0.35);
        }
        break;
      case "wisp":
        burst(p.x, p.y, n(16), ["#d9fbff", "#8fe6f5", "#ffffff"], {
          speed: 85,
          life: 0.7,
          lift: 40,
        });
        label(p.x, p.y - 24, `+${e.glow} Glow`, "#d9fbff", 15);
        break;
      case "guest":
        burst(p.x, p.y, n(18), ["#ffe7ac", "#ffd58a", "#fff6d8"], {
          speed: 60,
          life: 1.1,
          lift: 60,
        });
        label(p.x, p.y - 34, `Safe · +${e.glow} Glow`, "#ffe7ac", 15);
        break;
      case "hidden":
        burst(p.x, p.y, n(9), ["#6f7f6a", "#4f5f50"], {
          speed: 45,
          life: 0.7,
        });
        label(p.x, p.y - 30, "Hid in the trees", "#cfd8c4", 13);
        break;
      case "snuff":
        burst(p.x, p.y - 18, n(12), ["#565c78", "#8f97b8", "#3a3f55"], {
          speed: 28,
          life: 1.1,
          size: 3.6,
          lift: -50,
        });
        label(p.x, p.y - 40, "Put out", "#c9cfee", 13);
        break;
      case "relight":
        burst(p.x, p.y - 14, n(12), ["#fff4c4", "#ffce70", "#92d8c6"], {
          speed: 60,
          life: 0.6,
          lift: -30,
        });
        break;
      case "charge":
        burst(p.x, p.y, n(12), ["#e6fff8", "#8ce8d3", "#fff4c4"], {
          speed: 130,
          life: 0.38,
          size: 2.8,
        });
        label(p.x, p.y - 26, "×2", "#c6fff0", 13);
        break;
      case "rekindle":
        burst(p.x, p.y - 20, n(20), ["#fff4c4", "#ffb35c", "#ffe29a"], {
          speed: 95,
          life: 0.8,
          lift: -40,
        });
        label(p.x, p.y - 46, "+1 flare", "#ffe7a8", 14);
        break;
      case "fallback":
        burst(p.x, p.y, n(10), ["#d8c7a0", "#c98260"], {
          speed: 60,
          life: 0.5,
        });
        label(p.x, p.y - 30, "Falls back", "#ffd9b0", 12);
        break;
      case "fall":
        burst(p.x, p.y, n(26), ["#a98c66", "#6b553d", "#d8c7a0", "#8a8375"], {
          speed: 95,
          life: 0.95,
          size: 4,
          lift: 60,
        });
        shake = Math.max(shake, 0.7);
        break;
      case "heart":
        burst(360, 345, n(16), ["#ff9b70", "#ffd38c", "#e0563f"], {
          speed: 105,
          life: 0.7,
          size: 3.2,
        });
        label(360, 296, `−${e.damage}`, "#ff9d80", 21);
        shake = Math.max(shake, 0.9);
        break;
      case "interrupt":
        burst(p.x, p.y, n(12), ["#fff4c4", "#ffd57e"], {
          speed: 120,
          life: 0.4,
        });
        label(p.x, p.y - 42, "Interrupted", "#fff0b8", 13);
        break;
      case "enrage":
        burst(p.x, p.y - 10, n(26), ["#ff9a5e", "#ffcf83", "#c8493a"], {
          speed: 125,
          life: 0.8,
          size: 3.6,
        });
        shake = Math.max(shake, 0.6);
        break;
      case "crack":
        burst(p.x, p.y - 12, n(34), ["#ffb35c", "#ffe29a", "#5a4c4c"], {
          speed: 150,
          life: 0.85,
          size: 4,
          lift: 80,
        });
        label(p.x, p.y - 72, "Crust broken", "#ffd9a0", 15);
        shake = Math.max(shake, 0.7);
        break;
      case "dive":
      case "rise":
        burst(p.x, p.y + 8, n(20), ["#9ff0de", "#59a598", "#e2fff7"], {
          speed: 100,
          life: 0.6,
          size: 3,
          lift: 70,
        });
        if (e.type === "dive")
          label(p.x, p.y - 30, "She slips under", "#b9fff0", 13);
        break;
      case "split":
        burst(p.x, p.y, n(18), ["#d0bb8d", "#8c7753", "#ffe0a0"], {
          speed: 105,
          life: 0.6,
          size: 3.4,
          lift: 70,
        });
        break;
      case "call":
        burst(p.x, p.y - 14, n(18), ["#e7ecf4", "#b9a7d9", "#bfe6ff"], {
          speed: 85,
          life: 0.9,
          lift: -30,
        });
        label(p.x, p.y - 70, "She calls", "#dce9ff", 13);
        break;
      case "lamp":
        burst(p.x, p.y - 30, n(20), ["#ffffff", "#bdf4ff", "#8fd6e8"], {
          speed: 95,
          life: 0.8,
          lift: -30,
        });
        label(p.x, p.y - 78, "He mends them", "#d3f7ff", 13);
        break;
      case "toll":
        burst(p.x, p.y - 12, n(8), ["#ffe9ad", "#e2b765"], {
          speed: 70,
          life: 0.5,
          size: 2,
        });
        break;
      case "rank":
        burst(p.x, p.y, n(22), ["#ffe9a6", "#c6fff0", "#fff6d8"], {
          speed: 95,
          life: 0.95,
          lift: -50,
        });
        label(p.x, p.y - 44, RANKS[e.rank].name, "#ffe9a6", 15);
        break;
      case "vent":
        burst(p.x, p.y, n(26), ["#ffe39a", "#ff9a4a", "#e2542a", "#5c4038"], {
          speed: 130,
          life: 0.9,
          lift: -95,
          size: 3.6,
        });
        shake = Math.max(shake, 0.16);
        break;
      case "bark":
        burst(p.x, p.y + 8, n(9), ["#cdb58a", "#a58f68"], {
          speed: 55,
          life: 0.5,
          lift: -14,
        });
        label(p.x, p.y - 40, "Held", "#ffe3b0", 13);
        break;
      case "named":
        burst(p.x, p.y - 20, n(16), ["#ffe9a6", "#fff6d8", "#e9c77d"], {
          speed: 70,
          life: 1,
          lift: -40,
        });
        label(p.x, p.y - 48, e.name, "#ffe9a6", 15);
        break;
      case "lastlight":
        burst(360, 340, n(40), ["#fff6d8", "#ffcf83", "#ff9d5c"], {
          speed: 230,
          life: 1,
          size: 4,
        });
        label(360, 270, "The last light", "#fff0b8", 20);
        shake = Math.max(shake, 0.8);
        break;
      case "burst":
        shake = Math.max(shake, 0.4);
        break;
      case "dawn":
        for (const slot of r.slots)
          if (slot.building?.type === "farm") {
            const s = pt(slot);
            label(
              s.x,
              s.y - 20,
              `+${farmIncome(slot.building, r.kit)} ✦`,
              "#ffe5a1",
              16,
            );
            burst(s.x, s.y, n(7), ["#ffe5a1", "#cfe39a"], {
              speed: 40,
              lift: -50,
              life: 0.9,
            });
          }
        break;
      case "won":
        for (let i = 0; i < 4; i++)
          burst(
            300 + i * 40,
            330,
            n(18),
            ["#ffe4a1", "#fff6d8", "#f0b26a", "#bfe8d0"],
            { speed: 160, life: 1.7, size: 3.4, lift: -40, drag: 1.3 },
          );
        break;
      default:
    }
  };
  return {
    consume(r, amount) {
      // Time went back to a morning: its events are history, later ones are new.
      if (r.nextEvent < last) {
        seen.clear();
        last = null;
      }
      for (const e of r.events) {
        if (seen.has(e.id)) continue;
        seen.add(e.id);
        // Old events in a restored save are history, not fresh impacts.
        if (last !== null && r.time - e.time < 1.5 && amount > 0)
          react(e, r, amount);
      }
      last = r.nextEvent;
      if (seen.size > 400)
        for (const id of [...seen].slice(0, 200)) seen.delete(id);
    },
    ambient(r, clock, amount) {
      if (amount <= 0 || clock - ambientAt < 0.11) return;
      ambientAt = clock;
      if (particles.length > MAX_PARTICLES * 0.6) return;
      if (r.phase !== "lost" && Math.random() < 0.75 * amount)
        particles.push({
          x: 352 + Math.random() * 16,
          y: 338,
          vx: (Math.random() - 0.5) * 16,
          vy: -26 - Math.random() * 24,
          life: 1.5 + Math.random(),
          age: 0,
          size: 1.7,
          color: Math.random() < 0.5 ? "#ffcf83" : "#ff9d5c",
          lift: -8,
          drag: 0.3,
          wander: 26,
        });
      if (r.town === "frost")
        for (let i = 0; i < 2; i++)
          particles.push({
            x: Math.random() * 760 - 20,
            y: -8 + Math.random() * 520,
            vx: 12 + Math.random() * 10,
            vy: 32 + Math.random() * 20,
            life: 4.5,
            age: 0,
            size: 1.4 + Math.random() * 1.6,
            color: "#f5fbff",
            lift: 0,
            drag: 0,
            wander: 14,
            soft: true,
          });
      else if (r.phase === "night" && Math.random() < 0.3 * amount)
        particles.push({
          x: 60 + Math.random() * 600,
          y: 80 + Math.random() * 580,
          vx: (Math.random() - 0.5) * 14,
          vy: (Math.random() - 0.5) * 10,
          life: 3,
          age: 0,
          size: 1.6,
          color: MOTES[r.town] || "#dff59b",
          lift: MOTES[r.town] ? -10 : 0,
          drag: 0,
          wander: 34,
          soft: true,
        });
    },
    draw(ctx, dt, clock) {
      const step = Math.min(0.05, dt);
      for (const p of particles) {
        p.age += step;
        const slow = Math.max(0, 1 - p.drag * step);
        p.vx *= slow;
        p.vy = p.vy * slow + p.lift * step;
        if (p.wander)
          p.vx += Math.sin(clock * 2.3 + p.life * 40) * p.wander * step;
        p.x += p.vx * step;
        p.y += p.vy * step;
        const f = p.age / p.life;
        if (f >= 1) continue;
        ctx.globalAlpha = p.soft
          ? Math.sin(f * Math.PI) * 0.8
          : Math.min(1, (1 - f) * 1.5);
        circle(ctx, p.x, p.y, p.size * (p.soft ? 1 : 1 - f * 0.45), p.color);
      }
      particles = particles.filter((p) => p.age < p.life);
      if (labels.length) {
        ctx.textAlign = "center";
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#13201d";
        for (const l of labels) {
          l.age += step;
          const f = l.age / 1.35;
          if (f >= 1) continue;
          ctx.globalAlpha = Math.min(1, (1 - f) * 2.4);
          ctx.font = `700 ${l.size}px system-ui`;
          ctx.lineWidth = 4;
          const x = Math.max(34, Math.min(SIZE - 34, l.x)),
            y = l.y - 30 * (1 - (1 - f) ** 2);
          ctx.strokeText(l.text, x, y);
          ctx.fillStyle = l.color;
          ctx.fillText(l.text, x, y);
        }
        labels = labels.filter((l) => l.age < 1.35);
      }
      ctx.globalAlpha = 1;
      shake = Math.max(0, shake - step * 2.6);
      strikeAt += step;
    },
    // Attackers queue outside a barrier instead of stacking on one point. The
    // simulated position is unchanged; only the drawn stance eases over.
    stance(id, target, dt) {
      const now = stances.get(id) ?? target;
      const next = now + (target - now) * Math.min(1, dt * 7);
      stances.set(id, next);
      return next;
    },
    remember(placed) {
      shown.clear();
      for (const p of placed) shown.set(p.enemy.id, { x: p.x, y: p.y });
      if (stances.size > 200)
        for (const id of stances.keys()) if (!shown.has(id)) stances.delete(id);
    },
    where: (id) => shown.get(id),
    // Screen displacement in logical units; the caller decides whether to use it.
    shake: () => shake * shake * 7,
    strike: () => Math.max(0, 1 - strikeAt / 0.22),
    busy: () => particles.length > 0 || labels.length > 0 || shake > 0,
    clear() {
      particles = [];
      labels = [];
      shake = 0;
    },
    count: () => particles.length + labels.length,
  };
}
// Which bolt a tower sent, recovered from its position for older events.
export function boltStyle(r, e) {
  const slot = r.slots.find(
    (s) =>
      s.building?.type === "tower" &&
      Math.abs(s.x - e.from.x) < 1e-6 &&
      Math.abs(s.y - e.from.y) < 1e-6,
  );
  return slot?.building.branch && BUILDINGS.tower.branches[slot.building.branch]
    ? slot.building.branch
    : "plain";
}
