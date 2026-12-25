import { useState } from "react";
import { BLESSINGS, VISITORS } from "../engine/content.js";
import { Sigil } from "./art/Sigil.jsx";

// Blessings, and whatever has been promised to the stranger.
const held = (id) => BLESSINGS[id] || VISITORS.stranger.options[id];
// Press one to be reminded what it does; there is no hovering on a phone.
export function HeldBlessings({ ids }) {
  const [open, setOpen] = useState(null);
  if (!ids.length) return null;
  const shown = ids.includes(open) ? open : null;
  return (
    <div className="held-blessings">
      {ids.map((id) => (
        <button
          key={id}
          className={BLESSINGS[id] ? undefined : "struck"}
          aria-expanded={shown === id}
          title={held(id).detail}
          onClick={() => setOpen(shown === id ? null : id)}
        >
          <Sigil id={BLESSINGS[id] ? id : "bargain"} /> {held(id).name}
        </button>
      ))}
      <p role="status">{shown && held(shown).detail}</p>
    </div>
  );
}
