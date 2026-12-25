import { WAYFARER } from "../engine/wayfarers.js";
import { TOWNS, mapLanes } from "../engine/content.js";
import {
  MEND,
  TIPS,
  WISP_GLOW,
  command,
  hasFutureDawn,
  mendWanted,
} from "../engine/campaign.js";

/** The road with the most attackers on it, or null on an empty map. */
function busiest(r) {
  const counts = mapLanes(r.town).map(
    ({ id }) => r.enemies.filter((e) => e.lane === id).length,
  );
  const most = Math.max(...counts);
  return most ? counts.indexOf(most) : null;
}

export function introduction(r) {
  if (r.town !== "first") return null;
  if (r.phase === "night") {
    const walled = r.slots.some((s) => s.building?.type === "wall");
    if (!r.warden.deployed)
      return {
        title: !walled
          ? "Nothing stands in their way"
          : r.paused && r.lessons?.includes("wall")
            ? "The wall is holding. Now help it."
            : "Watch the north wall",
        brief: "Tap Guard on North road to send the Warden.",
        text: "Send the Warden to North road. He guards that road, follows its attackers and fights automatically until you change his order.",
        press: { guard: 0 },
      };
    if (r.night >= 2 && r.stats.bursts === 0)
      return {
        title:
          r.paused && r.lessons?.includes("burst")
            ? "Try a Hearth flare"
            : "Keep a spark in reserve",
        brief: "Tap Flare on a busy road to repel them.",
        text: "Use Flare on a road with enemies. It damages, interrupts and pushes them back. Charges return each night.",
        press: { flare: r.paused ? busiest(r) : null },
      };
    return {
      title: "Hold until dawn",
      brief: "Move the Warden where he is needed.",
      text: "Your Warden keeps guarding his assigned road. Trust your walls and towers; change his road when another defense needs help.",
    };
  }
  if (r.phase !== "day") return null;
  if (r.night === 1) {
    if (!r.slots.some((s) => s.building?.type === "wall"))
      return {
        title: "1 · Protect the Hearth",
        brief: "Tap Timber wall, then the marked plot.",
        text: "The village already has a farm. Place a Timber wall on North plot 1 to stop the first attackers before they reach the Hearth.",
        card: "wall",
        plot: "0-0",
      };
    return {
      title: "2 · Let the first night come",
      brief: "Start Night, then send your Warden to help.",
      text: "Start Night. Watch enemies meet the wall, then send your Warden to help.",
    };
  }
  if (r.night === 2 && !r.slots.some((s) => s.building?.type === "tower"))
    return {
      title: "A dawn earned. A tower to build.",
      brief: "Tap Watchtower, then the marked plot.",
      text: "Choose Watchtower, then the marked River plot 2. Cover this new approach; a wall in front buys it time to fire.",
      card: "tower",
      plot: "1-1",
    };
  return !hasFutureDawn(r)
    ? {
        title: "One last night",
        brief: "Repair, strengthen, and keep the Hearth alive.",
        text: "Choose a blessing, repair and strengthen your defenses. Keep the Hearth alive to save the village.",
      }
    : {
        title: "Make the next night your own",
        brief: "Repair the wall, build, or plant another farm.",
        text: `${TOWNS.first.nights - r.completed} nights remain. Repair the north wall, strengthen a tower, or plant a second farm for future income. Choose which road your Warden will support.`,
      };
}

// Matched scripts that improved a few buildings early won 44 of 48 vigils on
// Cold ashes; the same Glow spread over every plot won 22.
const PLAIN = 5;
/** The tower to improve first, once a village has spread without improving. */
export function plainTower(r) {
  const standing = r.slots.filter((s) => s.building);
  if (
    r.rules < 5 ||
    r.town === "first" ||
    r.scenario ||
    r.night < 3 ||
    standing.length < PLAIN ||
    standing.some((s) => s.building.branch)
  )
    return null;
  return (
    standing
      .filter((s) => s.building.type === "tower")
      .sort((a, b) => (b.building.kills || 0) - (a.building.kills || 0))[0] ||
    null
  );
}
function habitOf(r) {
  const raised = r.commands.filter((c) => c.type === "build").length;
  const improved = r.commands.filter((c) => c.type === "upgrade").length;
  const spread =
    r.rules >= 5 && r.town !== "first" && raised >= 7 && improved < 2;
  const idle =
    r.glow >= 60
      ? `${r.glow} Glow was still unspent when the fire went out.`
      : "";
  if (!spread) return idle || null;
  return `${idle && `${idle} `}You raised ${raised} buildings and specialized ${improved || "none"}. A few improved ones hold better than many plain ones: a Sunlance hits twice as hard as a watchtower.`;
}
export function defeatExplanation(r) {
  const impacts = (r.incidents || []).filter((e) => e.night === r.night);
  const last = impacts.filter((e) => e.type === "heart").at(-1);
  const lane = last?.lane ?? r.enemies.find((e) => e.progress >= 0.95)?.lane;
  const chain = impacts.filter((e) => e.lane === lane);
  const road = mapLanes(r.town)[lane]?.name || "the threatened road";
  const advice = chain.some((e) => e.type === "fall")
    ? `On ${road}, put a wall ahead of a tower and inspect its health before starting. A Stone wall holds longer; a Thorn wall interrupts attackers.`
    : `Attackers had an open route along ${road}. Put a wall there and a tower behind it before the next attempt.`;
  return {
    chain: chain.map((e) => e.text),
    habit: habitOf(r),
    advice: `${advice}${r.bursts > 0 ? ` You still had ${r.bursts} flare ${r.bursts === 1 ? "charge" : "charges"}; use one as enemies get past your last defense.` : " With your flares spent, move the Warden to the innermost attackers."}`,
  };
}

export function pauseForLesson(state) {
  const r = state.round;
  if (
    !r ||
    r.town !== "first" ||
    r.phase !== "night" ||
    r.paused ||
    !state.settings.guide
  )
    return state;
  const id =
    !r.warden.deployed &&
    !r.lessons?.includes("wall") &&
    r.enemies.some((e) => e.progress >= 0.3)
      ? "wall"
      : r.night >= 2 &&
          r.stats.bursts === 0 &&
          !r.lessons?.includes("burst") &&
          r.enemies.length >= 2
        ? "burst"
        : null;
  return id ? command(state, { type: "lesson", id }) : state;
}

/** Stop once for each night action, the first time it would help. */
export function pauseForTip(state) {
  const r = state.round;
  if (state.tip && !r?.paused) return command(state, { type: "tip", id: null });
  if (
    !r ||
    r.phase !== "night" ||
    r.paused ||
    r.town === "first" ||
    r.scenario ||
    r.rules < 5 ||
    !state.settings.guide ||
    state.tips.length === Object.keys(TIPS).length
  )
    return state;
  const id = Object.keys(TIPS).find(
    (tip) => !state.tips.includes(tip) && TIPS[tip](r),
  );
  return id
    ? command(command(state, { type: "tip", id }), { type: "pause" })
    : state;
}
export function tipFor(state) {
  const r = state.round;
  if (!state.tip || !r?.paused || r.phase !== "night") return null;
  return {
    fetch: {
      title: "Something was left behind",
      text: `Now and then an enemy drops a wisp. Press the light on the road and the Warden fetches it for ${WISP_GLOW} Glow, then goes back to the same post. It fades if nobody comes.`,
    },
    mend: {
      title: "Glow is still good at night",
      text: `The ✚ button mends every building on its road by ${MEND} health, with Glow you kept back at dusk. Each time tonight costs a little more.`,
      press: { mend: mendWanted(r) },
    },
    rally: {
      title: `${r.tonight.guest?.name} is on ${mapLanes(r.town)[r.tonight.guest?.lane]?.name}`,
      text: `Somebody is walking in from the dark. An enemy that gets close will frighten them off the road, unless the Warden is beside them. Bring them to the fire and they share ${WAYFARER.glow} Glow.`,
      press: { guard: r.tonight.guest?.lane },
    },
    beckon: {
      title: "A quiet stretch",
      text: "If you would rather not wait, ≫ Call next brings the next group now. Every 4 seconds skipped pays 1 Glow at dawn.",
      press: { beckon: true },
    },
  }[state.tip];
}
