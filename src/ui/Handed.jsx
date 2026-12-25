import { KEEPSAKES, KITS, OATHS, TIERS, TOWNS } from "../engine/content.js";
import { Keepsake } from "./art/Keepsake.jsx";
import { theirs, waitingOn } from "./handed.js";

/** What a vigil is played with when it is not the player's own things. */
export function Loan({ loan, label }) {
  return (
    <ul className="loan" aria-label={label}>
      {[[loan.kit, KITS], ...loan.keepsakes.map((id) => [id, KEEPSAKES])].map(
        ([id, table]) => (
          <li key={id}>
            <Keepsake id={id} />
            <div>
              <strong>{table[id].name}</strong>
              <small>{table[id].detail || table[id].description}</small>
            </div>
          </li>
        ),
      )}
    </ul>
  );
}
export function Handed({ state, vigil, begin, putDown }) {
  const { town, tier, challenge, endless, seed, loan } = vigil;
  const wait = waitingOn(state, vigil);
  return (
    <section className="panel daily handed" aria-label="A vigil handed to you">
      <div>
        <span className="eyebrow">HANDED TO YOU</span>
        <h3>
          {[
            TOWNS[town].name,
            TIERS[tier].name,
            OATHS[challenge]?.name,
            endless && "Endless watch",
          ]
            .filter(Boolean)
            .join(" · ")}
        </h3>
        <p>
          Somebody stood these same nights and wants to know how you would do.{" "}
          {theirs(vigil)}
        </p>
        <Loan loan={loan} label="Lent to you for this vigil" />
        {wait && <p className="waits">{wait} This will wait here.</p>}
      </div>
      <div className="handed-actions">
        <button
          className="primary"
          disabled={Boolean(wait)}
          onClick={() => begin(town, { endless, challenge, tier, seed, loan })}
        >
          Take it up →
        </button>
        <button onClick={putDown}>Put it down</button>
      </div>
    </section>
  );
}
