import { describe, it, expect } from "vitest";
import { stoked } from "../art/hero.js";

describe("the fire on the title screen", () => {
  it("leaps when poked and settles within two seconds", () => {
    expect(stoked(Infinity)).toBe(0);
    expect(stoked(-0.01)).toBe(0);
    expect(stoked(0.15)).toBeGreaterThan(0.8);
    expect(stoked(1)).toBeLessThan(stoked(0.3));
    expect(stoked(2)).toBe(0);
  });
});
