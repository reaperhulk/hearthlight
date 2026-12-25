import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BLESSINGS, KEEPSAKES, KITS, VISITORS } from "../../engine/content.js";
import { Keepsake } from "../art/Keepsake.jsx";
import { Sigil } from "../art/Sigil.jsx";
import { Visitor } from "../art/Visitor.jsx";

describe("every choice has a picture", () => {
  it.each([
    ["blessing", Sigil, BLESSINGS],
    ["visitor", Visitor, VISITORS],
    ["keepsake", Keepsake, KEEPSAKES],
    ["kit", Keepsake, KITS],
  ])("draws each %s, and no two alike", (_, Picture, all) => {
    const blank = renderToStaticMarkup(<Picture id="nobody" />);
    const drawn = Object.keys(all).map((id) =>
      renderToStaticMarkup(<Picture id={id} />),
    );
    for (const svg of drawn) expect(svg).not.toBe(blank);
    expect(new Set(drawn).size).toBe(drawn.length);
  });
});
