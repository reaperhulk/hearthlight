import { useCallback } from "react";
import { drawBuilding } from "./village-draw.js";
// How far each stands above and below the point it is drawn from, so that a tall
// roof is not cut off by the edge of its card.
const TOPS = {
  wall: 26,
  tower: 62,
  farm: 12,
  lantern: 35,
  bell: 56,
  lodge: 46,
  skep: 36,
};
const FOOT = 25;
export function BuildingIcon({ type }) {
  const mount = useCallback(
    (canvas) => {
      if (!canvas) return;
      canvas.width = 100;
      canvas.height = 100;
      const ctx = canvas.getContext("2d");
      const top = TOPS[type],
        scale = Math.min(type === "lodge" ? 1.26 : 1.45, 96 / (top + FOOT));
      drawBuilding(ctx, type, 48, 50 + ((top - FOOT) / 2) * scale, scale);
    },
    [type],
  );
  return <canvas className="building-icon" ref={mount} aria-hidden="true" />;
}
