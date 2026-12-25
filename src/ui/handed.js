import { useCallback, useEffect, useState } from "react";
import { gentle, tierLimit, townUnlocked } from "../engine/campaign.js";
import { KEEPSAKES, KITS, OATHS, TIERS, TOWNS } from "../engine/content.js";

// A finished vigil, small enough for a link: which one it was, what it was
// played with and how it went. Nothing about the player is in it, and what
// follows the # is never sent to a server.
const KEY = "hearthlight-handed";
const MARK = "#vigil=";
const has = (table, id) => Object.hasOwn(table, id);

export const canHand = (r) => !r.road && !r.scenario && !r.layout && !gentle(r);
export const handedCode = (r) =>
  [
    r.town,
    r.seed.toString(36),
    r.tier || 0,
    r.challenge || "standard",
    r.endless ? 1 : 0,
    r.kit,
    r.keepsakes.join("_"),
    r.completed,
    Math.ceil(r.heart),
  ].join(".");
export const handedLink = (r, page = window.location) =>
  `${page.origin}${page.pathname}${MARK}${handedCode(r)}`;

const whole = (text, base, max) => {
  const n = parseInt(text, base);
  return Number.isInteger(n) && n >= 0 && n <= max && n.toString(base) === text
    ? n
    : null;
};
export function readHanded(code) {
  const parts = typeof code === "string" ? code.split(".") : [];
  if (parts.length !== 9) return null;
  const [town, , , challenge, , kit, things] = parts;
  const keepsakes = things ? things.split("_") : [];
  const seed = whole(parts[1], 36, 2 ** 32 - 1),
    tier = whole(parts[2], 10, TIERS.length - 1),
    endless = whole(parts[4], 10, 1),
    nights = whole(parts[7], 10, 9999),
    heart = whole(parts[8], 10, 100);
  if (
    [seed, tier, endless, nights, heart].includes(null) ||
    !has(TOWNS, town) ||
    !has(KITS, kit) ||
    !(challenge === "standard" || has(OATHS, challenge)) ||
    keepsakes.length > 2 ||
    new Set(keepsakes).size !== keepsakes.length ||
    !keepsakes.every((id) => has(KEEPSAKES, id))
  )
    return null;
  return {
    town,
    seed,
    tier,
    challenge,
    endless: endless === 1,
    loan: { kit, keepsakes },
    nights,
    heart,
  };
}
// Why this player cannot start it yet, or null.
export function waitingOn(state, v) {
  if (!townUnlocked(state, v.town))
    return `Save ${TOWNS[TOWNS[v.town].requires].name} first, and the road there opens.`;
  if ((v.endless || v.challenge !== "standard") && !state.wins[v.town])
    return `Save ${TOWNS[v.town].name} once first.`;
  if (v.tier > tierLimit(state, v.town))
    return `Save ${TOWNS[v.town].name}, or the town before it, on “${TIERS[v.tier - 1].name}” first.`;
  return null;
}
export const sameVigil = (v, r) =>
  Boolean(v) &&
  canHand(r) &&
  ["town", "seed", "tier", "challenge", "endless"].every((k) => v[k] === r[k]);

const nights = (n) => `${n} ${n === 1 ? "night" : "nights"}`;
export const theirs = (v) =>
  v.heart > 0
    ? `They held ${nights(v.nights)}, with the Hearth at ${v.heart}.`
    : `They held ${nights(v.nights)} before the fire went out.`;
export function compared(v, r) {
  const more = r.completed - v.nights || Math.ceil(r.heart) - v.heart;
  return `${theirs(v)} ${more > 0 ? "You did better." : more < 0 ? "Theirs stands, for now." : "You are even."}`;
}

const stored = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
// The link is read once and taken out of the address, so that a reload does not
// bring back a vigil the player has already put down.
function receive() {
  const { hash, pathname, search } = window.location;
  if (!hash.startsWith(MARK)) return stored();
  const code = hash.slice(MARK.length);
  window.history.replaceState(null, "", pathname + search);
  if (!readHanded(code)) return stored();
  try {
    localStorage.setItem(KEY, code);
  } catch {
    /* It still lasts until the page closes. */
  }
  return code;
}
export function useHanded() {
  const [code, setCode] = useState(receive);
  useEffect(() => {
    const change = () => setCode(receive());
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const putDown = useCallback(() => {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* Nothing was kept. */
    }
    setCode(null);
  }, []);
  return [code ? readHanded(code) : null, putDown];
}
export async function handOn(r) {
  const url = handedLink(r);
  const phone =
    typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
  if (phone && navigator.share) {
    await navigator.share({ title: `Hold ${TOWNS[r.town].name}`, url });
    return "Handed on.";
  }
  await navigator.clipboard.writeText(url);
  return "Link copied. Whoever opens it gets the same nights, and your kit.";
}
