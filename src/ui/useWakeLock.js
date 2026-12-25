import { useEffect } from "react";

// A night can pass without a touch, and a phone would dim halfway through it.
export function useWakeLock(wanted) {
  useEffect(() => {
    if (!wanted || !navigator.wakeLock) return;
    let lock = null,
      over = false;
    navigator.wakeLock.request("screen").then(
      (held) => {
        if (over) held.release().catch(() => {});
        else lock = held;
      },
      // Refused on low battery, or in a hidden page. The night goes on.
      () => {},
    );
    return () => {
      over = true;
      lock?.release().catch(() => {});
    };
  }, [wanted]);
}
