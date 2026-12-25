import { useState } from "react";
import { nightMarks, shareText } from "./share.js";

export function Chronicle({ r, daily }) {
  const [copied, setCopied] = useState(null);
  const marks = nightMarks(r);
  if (!marks.length) return null;
  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(shareText(r, daily));
      setCopied("Copied. No spoilers inside.");
    } catch {
      setCopied("Your browser would not allow copying.");
    }
  };
  return (
    <div className="chronicle">
      <ol aria-label="The Hearth at each dawn">
        {marks.slice(-24).map((m) => (
          <li
            key={m.night}
            className={m.share >= 1 ? "whole" : m.share > 0 ? "hurt" : "dark"}
            aria-label={`Night ${m.night}: Hearth ${m.heart}`}
            title={`Night ${m.night} · Hearth ${m.heart}`}
          >
            <span>
              <i style={{ height: `${Math.max(4, m.share * 100)}%` }} />
            </span>
            <small>{m.night}</small>
          </li>
        ))}
      </ol>
      <button onClick={copyResult}>Copy result</button>
      <small role="status">{copied}</small>
    </div>
  );
}
