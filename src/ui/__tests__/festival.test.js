import { expect, it } from "vitest";
import { FESTIVALS, festivalOn } from "../art/festival.js";

it("keeps three festivals, one of them across the end of the year", () => {
  const on = (month, day) => festivalOn(new Date(2027, month - 1, day, 12));
  expect(on(12, 19)).toBe(null);
  expect(on(12, 20)).toBe("midwinter");
  expect(on(1, 2)).toBe("midwinter");
  expect(on(1, 3)).toBe(null);
  expect(on(6, 21)).toBe("midsummer");
  expect(on(10, 31)).toBe("hallows");
  expect(on(11, 2)).toBe(null);
  expect(on(9, 25)).toBe(null);
  for (const { says, lamps } of Object.values(FESTIVALS)) {
    expect(says).toBeTruthy();
    expect(lamps.length).toBeGreaterThan(1);
  }
});
