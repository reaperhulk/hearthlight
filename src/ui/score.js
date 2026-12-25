import { maxHp } from "../engine/campaign.js";
import { ENEMIES } from "../engine/content.js";
import { festival } from "./art/festival.js";
import { BATTLES, MAJOR, MINOR, PHRASES, themeFor } from "./art/themes.js";

// An original, scheduled folk motif with day/night arrangements and three mix buses.
// Audio is decorative: every warning also has a visible counterpart.
let ctx, buses, compressor, master, timer, noiseSource, noiseBuffer;
const waveforms = new Map();
let effectPan = 0;
let duckUntil = 0,
  variation = 0,
  generation = 0;
const lastSounds = new Map();
let nextBeat = 0,
  beat = 0,
  mood = "day",
  town = "first",
  foe = "king",
  harmony = [48, false],
  active = false,
  dozing = false,
  voices = 0;
let levels = { music: 0.35, effects: 0.65, ambience: 0.35 };
const harmonics = {
  lute: [0, 1, 0.46, 0.25, 0.12, 0.06, 0.03],
  flute: [0, 1, 0.06, 0.19, 0.025, 0.035],
  cello: [0, 1, 0.42, 0.28, 0.17, 0.11, 0.08],
  bell: [0, 1, 0.08, 0.5, 0.03, 0.21, 0.01, 0.09],
};
function instrument(osc, name) {
  if (!harmonics[name]) {
    osc.type = name;
    return;
  }
  if (!waveforms.has(name))
    waveforms.set(
      name,
      ctx.createPeriodicWave(
        new Float32Array(harmonics[name].length),
        new Float32Array(harmonics[name]),
      ),
    );
  osc.setPeriodicWave(waveforms.get(name));
}
function connectSpatial(source, bus, pan) {
  const panner = ctx.createStereoPanner();
  panner.pan.value = Math.max(-0.8, Math.min(0.8, pan));
  source.connect(panner).connect(buses[bus]);
  return panner;
}
const RUMBLE = 140;
const freq = (note) => 440 * 2 ** ((note - 69) / 12);

function note(
  pitch,
  length,
  volume,
  bus = "music",
  type = "triangle",
  when = 0,
  pan = bus === "effects" ? effectPan : 0,
) {
  if (
    !ctx ||
    ctx.state !== "running" ||
    voices >= (bus === "music" ? 24 : 36) ||
    levels[bus] === 0
  )
    return;
  const start = Math.max(ctx.currentTime, when);
  const osc = ctx.createOscillator(),
    amp = ctx.createGain(),
    filter = ctx.createBiquadFilter();
  instrument(osc, type);
  osc.frequency.value = freq(pitch);
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(
    type === "lute"
      ? 3400
      : type === "cello"
        ? 900
        : bus === "music"
          ? 2100
          : 4000,
    start,
  );
  if (type === "lute")
    filter.frequency.exponentialRampToValueAtTime(1000, start + length);
  const attack = type === "flute" || type === "cello" ? 0.12 : 0.012;
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(
    volume,
    start + Math.min(attack, length / 5),
  );
  amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(filter).connect(amp);
  const panner = connectSpatial(amp, bus, pan);
  osc.start(start);
  osc.stop(start + length + 0.03);
  voices++;
  const ownGeneration = generation;
  osc.onended = () => {
    if (ownGeneration === generation) voices--;
    osc.disconnect();
    filter.disconnect();
    amp.disconnect();
    panner.disconnect();
  };
}

let sky = null;
let grain = 0x51f15e;
const chance = () => {
  grain = (Math.imul(grain, 1664525) + 1013904223) >>> 0;
  return grain / 4294967296;
};
const battle = () => BATTLES[foe] || BATTLES.king;
function tempo(theme) {
  if (mood === "day") return theme.day;
  if (mood === "boss") return battle().pulse;
  return mood === "danger" ? theme.night * 0.9 : theme.night;
}
function schedule() {
  if (!ctx || ctx.state !== "running" || !active) return;
  if (mood === "lost") {
    nextBeat = ctx.currentTime + 0.5;
    return;
  }
  while (nextBeat < ctx.currentTime + 0.15) {
    const theme = themeFor(town),
      pulse = tempo(theme),
      n = beat % 32,
      inBar = beat % 8,
      section = Math.floor(beat / 64) % 4;
    harmony = theme.chords[Math.floor(beat / 8) % 8];
    const [root, minor] = harmony;
    const scale = minor ? MINOR : MAJOR;
    // A played line breathes: late notes, uneven weight, never a grid.
    const at = nextBeat + chance() * 0.018,
      weight = 0.85 + chance() * 0.3;
    if (mood === "boss") bossBar(root, scale, inBar, n, at, weight);
    else {
      const night = mood !== "day";
      const step = PHRASES[section][n];
      if (step !== null && !(night && n % 4 === 3)) {
        const lead = theme.lead[section];
        note(
          root + (lead === "cello" ? 0 : 12) + scale[step],
          (n % 4 === 0 ? 1.1 : 0.7) * (lead === "bell" ? 1.7 : 1),
          (n % 4 === 0 ? 0.062 : 0.04) * weight * (lead === "bell" ? 0.6 : 1),
          "music",
          lead,
          at,
          -0.18,
        );
      }
      if (inBar === 0) {
        note(root - 12, pulse * 7.4, 0.045, "music", "cello", at, 0.12);
        if (section !== 2)
          note(root + 7, pulse * 6, 0.016, "music", "flute", at + 0.03, 0.3);
      }
      // A quiet broken chord carries the harmony between phrases.
      const arpeggio = [null, 3, 5, 2, null, 5, 3, 5][inBar];
      if (arpeggio !== null && (!night || inBar % 2 === 1) && section !== 2)
        note(
          root + scale[arpeggio],
          0.9,
          0.015 * weight,
          "music",
          "lute",
          at,
          0.28,
        );
      // Harness bells on the beat, for the days the lamps are strung.
      if (!night && festival() === "midwinter" && inBar % 2 === 0)
        for (const [pitch, late] of [
          [98, 0],
          [103, 0.02],
        ])
          note(
            pitch,
            0.16,
            (inBar === 0 ? 0.02 : 0.012) * weight,
            "music",
            "bell",
            at + late,
            0.24,
          );
      if (theme.drum && [0, 3, 4, 6].includes(inBar))
        percussion(
          0.13,
          inBar === 0 ? 190 : 420,
          (inBar === 0 ? 0.24 : 0.11) * weight,
          "music",
          at,
          0.2,
        );
      // Spare answer phrase in the upper register, leaving the melody room.
      if (!night && section === 3 && [6, 14, 22].includes(n))
        note(
          root + 24 + scale[3 - Math.floor(n / 8)],
          1.8,
          0.02,
          "music",
          "bell",
          at,
          0.35,
        );
      if (night) {
        if (inBar === 0 || inBar === 4 || (inBar === 7 && n > 24))
          percussion(0.17, 170, inBar === 0 ? 0.34 : 0.22, "music", at);
        if (inBar % 4 === 0)
          note(
            root - 12,
            0.3,
            mood === "danger" ? 0.075 : 0.04,
            "music",
            "cello",
            at,
          );
        if (mood === "danger") {
          if (inBar % 2 === 0) percussion(0.05, 1500, 0.1, "music", at, 0.2);
          if (inBar === 6 || inBar === 3)
            percussion(0.09, 900, 0.13, "music", at, -0.2);
        }
      }
    }
    ambience(at);
    nextBeat += pulse;
    beat++;
  }
}
function bossBar(root, scale, inBar, n, at, breath) {
  const { bass, drums, voice, lines, force = 1 } = battle();
  const weight = breath * force;
  const [low, middle, high] = drums;
  // A minor third under a major chord sours the melody, so it brightens too.
  const lift = scale === MAJOR && bass[inBar] === 3 ? 1 : 0;
  if (bass[inBar] !== null)
    note(
      root - 12 + bass[inBar] + lift,
      0.28 * force,
      0.07 * weight,
      "music",
      "cello",
      at,
      -0.1,
    );
  if (low.includes(inBar))
    percussion(0.24 * force, 120, 0.5 * force, "music", at);
  if (middle.includes(inBar)) percussion(0.12, 620, 0.2, "music", at, 0.15);
  if (high.includes(inBar)) percussion(0.04, 2300, 0.07, "music", at, 0.3);
  if (n === 0) {
    note(root - 24, 3.6, 0.06, "music", "cello", at);
    note(root + 12, 3.4, 0.03, "music", "bell", at, 0.2);
  }
  const line = Math.floor(beat / 32) % 2,
    step = lines[line][n];
  if (step === null) return;
  const sung = line ? (voice === "cello" ? "flute" : voice) : voice;
  note(
    root + (sung === "cello" ? 0 : 12) + scale[step],
    sung === "bell" ? 1.3 : 0.75,
    (sung === "bell" ? 0.04 : 0.055) * weight,
    "music",
    sung,
    at,
    line ? 0.2 : -0.2,
  );
}
function wind(at, pan) {
  if (chance() < 0.035)
    percussion(2.4, 420 + chance() * 380, 0.22, "ambience", at, pan);
}
// Weather that can be heard is heard by day too, more quietly.
function weatherSound(at, pan) {
  const loud = mood === "day" ? 0.5 : 1;
  if (sky === "rain" && town !== "frost") {
    percussion(0.9, 5200, 0.22 * loud, "ambience", at, pan * 0.4);
    for (let i = 0; i < 3; i++)
      if (chance() < 0.7)
        percussion(
          0.025,
          2600 + chance() * 3800,
          0.4 * loud * chance(),
          "ambience",
          at + chance() * 0.4,
          chance() * 1.6 - 0.8,
        );
  } else if (sky === "wind" || (sky === "rain" && town === "frost")) {
    if (chance() < 0.14)
      percussion(2.8, 360 + chance() * 460, 0.5 * loud, "ambience", at, pan);
  } else if (sky === "stars" && chance() < 0.04)
    note(
      91 + Math.floor(chance() * 5) * 2,
      1.6,
      0.014,
      "ambience",
      "bell",
      at,
      pan,
    );
}
// Fire, birds, crickets and frogs answer to the place and the hour.
function ambience(at) {
  if (chance() < 0.4)
    percussion(
      0.02 + chance() * 0.03,
      1800 + chance() * 3200,
      0.1 + chance() * 0.16,
      "ambience",
      at + chance() * 0.3,
      chance() * 0.4 - 0.2,
    );
  const pan = chance() * 1.4 - 0.7;
  if (sky) weatherSound(at, pan);
  if (town === "shore") {
    // Long swells, and by day a gull with an opinion.
    if (chance() < 0.09) {
      percussion(3.2, 480 + chance() * 260, 0.5, "ambience", at, pan);
      percussion(2.4, 1900, 0.12, "ambience", at + 0.7, pan);
    }
    if (mood === "day" && chance() < 0.03)
      for (let i = 0; i < 3; i++)
        note(84 - i * 2, 0.22, 0.018, "ambience", "flute", at + i * 0.26, pan);
    return;
  }
  if (mood === "day") {
    if (["frost", "hollow"].includes(town)) wind(at, pan);
    else if (town !== "ridge" && chance() < 0.05) {
      const base = 86 + Math.floor(chance() * 9);
      const calls = 2 + Math.floor(chance() * 3);
      for (let i = 0; i < calls; i++)
        note(
          base + (i % 2 ? 3 : 0),
          0.09,
          0.02,
          "ambience",
          "sine",
          at + i * 0.12,
          pan,
        );
    }
    return;
  }
  if (["frost", "hollow"].includes(town)) {
    wind(at, pan);
    // Somewhere under the hollow, something large settles.
    if (town === "hollow" && chance() < 0.012)
      note(29, 2.6, 0.05, "ambience", "cello", at, pan);
  } else if (town === "marsh" && chance() < 0.08) {
    for (let i = 0; i < 2; i++)
      note(
        46 + Math.floor(chance() * 4),
        0.12,
        0.05,
        "ambience",
        "cello",
        at + i * 0.17,
        pan,
      );
  } else if (town !== "ridge" && chance() < 0.1) {
    for (let i = 0; i < 3; i++)
      note(103, 0.035, 0.012, "ambience", "sine", at + i * 0.055, pan);
  } else if (town === "ridge" && chance() < 0.03)
    percussion(1.6, 110, 0.5, "ambience", at, pan);
}

// One generated room for every instrument, so the parts share a space.
function reverb(buffer) {
  if (!ctx.createConvolver) return;
  const length = Math.floor(ctx.sampleRate * 1.7),
    impulse = ctx.createBuffer(2, length, ctx.sampleRate),
    source = buffer.getChannelData(0);
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    const offset = channel * 7919;
    let level = 1;
    const fall = Math.exp(-5.2 / length);
    // Differencing the smooth noise bed restores the bright early sound.
    for (let i = 1; i < length; i++) {
      data[i] =
        (source[(i + offset) % source.length] -
          source[(i + offset - 1) % source.length] * 0.93) *
        level;
      level *= fall;
    }
  }
  const convolver = ctx.createConvolver();
  convolver.buffer = impulse;
  const wet = ctx.createGain();
  wet.gain.value = 0.9;
  for (const [bus, amount] of [
    ["music", 0.42],
    ["effects", 0.2],
    ["ambience", 0.25],
  ]) {
    const send = ctx.createGain();
    send.gain.value = amount;
    buses[bus].connect(send);
    send.connect(convolver);
  }
  convolver.connect(wet);
  wet.connect(master);
}

// The browser's limiter raises what it has squeezed, and lets a sudden blow
// through before it reacts. This rounds off what would otherwise crackle.
function ceiling() {
  const reach = 2,
    knee = 0.7,
    room = 0.27;
  const curve = Float32Array.from({ length: 2049 }, (_, i) => {
    const x = (i / 1024 - 1) * reach,
      over = Math.abs(x) - knee;
    return over <= 0
      ? x
      : Math.sign(x) * (knee + room * Math.tanh(over / room));
  });
  const input = ctx.createGain(),
    shaper = ctx.createWaveShaper();
  input.gain.value = 1 / reach;
  shaper.curve = curve;
  input.connect(shaper);
  return { input, shaper };
}
export function unlockScore() {
  if (!ctx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    ctx = new Ctor();
    compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -9;
    compressor.ratio.value = 12;
    const top = ceiling();
    compressor.connect(top.input);
    top.shaper.connect(ctx.destination);
    // Individual notes are written quietly so many can sound together. The
    // finished mix is raised to a normal listening level before the limiter.
    master = ctx.createBiquadFilter();
    master.type = "highshelf";
    master.frequency.value = 3200;
    master.gain.value = 3;
    // Small speakers play little below 400 Hz, where most of these parts sit.
    // Lifting the overtones lets a phone carry the tune, not just its breath.
    const voice = ctx.createBiquadFilter(),
      floor = ctx.createBiquadFilter();
    voice.type = "peaking";
    voice.frequency.value = 1300;
    voice.Q.value = 0.6;
    voice.gain.value = 7;
    floor.type = "lowshelf";
    floor.frequency.value = 160;
    floor.gain.value = -3;
    master.connect(voice).connect(floor);
    buses = Object.fromEntries(
      ["music", "effects", "ambience"].map((id) => {
        const gain = ctx.createGain();
        gain.gain.value = levels[id];
        gain.connect(master);
        return [id, gain];
      }),
    );
    const loudness = ctx.createGain();
    loudness.gain.value = 10.5;
    floor.connect(loudness);
    loudness.connect(compressor);
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate),
      data = buffer.getChannelData(0);
    let last = 0,
      noiseSeed = 0x6a09e667;
    for (let i = 0; i < data.length; i++) {
      // Integer noise avoids 176,000 trigonometric calls on the first input.
      noiseSeed = (Math.imul(noiseSeed, 1664525) + 1013904223) >>> 0;
      const random = noiseSeed / 4294967296;
      last = (last + (random * 2 - 1) * 0.02) / 1.02;
      data[i] = last * 0.35;
    }
    noiseBuffer = buffer;
    // Building the room is deferred so the first click stays immediate.
    const own = ctx;
    setTimeout(() => {
      if (ctx === own) reverb(buffer);
    }, 700);
    noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 450;
    const wind = ctx.createGain();
    wind.gain.value = 0.3;
    noiseSource.connect(filter).connect(wind).connect(buses.ambience);
    noiseSource.start();
    timer = setInterval(schedule, 100);
  }
  active = true;
  dozing = false;
  // Not only "suspended": a phone call leaves an iPhone "interrupted".
  if (ctx.state !== "running")
    ctx
      .resume()
      .then(() => {
        nextBeat = ctx.currentTime + 0.03;
      })
      .catch(() => {});
  if (nextBeat < ctx.currentTime) nextBeat = ctx.currentTime + 0.03;
}

export function setMix(settings) {
  for (const id of ["music", "effects", "ambience"]) {
    if (levels[id] === settings[id]) continue;
    levels[id] = settings[id];
    if (ctx && buses) {
      const param = buses[id].gain;
      param.cancelScheduledValues(ctx.currentTime);
      param.setTargetAtTime(
        settings[id] *
          (id === "music" && ctx.currentTime < duckUntil ? 0.3 : 1),
        ctx.currentTime,
        0.06,
      );
      if (id === "music" && ctx.currentTime < duckUntil)
        param.setTargetAtTime(settings[id], duckUntil, 0.3);
    }
  }
}
export function scoreMood(r) {
  if (r?.phase === "lost") return "lost";
  if (!r || r.phase !== "night") return "day";
  if (crowned(r)) return "boss";
  const threatened = r.enemies.some(
    (e) =>
      e.progress > 0.72 ||
      e.raid ||
      e.warned ||
      r.slots.some(
        (s) =>
          s.building &&
          s.lane === e.lane &&
          Math.abs(s.progress - e.progress) < 0.015 &&
          s.building.hp < maxHp(s.building, r) * 0.3,
      ),
  );
  return threatened ? "danger" : "night";
}

export const crowned = (r) =>
  r?.enemies?.find((e) => ENEMIES[e.type].boss && e.progress > 0.02)?.type;
export function setMood(value, place = "first", weather = null, boss = null) {
  sky = weather;
  if (boss) foe = boss;
  // A new mood enters on the bar rather than cutting a phrase in half.
  if (value !== mood && (value === "boss" || mood === "boss"))
    beat = Math.ceil(beat / 32) * 32;
  mood = value;
  town = place;
  if (!ctx) harmony = themeFor(place).chords[0];
}
/** With `doze`, the next look at the page brings the music back. */
export function suspendScore(doze = false) {
  dozing = doze && (active || dozing);
  active = false;
  if (ctx?.state === "running") ctx.suspend().catch(() => {});
}
/** Start on the first touch, and again after the page or the phone fell quiet. */
export function wakeScore() {
  if (!ctx || dozing || (active && ctx.state !== "running")) unlockScore();
}
export function disposeScore() {
  clearInterval(timer);
  noiseSource?.stop();
  ctx?.close().catch(() => {});
  ctx = null;
  master = null;
  noiseSource = null;
  noiseBuffer = null;
  generation++;
  voices = 0;
  nextBeat = 0;
  beat = 0;
  duckUntil = 0;
  active = false;
  lastSounds.clear();
  waveforms.clear();
}

function percussion(
  length,
  cutoff,
  volume,
  bus = "effects",
  when = 0,
  pan = bus === "effects" ? effectPan : 0,
) {
  if (
    !ctx ||
    ctx.state !== "running" ||
    voices >= 36 ||
    !noiseBuffer ||
    levels[bus] === 0
  )
    return;
  const source = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    gain = ctx.createGain();
  const start = Math.max(ctx.currentTime, when),
    ownGeneration = generation;
  source.buffer = noiseBuffer;
  filter.type = "bandpass";
  filter.frequency.value = cutoff;
  filter.Q.value = 1.6;
  // The shared noise is a low rumble that falls away above this corner. Undo
  // the fall, or anything bright (rain, arrows, cymbals) is all but silent.
  const level = volume * Math.hypot(1, cutoff / RUMBLE);
  gain.gain.setValueAtTime(level, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.connect(filter).connect(gain);
  const panner = connectSpatial(gain, bus, pan);
  source.start(start, (variation++ % 20) * 0.1, length);
  voices++;
  source.onended = () => {
    if (ownGeneration === generation) voices--;
    source.disconnect();
    filter.disconnect();
    gain.disconnect();
    panner.disconnect();
  };
}
function duck() {
  const t = ctx.currentTime,
    gain = buses.music.gain;
  duckUntil = t + 0.7;
  gain.cancelScheduledValues(t);
  gain.setTargetAtTime(levels.music * 0.3, t, 0.025);
  gain.setTargetAtTime(levels.music, duckUntil, 0.3);
}
// Chimes are written in C and move to whatever chord the music is on, so a
// reward never argues with the tune. The bright ones stay major.
export function tuned(pitch, bright = false) {
  let [root, minor] = harmony;
  if (bright && minor) [root, minor] = [root + 3, false];
  const shift = ((((root + 6) % 12) + 12) % 12) - 6;
  return pitch + shift - (minor && pitch % 12 === 4 ? 1 : 0);
}
export function soundEvent(event) {
  if (!active || !ctx || ctx.state !== "running" || levels.effects === 0)
    return;
  const gap =
    {
      approach: 6,
      raid: 1.2,
      windup: 1.1,
      shot: 0.07,
      arrive: 0.3,
      heart: 0.65,
      fall: 0.3,
      hit: 0.035,
      bite: 0.07,
      stoke: 0.3,
      banish: 0.08,
    }[event.type] || 0;
  const key = `${event.type}:${["approach", "raid", "windup"].includes(event.type) ? event.lane : event.source || ""}`;
  if (ctx.currentTime - (lastSounds.get(key) ?? -Infinity) < gap) return;
  lastSounds.set(key, ctx.currentTime);
  const location = Number.isFinite(event.x) ? event.x : event.to?.x;
  effectPan = Number.isFinite(location)
    ? (location - 0.5) * 1.5
    : [0, 0.65, 0, -0.65][event.lane] || 0;
  const detune = ((variation++ % 5) - 2) * 0.14;
  if (
    ["fall", "heart", "windup", "raid", "assault", "lastlight"].includes(
      event.type,
    )
  )
    duck();
  switch (event.type) {
    case "build":
      percussion(0.15, event.material === "tower" ? 1600 : 450, 0.8);
      note(45 + detune, 0.12, 0.18, "effects");
      note(
        52,
        0.1,
        0.09,
        "effects",
        "triangle",
        (ctx?.currentTime || 0) + 0.08,
      );
      break;
    case "repair":
      percussion(0.08, 600, 0.5);
      note(62, 0.12, 0.08, "effects");
      break;
    case "upgrade":
    case "blessing":
      [60, 64, 67].forEach((n, i) =>
        note(
          tuned(n, true),
          0.5,
          0.09,
          "effects",
          "triangle",
          (ctx?.currentTime || 0) + i * 0.08,
        ),
      );
      break;
    case "rally":
      note(74, 0.15, 0.035, "effects", "sine");
      break;
    case "arrive":
      note(79, 0.12, 0.035, "effects", "bell");
      break;
    case "raid":
      note(81, 0.13, 0.055, "effects", "bell");
      note(74, 0.2, 0.055, "effects", "bell", ctx.currentTime + 0.16);
      break;
    case "windup":
      note(38, 0.65, 0.1, "effects", "cello");
      percussion(0.15, 240, 0.45);
      break;
    case "interrupt":
      percussion(0.22, 2400, 0.4);
      note(86, 0.3, 0.06, "effects", "bell");
      break;
    case "enrage":
    case "assault":
      note(36, 1.2, 0.085, "effects", "cello");
      note(43, 1.0, 0.05, "effects", "cello", ctx.currentTime + 0.2);
      break;
    case "toll":
      // Rung every few seconds, so it sits under the flares and the falls.
      percussion(0.05, 1900, 0.15);
      note(57, 1.6, 0.055, "effects", "bell");
      note(64, 1.2, 0.026, "effects", "bell");
      break;
    case "beckon":
      note(62, 0.5, 0.06, "effects", "cello");
      note(69, 0.7, 0.06, "effects", "cello", ctx.currentTime + 0.16);
      break;
    case "call":
      note(70, 0.7, 0.06, "effects", "flute");
      note(75, 0.7, 0.05, "effects", "flute", ctx.currentTime + 0.22);
      break;
    case "lamp":
      [57, 64, 69].forEach((n, i) =>
        note(n, 1.1, 0.055, "effects", "bell", ctx.currentTime + i * 0.13),
      );
      break;
    case "crack":
      percussion(0.7, 520, 0.9);
      percussion(0.2, 2600, 0.5, "effects", ctx.currentTime + 0.04);
      note(31, 1.1, 0.12, "effects", "cello");
      break;
    case "dive":
    case "rise":
      percussion(0.55, event.type === "dive" ? 420 : 1500, 0.55);
      (event.type === "dive" ? [70, 63] : [63, 70]).forEach((n, i) =>
        note(n, 0.6, 0.05, "effects", "flute", ctx.currentTime + i * 0.14),
      );
      break;
    case "bark":
      for (const at of [0, 0.17]) {
        const when = ctx.currentTime + at;
        percussion(0.07, 1150, 0.55, "effects", when);
        note(64, 0.07, 0.09, "effects", "cello", when);
        note(57, 0.09, 0.07, "effects", "triangle", when + 0.03);
      }
      break;
    case "split":
      percussion(0.18, 900, 0.6);
      percussion(0.12, 2100, 0.35, "effects", ctx.currentTime + 0.05);
      break;
    case "rank":
      [67, 72, 76, 79].forEach((n, i) =>
        note(
          tuned(n, true),
          0.7,
          0.07,
          "effects",
          "bell",
          ctx.currentTime + i * 0.09,
        ),
      );
      break;
    case "tide":
      percussion(2.4, 520, 0.3);
      percussion(1.6, 1500, 0.1, "effects", ctx.currentTime + 0.4);
      note(43, 1.8, 0.05, "effects", "sine");
      break;
    case "vent":
      percussion(0.7, 420, 0.4);
      percussion(0.35, 2600, 0.12, "effects", ctx.currentTime + 0.05);
      note(31, 0.7, 0.07, "effects", "triangle");
      break;
    case "named":
      [60, 67, 72].forEach((n, i) =>
        note(
          tuned(n, true),
          0.8,
          0.05,
          "effects",
          "bell",
          ctx.currentTime + i * 0.14,
        ),
      );
      break;
    case "visitor":
      note(64, 0.4, 0.07, "effects", "triangle");
      note(69, 0.5, 0.07, "effects", "triangle", ctx.currentTime + 0.12);
      break;
    case "lastlight":
      percussion(0.9, 1600, 0.6);
      [48, 55, 60, 67, 72, 79].forEach((n, i) =>
        note(
          tuned(n),
          1.4,
          0.075,
          "effects",
          "triangle",
          ctx.currentTime + i * 0.05,
        ),
      );
      break;
    case "shot":
      percussion(0.09, 3800, 0.15);
      break;
    case "hit":
      if (event.source === "bees") {
        // A short, low hum that rises as it lands.
        note(47 + detune, 0.2, 0.02, "effects", "cello");
        note(59.3 + detune, 0.13, 0.012, "effects", "cello");
        break;
      }
      percussion(0.07, event.source === "tower" ? 2800 : 1000, 0.3);
      note(
        (event.source === "tower" ? 83 : 67) + detune,
        0.09,
        0.025,
        "effects",
      );
      break;
    case "banish":
      note(tuned(88), 0.22, 0.035, "effects", "sine");
      break;
    case "drop":
      [88, 91].forEach((n, i) =>
        note(
          tuned(n),
          0.5,
          0.03,
          "effects",
          "bell",
          ctx.currentTime + i * 0.12,
        ),
      );
      break;
    case "snuff":
      percussion(0.3, 900, 0.35);
      note(tuned(59), 0.7, 0.05, "effects", "flute");
      note(tuned(56), 0.9, 0.045, "effects", "flute", ctx.currentTime + 0.12);
      break;
    case "relight":
      note(tuned(79), 0.5, 0.035, "effects", "bell");
      break;
    case "charge":
      percussion(0.16, 420, 0.5);
      note(43, 0.22, 0.07, "effects", "triangle");
      break;
    // A log settles, and three embers snap.
    case "stoke":
      percussion(0.35, 320, 0.7);
      [0.09, 0.21, 0.3].forEach((late, i) =>
        percussion(
          0.03,
          2400 + i * 500,
          0.35,
          "effects",
          ctx.currentTime + late,
        ),
      );
      break;
    case "rekindle":
    case "wisp":
      [79, 84, 88, 91].forEach((n, i) =>
        note(
          tuned(n),
          0.45,
          0.045,
          "effects",
          "bell",
          ctx.currentTime + i * 0.06,
        ),
      );
      break;
    // Two notes and a third: somebody calling from down the road.
    case "setout":
      [67, 72].forEach((n, i) =>
        note(tuned(n), 0.4, 0.05, "effects", "lute", ctx.currentTime + i * 0.2),
      );
      break;
    case "fright":
      [81, 81].forEach((n, i) =>
        note(n, 0.12, 0.06, "effects", "triangle", ctx.currentTime + i * 0.16),
      );
      break;
    case "hidden":
      [64, 59].forEach((n, i) =>
        note(tuned(n), 0.3, 0.05, "effects", "lute", ctx.currentTime + i * 0.2),
      );
      break;
    case "guest":
      [67, 72, 76, 84].forEach((n, i) =>
        note(
          tuned(n),
          0.6,
          0.05,
          "effects",
          i < 3 ? "lute" : "bell",
          ctx.currentTime + i * 0.11,
        ),
      );
      break;
    case "fallback":
      percussion(0.12, 700, 0.45);
      [62, 57].forEach((n, i) =>
        note(n, 0.18, 0.05, "effects", "lute", ctx.currentTime + i * 0.11),
      );
      break;
    case "bite":
      percussion(0.1, { tower: 1700, watch: 2300 }[event.material] || 330, 0.5);
      note(35 + detune, 0.13, 0.055, "effects");
      break;
    case "burst":
      percussion(0.5, 2200, 0.5);
      [48, 60, 67, 72].forEach((n, i) =>
        note(
          tuned(n),
          0.6,
          0.065,
          "effects",
          "sine",
          (ctx?.currentTime || 0) + i * 0.025,
        ),
      );
      break;
    case "approach":
      note(
        {
          king: 36,
          slag: 31,
          queen: 65,
          mother: 73,
          elder: 41,
          brute: 43,
          brood: 47,
          runner: 76,
          moth: 82,
        }[event.enemyType] || 55,
        0.45,
        0.04,
        "effects",
        ["runner", "moth"].includes(event.enemyType) ? "bell" : "flute",
      );
      // A herald is heard before it is seen.
      if (event.enemyType === "herald")
        for (let i = 0; i < 3; i++)
          percussion(0.16, 190, 0.7, "effects", ctx.currentTime + i * 0.2);
      break;
    case "heart":
      note(40, 0.35, 0.1, "effects", "sine", ctx.currentTime + 0.15);
      note(28, 0.45, 0.18, "effects");
      break;
    case "fall":
      percussion(0.65, 350, 0.8);
      note(36, 0.6, 0.1, "effects");
      break;
    case "dusk":
      note(48, 0.9, 0.085, "effects", "sine");
      break;
    case "dawn":
      [60, 64, 67].forEach((n, i) =>
        note(
          tuned(n, true),
          0.7,
          0.065,
          "effects",
          "sine",
          (ctx?.currentTime || 0) + i * 0.12,
        ),
      );
      break;
    case "won":
      [60, 64, 67, 72, 76, 79, 84].forEach((n, i) =>
        note(
          tuned(n, true),
          1.5,
          0.09,
          "effects",
          "triangle",
          (ctx?.currentTime || 0) + i * 0.16,
        ),
      );
      break;
    case "lost":
      [48, 43, 36].forEach((n, i) =>
        note(
          n,
          1.6,
          0.08,
          "effects",
          "sine",
          (ctx?.currentTime || 0) + i * 0.3,
        ),
      );
      break;
    default:
      break;
  }
}
