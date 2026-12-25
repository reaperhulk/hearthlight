import { useState } from "react";
import { keepPostcard } from "./postcard.js";
import { canHand, handedLink, handOn } from "./handed.js";
import { nightMarks, shareText } from "./share.js";

export function Chronicle({ r, daily }) {
  const [copied, setCopied] = useState(null);
  const marks = nightMarks(r);
  // A first night that never reached dawn has nothing to chart or send on.
  if (marks.length < 2 && !r.completed) return null;
  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(shareText(r, daily));
      setCopied("Copied. No spoilers inside.");
    } catch {
      setCopied("Your browser would not allow copying.");
    }
  };
  const keepPicture = async () => {
    try {
      await keepPostcard(r);
      setCopied("A picture of your village, as it stands.");
    } catch (error) {
      // Closing the share sheet is a choice, not a failure.
      if (error?.name !== "AbortError")
        setCopied("Your browser would not make the picture.");
    }
  };
  const pass = async () => {
    try {
      setCopied(await handOn(r));
    } catch (error) {
      // Refused, so leave the link where it can be copied by hand.
      if (error?.name !== "AbortError") setCopied(handedLink(r));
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
      <div className="keepsake-actions">
        <button onClick={copyResult}>Copy result</button>
        <button onClick={keepPicture}>Keep a postcard</button>
        {canHand(r) && <button onClick={pass}>Dare a friend</button>}
      </div>
      <small role="status">{copied}</small>
    </div>
  );
}
