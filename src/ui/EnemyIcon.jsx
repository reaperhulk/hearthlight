import { useCallback } from "react";
import { drawCreature, HEAD } from "./art/creatures.js";

// The same creature the road will bring, small enough to sit in a list.
export function EnemyIcon({ type, dark = false }) {
  const mount = useCallback(
    (canvas) => {
      if (!canvas) return;
      canvas.width = 88;
      canvas.height = 88;
      const ctx = canvas.getContext("2d");
      const scale = 76 / (HEAD[type] + 26);
      drawCreature(ctx, type, 42, 6 + HEAD[type] * scale, scale, 0.2);
      if (!dark) return;
      ctx.globalCompositeOperation = "source-in";
      ctx.fillStyle = "#0c1715";
      ctx.fillRect(0, 0, 88, 88);
    },
    [type, dark],
  );
  return <canvas className="enemy-icon" ref={mount} aria-hidden="true" />;
}
