// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Village } from "../Village.jsx";
import { dawnLine } from "../dawns.js";
import { BLESSINGS, TOWNS } from "../../engine/content.js";
import { handedCode } from "../handed.js";
import { postcardLines } from "../postcard.js";
import { planDay, nightAction } from "../../../scripts/campaign-balance.js";
import {
  advance,
  command,
  freshGame,
  replayRound,
  startGame,
} from "../../engine/campaign.js";

let root;
const click = async (button) => {
  expect(button).toBeTruthy();
  expect(button.disabled).not.toBe(true);
  await act(async () => button.click());
};
const button = (text) =>
  [...document.querySelectorAll("button")].find((el) =>
    el.textContent.trim().startsWith(text),
  );
const labelled = (text) => document.querySelector(`[aria-label="${text}"]`);
async function mount(saved) {
  if (saved) localStorage.setItem("hearthlight-save", JSON.stringify(saved));
  const node = document.createElement("div");
  document.body.append(node);
  root = createRoot(node);
  await act(async () => root.render(<Village />));
}

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = "";
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("__COMMIT__", "test-build");
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn(() => 1),
  );
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  const context = new Proxy(
    {},
    {
      get: (_, key) =>
        ["createRadialGradient", "createLinearGradient"].includes(key)
          ? () => ({ addColorStop() {} })
          : key === "getImageData"
            ? () => ({ data: [], width: 0, height: 0 })
            : () => {},
    },
  );
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context);
});
afterEach(async () => {
  await act(async () => root?.unmount());
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("the playable interface", () => {
  it("offers a direct first game and supports building, inspection, undo and keyboard start", async () => {
    await mount();
    expect(document.body.textContent).toContain("test-build");
    await click(button("Light the first fire"));
    await click(button("Timber wall"));
    await click(document.querySelector('[aria-label^="North road, plot 1"]'));
    expect(window.__game.getState().round.slots[2].building.type).toBe("farm");
    await click(document.querySelector('[aria-label^="North road, plot 3"]'));
    expect(document.body.textContent).toContain("+12 Glow at dawn");
    await click(button("↶ Undo last change"));
    expect(window.__game.getState().round.glow).toBe(48);
    await act(async () =>
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "d" })),
    );
    expect(window.__game.getState().round.phase).toBe("night");
    await click(labelled("Guard 1, North road"));
    expect(window.__game.getState().round.warden.deployed).toBe(true);
    await click(button("Pause"));
    const time = window.__game.getState().round.time;
    await act(async () => window.__game.advance(10));
    expect(window.__game.getState().round.time).toBe(time);
  });
  it("keeps all occupied roads visible, including attackers near the Warden", async () => {
    await mount(startGame(freshGame()));
    await click(button("Start Night"));
    await act(async () => window.__game.advance(6));
    await click(labelled("Guard 1, North road"));
    expect(
      labelled("Hearth flare on North road. 3 left tonight.").disabled,
    ).toBe(false);
    expect(document.querySelectorAll(".threat-card")).toHaveLength(3);
    await click(labelled("Hearth flare on North road. 3 left tonight."));
    expect(window.__game.getState().round.bursts).toBe(2);
  });
  it("shows exact victory rewards, collects once, and enables the next town", async () => {
    let state = startGame(freshGame(), "first", 42);
    for (
      let i = 0;
      i < 3000 && ["day", "night"].includes(state.round.phase);
      i++
    ) {
      if (state.round.phase === "day") state = planDay(state);
      if (i % 10 === 0) state = nightAction(state, "fortress");
      state = advance(state, 0.1);
    }
    expect(state.round.phase).toBe("won");
    await mount(state);
    expect(document.body.textContent).toContain("A village saved.");
    expect(document.body.textContent).toContain("20 Embers");
    await click(button("Carry the fire home"));
    expect(window.__game.getState().embers).toBe(20);
    expect(window.__game.getState().wins.first).toBe(1);
    await click(button("Stone & timber"));
    expect(window.__game.getState().kit).toBe("mason");
    expect(window.__game.getState().embers).toBe(12);
    await click(button("Continue to Briar Hollow"));
    expect(window.__game.getState().round.town).toBe("meadow");
    expect(window.__game.getState().round.kit).toBe("mason");
  });
  it("plays the ending once, when the sixth beacon comes home", async () => {
    let state = startGame(freshGame(), "first", 42);
    for (let i = 0; i < 3000 && state.round.phase !== "won"; i++) {
      if (state.round.phase === "day") state = planDay(state);
      if (i % 10 === 0) state = nightAction(state, "fortress");
      state = advance(state, 0.1);
    }
    const others = { meadow: 1, marsh: 1, ridge: 1, frost: 1, hollow: 1 };
    await mount({ ...state, wins: others, tiers: others });
    await click(button("Carry the fire home"));
    const ending = document.querySelector(".ending");
    expect(ending).toBeTruthy();
    await click(ending);
    await click(button("Sit by the fire"));
    expect(document.querySelector(".ending")).toBeNull();
    await click(button("Watch the beacons"));
    expect(document.querySelector(".ending")).toBeTruthy();
  });
  it("exports a save, pauses for settings, and protects against another tab writing", async () => {
    await mount();
    await click(button("Light the first fire"));
    await click(button("Start Night"));
    await click(labelled("Open settings"));
    expect(window.__game.getState().round.paused).toBe(true);
    document.querySelector(".settings details").open = true;
    await click(button("Export save"));
    expect(JSON.parse(labelled("Save transfer text").value).saveVersion).toBe(
      2,
    );
    await click(labelled("Close settings"));
    await act(async () =>
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "hearthlight-save",
          newValue: "{}",
        }),
      ),
    );
    expect(document.body.textContent).toContain(
      "Another window holds the fire.",
    );
  });
  it("keeps keyboard focus inside settings and restores the trigger on Escape", async () => {
    await mount();
    const trigger = labelled("Open settings");
    trigger.focus();
    await click(trigger);
    expect(document.activeElement).toBe(labelled("Close settings"));
    await act(async () =>
      document.activeElement.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Tab",
          shiftKey: true,
          bubbles: true,
          cancelable: true,
        }),
      ),
    );
    expect(document.activeElement.tagName).toBe("SUMMARY");
    await act(async () =>
      document.activeElement.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Escape",
          bubbles: true,
          cancelable: true,
        }),
      ),
    );
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
  it("remains playable when storage is unavailable", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw Error("blocked");
    });
    await mount();
    await click(button("Light the first fire"));
    expect(window.__game.getState().round.phase).toBe("day");
  });
  it("restores a live run paused and preserves legacy currency without crashing", async () => {
    await mount({
      saveVersion: 1,
      embers: 47,
      meta: { swiftWarden: true },
      bestNights: 9,
    });
    expect(window.__game.getState().embers).toBe(47);
    expect(document.body.textContent).toContain("best 9 nights");
    expect(button("The wandering light").disabled).toBe(false);
  });
  it("has something to say on every morning of every story", () => {
    for (const [town, { nights }] of Object.entries(TOWNS)) {
      for (let completed = 1; completed < nights; completed++)
        expect(dawnLine({ town, completed })?.length).toBeGreaterThan(20);
      expect(dawnLine({ town, completed: 0 })).toBeUndefined();
      expect(dawnLine({ town, completed: nights })).toBeUndefined();
    }
  });
  it("writes a postcard that says only what happened", () => {
    const { round } = startGame(
      { ...freshGame(), wins: { first: 1, meadow: 1 } },
      "marsh",
      5,
    );
    const slots = round.slots.map((s, i) => ({
      ...s,
      building: i < 2 ? { type: "tower", hp: 9, name: ["A", "B"][i] } : null,
    }));
    expect(
      postcardLines({ ...round, slots, phase: "won", completed: 6, heart: 64 }),
    ).toEqual({
      title: "The Sunken Crossing",
      detail: "Held for 6 nights · Hearth 64 of 100",
      named: "A and B still stand",
    });
    expect(
      postcardLines({ ...round, phase: "lost", completed: 1 }),
    ).toMatchObject({ detail: "1 night against the dark", named: "" });
  });
  it("shows the longest endless watch, and says when it is beaten", async () => {
    let s = startGame(
      { ...freshGame(), wins: { first: 1 }, records: { first: 7 } },
      "first",
      5,
      true,
    );
    s = {
      ...s,
      round: { ...s.round, phase: "lost", heart: 0, completed: 9, night: 10 },
    };
    await mount(s);
    expect(document.querySelector(".record").textContent).toBe("best 7");
    expect(document.body.textContent).toContain(
      "The longest watch The First Fire has seen: 9 nights.",
    );
    await click(button("Carry the fire home"));
    expect(window.__game.getState().records.first).toBe(9);
  });
  it("replays a completed campaign exactly from its seed and commands", () => {
    let state = startGame(freshGame(), "first", 987);
    for (
      let i = 0;
      i < 3000 && ["day", "night"].includes(state.round.phase);
      i++
    ) {
      if (state.round.phase === "day") state = planDay(state);
      if (i % 10 === 0) state = nightAction(state, "fortress");
      state = advance(state, 0.1);
    }
    const replay = replayRound(state.round);
    expect(replay.round).toEqual(state.round);
  });
});

it("does not intercept Space on a focused combat button", async () => {
  await mount(startGame(freshGame()));
  await click(button("Start Night"));
  const guard = labelled("Guard 2, River road");
  guard.focus();
  let event;
  await act(async () => {
    event = new KeyboardEvent("keydown", {
      key: " ",
      code: "Space",
      bubbles: true,
      cancelable: true,
    });
    guard.dispatchEvent(event);
  });
  expect(event.defaultPrevented).toBe(false);
  expect(window.__game.getState().round.paused).toBe(false);
  await act(async () =>
    window.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: " ",
        code: "Space",
        cancelable: true,
      }),
    ),
  );
  expect(window.__game.getState().round.paused).toBe(true);
});

it("keeps workshop drafts and replay inspection separate from the campaign", async () => {
  await mount(startGame(freshGame()));
  const campaign = window.__game.getState().round;
  await click(labelled("Open settings"));
  await click(button("Open encounter workshop"));
  // The workshop arrives in a chunk of its own.
  await act(() => import("../Workbench.jsx"));
  expect(document.querySelector(".workshop")).not.toBeNull();
  await click(button("Timber wall"));
  await click(document.querySelector('[aria-label^="North road, plot 1"]'));
  await click(button("Replay this attempt"));
  expect(document.body.textContent).toContain("Replayed outcome matches");
  expect(labelled("Replay time")).not.toBeNull();
  await click(button("Return to your village"));
  expect(window.__game.getState().round).toEqual(campaign);
});

it("mutes from the key or the button, and keeps the volumes underneath", async () => {
  await mount();
  const before = window.__game.getState().settings;
  await act(async () =>
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "m" })),
  );
  expect(window.__game.getState().settings).toEqual({ ...before, muted: true });
  await click(labelled("Mute all sound"));
  expect(window.__game.getState().settings).toEqual(before);
});

it("offers another attempt first when a town is lost", async () => {
  let state = startGame(freshGame(), "first", 42);
  state = advance({ ...state, round: { ...state.round, phase: "night" } }, 0);
  state.round = { ...state.round, phase: "lost", heart: 0 };
  await mount(state);
  const primary = document.querySelector(".outcome .primary");
  expect(primary.textContent).toContain("Try this same defense again");
  await click(primary);
  expect(window.__game.getState().round.phase).toBe("day");
  expect(window.__game.getState().round.seed).toBe(42);
});

it("sets out on the long road, holds a town and walks on", async () => {
  const saved = freshGame();
  for (const id of ["first", "meadow", "marsh", "ridge"])
    saved.wins[id] = saved.tiers[id] = 1;
  await mount(saved);
  await click(button("Set out"));
  const ways = document.querySelectorAll(".road-ways button");
  expect(ways.length).toBe(2);
  await click(ways[1]);
  const midway = window.__game.getState(),
    { round } = midway;
  expect(document.querySelector(".run-heading").textContent).toContain(
    `${TOWNS[round.town].name} · Town 1 of 5`,
  );
  expect(document.body.textContent).toContain("Survive 3 nights");
  await act(async () => root.unmount());
  // As it stands after a third dawn, read back from a save.
  document.body.innerHTML = "";
  await mount({
    ...midway,
    round: { ...round, phase: "won", completed: 3, night: 3, offers: [] },
  });
  expect(document.querySelector(".outcome").textContent).toContain(
    "Three nights held.",
  );
  await click(button("Walk on"));
  expect(document.querySelector(".road").textContent).toContain(
    "1 of 5 towns held",
  );
  await click(button("Turn back for home"));
  await click(button("End this road for good?"));
  expect(window.__game.getState().road).toBe(null);
  expect(button("Set out")).toBeTruthy();
});

it("says what is wanted before dusk and leads back to the gift", async () => {
  const state = startGame(freshGame(), "first", 42);
  state.round.offers = Object.keys(BLESSINGS)
    .filter((id) => !BLESSINGS[id].teaching)
    .slice(0, 2);
  await mount(state);
  expect(button("Start Night")).toBeFalsy();
  await click(button("Dawn & story"));
  await click(button("Choose a gift first"));
  await click(document.querySelector(".gift"));
  expect(window.__game.getState().round.offers).toEqual([]);
  expect(button("Start Night")).toBeTruthy();
});

it("offers the morning of the last night once a town falls late", async () => {
  let state = startGame({ ...freshGame(), wins: { first: 1 } }, "meadow", 7);
  for (const slot of state.round.slots.filter((x) => x.id.endsWith("-1")))
    state = command(state, { type: "build", building: "tower", slot: slot.id });
  while (state.round.phase !== "lost") {
    if (state.round.offers.length)
      state = command(state, { type: "blessing", id: state.round.offers[0] });
    state = command(state, { type: "start" });
    while (state.round.phase === "night") state = advance(state, 10);
  }
  const { night } = state.round;
  await mount(state);
  const primary = document.querySelectorAll(".outcome .primary");
  expect(primary).toHaveLength(1);
  expect(primary[0].textContent).toContain("Go back to that morning");
  await click(primary[0]);
  expect(window.__game.getState().round).toMatchObject({
    phase: "day",
    night,
    again: true,
  });
});

it("lends a kit for today’s vigil without touching the player’s own", async () => {
  await mount({ ...freshGame(), wins: { first: 1, meadow: 1 }, embers: 5 });
  await click(button("Take today’s watch →"));
  const { round, kit, shelf } = window.__game.getState();
  expect({ kit, shelf }).toEqual({ kit: "keeper", shelf: [] });
  expect(round.keepsakes).toHaveLength(1);
  const lent = { kit: round.kit, keepsakes: round.keepsakes };
  await act(async () => window.__game.command({ type: "retire" }));
  await click(button("Try this same defense again"));
  expect(window.__game.getState().round).toMatchObject(lent);
  expect(window.__game.getState().kit).toBe("keeper");
});

it("opens a save from a file, and can bring back what was there", async () => {
  await mount({ ...freshGame(), embers: 7 });
  await click(labelled("Open settings"));
  document.querySelector(".settings details").open = true;
  const open = async (text) => {
    const input = labelled("Save file");
    Object.defineProperty(input, "files", {
      configurable: true,
      value: [{ text: async () => text }],
    });
    await act(async () =>
      input.dispatchEvent(new Event("change", { bubbles: true })),
    );
  };
  await open("not a save");
  expect(window.__game.getState().embers).toBe(7);
  expect(document.body.textContent).toContain("could not be read");
  await open(JSON.stringify({ ...freshGame(), embers: 90 }));
  expect(window.__game.getState().embers).toBe(90);
  await click(button("Bring back the save before that"));
  expect(window.__game.getState().embers).toBe(7);
});

it("keeps the screen awake through a night, and lets go of it after", async () => {
  const release = vi.fn(async () => {});
  const request = vi.fn(async () => ({ release }));
  Object.defineProperty(navigator, "wakeLock", {
    configurable: true,
    value: { request },
  });
  const day = startGame({ ...freshGame(), wins: { first: 1 } }, "meadow", 7);
  await mount(day);
  expect(request).not.toHaveBeenCalled();
  await click(button("Start Night"));
  expect(request).toHaveBeenCalledTimes(1);
  await click(button("Pause"));
  expect(release).toHaveBeenCalledTimes(1);
  delete navigator.wakeLock;
});
it("takes up a vigil that came by link, with the kit it was played with", async () => {
  const saved = {
    ...freshGame(),
    wins: { first: 1, meadow: 1 },
    tiers: { first: 1, meadow: 1 },
  };
  const code = handedCode({
    ...startGame({ ...saved, kit: "ranger", shelf: ["quilt"] }, "meadow", 77)
      .round,
    completed: 4,
    heart: 61,
  });
  window.history.replaceState(null, "", `/#vigil=${code}`);
  await mount(saved);
  // Taken out of the address, so a reload cannot bring it back.
  expect(window.location.hash).toBe("");
  const panel = () => labelled("A vigil handed to you");
  expect(panel().textContent).toContain("They held 4 nights");
  await click(button("Put it down"));
  expect(panel()).toBeNull();
  await act(async () => {
    window.history.replaceState(null, "", `/#vigil=${code}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
  await click(button("Take it up"));
  const { round, kit } = window.__game.getState();
  expect(round).toMatchObject({
    town: "meadow",
    seed: 77,
    kit: "ranger",
    keepsakes: ["quilt"],
  });
  expect(kit).toBe("keeper");
});
it("puts things on the title page as the towns make sense of them", async () => {
  const seen = async (wins) => {
    await act(async () => root?.unmount());
    document.body.innerHTML = "";
    await mount({ ...freshGame(), wins, embers: 20 });
    return document.body.textContent;
  };
  const early = await seen({ first: 1 });
  expect(early).toContain("Stone & timber");
  for (const later of ["TODAY’S VIGIL", "The mantel", "Rope and lamp oil"])
    expect(early).not.toContain(later);
  const settled = await seen({ first: 1, meadow: 1 });
  for (const now of ["TODAY’S VIGIL", "The mantel", "Rope and lamp oil"])
    expect(settled).toContain(now);
  expect(settled).not.toContain("Bread for the watch");
  expect(await seen({ first: 1, meadow: 1, marsh: 1 })).toContain(
    "Bread for the watch",
  );
});
