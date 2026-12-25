import { useEffect, useRef, useState } from "react";

// Counts toward a new value so income and spending are noticed. The exact
// value is always available to assistive technology.
export function AnimatedNumber({ value, still = false }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    from.current = value;
    if (still || start === value) return;
    const began = performance.now();
    let frame;
    const step = (now) => {
      const f = Math.min(1, (now - began) / 450);
      setShown(Math.round(start + (value - start) * (1 - (1 - f) ** 3)));
      if (f < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    // An interrupted count must never leave a stale number on screen.
    const settle = setTimeout(() => setShown(value), 600);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
    };
  }, [value, still]);
  return (
    <>
      <span aria-hidden="true">{still ? value : shown}</span>
      <span className="sr-only">{value}</span>
    </>
  );
}
