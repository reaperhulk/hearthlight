import { useState } from "react";
import { BLESSINGS } from "../engine/content.js";
import { Sigil } from "./art/Sigil.jsx";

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
          aria-expanded={shown === id}
          title={BLESSINGS[id].detail}
          onClick={() => setOpen(shown === id ? null : id)}
        >
          <Sigil id={id} /> {BLESSINGS[id].name}
        </button>
      ))}
      <p role="status">{shown && BLESSINGS[shown].detail}</p>
    </div>
  );
}
