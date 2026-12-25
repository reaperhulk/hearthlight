// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { buzz } from "../buzz.js";

afterEach(() => vi.unstubAllGlobals());
it("vibrates for the Hearth on a touch device only, and not in a flurry", () => {
  const vibrate = vi.fn();
  let touch = false;
  vi.stubGlobal("matchMedia", () => ({ matches: touch }));
  window.matchMedia = globalThis.matchMedia;
  Object.defineProperty(navigator, "vibrate", {
    configurable: true,
    value: vibrate,
  });
  buzz("heart", 1000);
  expect(vibrate).not.toHaveBeenCalled();
  touch = true;
  buzz("shot", 1000);
  buzz("heart", 1000);
  buzz("heart", 1200);
  buzz("heart", 1500);
  expect(vibrate).toHaveBeenCalledTimes(2);
});
