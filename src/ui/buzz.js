// Short vibrations on phones that have them, for what matters most at night.
// Every one of these is also seen and heard.
const PATTERNS = {
  burst: 25,
  heart: [45, 40, 45],
  fall: 60,
  lost: [120, 80, 220],
  won: [30, 60, 30, 60, 90],
};
let last = -Infinity;
export const canBuzz = () =>
  typeof navigator.vibrate === "function" &&
  Boolean(window.matchMedia?.("(pointer: coarse)").matches);
export function buzz(type, now = performance.now()) {
  if (!PATTERNS[type] || now - last < 400 || !canBuzz()) return;
  last = now;
  navigator.vibrate(PATTERNS[type]);
}
