import { useCallback } from "react";
import { drawGuest } from "./art/guests.js";

export function GuestIcon({ name, dark = false }) {
  const mount = useCallback(
    (canvas) => {
      if (!canvas) return;
      canvas.width = canvas.height = 124;
      const ctx = canvas.getContext("2d");
      ctx.translate(69, 74);
      ctx.scale(4.6, 4.6);
      drawGuest(ctx, name, { lamp: !dark });
      if (!dark) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "source-in";
      ctx.fillStyle = "#0c1715";
      ctx.fillRect(0, 0, 124, 124);
    },
    [name, dark],
  );
  return <canvas className="guest-icon" ref={mount} aria-hidden="true" />;
}
