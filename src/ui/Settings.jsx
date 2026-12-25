import { Fragment, useEffect, useRef, useState } from "react";
import { canBuzz } from "./buzz.js";
import { download } from "./postcard.js";
import { asideSave } from "./useVillagePersistence.js";

const KEYS = [
  [
    "Any time",
    [["M"], "Mute or unmute"],
    [["Tab", "Enter"], "Move to a plot or button and press it"],
    [["Esc"], "Clear the selection"],
  ],
  [
    "By day",
    [["1", "…", "7"], "Choose a building"],
    [["D"], "Start the night"],
  ],
  [
    "By night",
    [["1", "…", "4"], "Send the Warden to a road"],
    [["Shift", "1", "…", "4"], "Flare a road"],
    [["Q", "W", "E", "R"], "Mend roads 1 to 4"],
    [["F"], "Fetch the nearest wisp"],
    [["N"], "Call the next group early"],
    [["[", "]"], "Slower or faster"],
    [["Space"], "Pause"],
  ],
];

export function Settings({ state, act, onClose, onImport, onWorkshop }) {
  const [text, setText] = useState(""),
    [note, setNote] = useState("");
  const dialog = useRef(null),
    file = useRef(null);
  const restore = (read, done) => {
    try {
      const data = read();
      if (!data || typeof data !== "object" || !("saveVersion" in data))
        throw Error();
      onImport(data);
      setNote(done);
    } catch {
      setNote("That save could not be read. Your progress is unchanged.");
    }
  };
  useEffect(() => {
    const previous = document.activeElement;
    const panel = dialog.current;
    panel.querySelector("button")?.focus();
    const keys = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = [
        ...panel.querySelectorAll(
          "button:not(:disabled), input, select, textarea, summary",
        ),
      ].filter(
        (el) => !el.closest("details:not([open])") || el.tagName === "SUMMARY",
      );
      const first = items[0],
        last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    panel.addEventListener("keydown", keys);
    return () => {
      panel.removeEventListener("keydown", keys);
      if (previous?.isConnected) previous.focus();
    };
  }, [onClose]);
  return (
    <div className="modal-backdrop">
      <section
        ref={dialog}
        className="settings panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
      >
        <div className="section-heading">
          <h2 id="settings-title">Tend the details</h2>
          <button onClick={onClose} aria-label="Close settings">
            ×
          </button>
        </div>
        <p>The game pauses while you are here.</p>
        {state.settings.muted && (
          <div className="setting-row">
            All sound is muted.
            <button
              onClick={() =>
                act({ type: "setting", key: "muted", value: false })
              }
            >
              Unmute
            </button>
          </div>
        )}
        {["music", "effects", "ambience"].map((id) => (
          <label className="setting-row" key={id}>
            {id[0].toUpperCase() + id.slice(1)}
            <input
              aria-label={`${id} volume`}
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={state.settings[id]}
              onChange={(e) =>
                act({ type: "setting", key: id, value: Number(e.target.value) })
              }
            />
          </label>
        ))}
        {[
          canBuzz() && ["buzz", "Vibrate when the Hearth is hurt"],
          ["motion", "Animated scenery and effects"],
          ["contrast", "High-contrast battlefield"],
          ["guide", "Show the introductory guide"],
          ["recording", "Record a local playtest · nothing is sent"],
        ]
          .filter(Boolean)
          .map(([id, label]) => (
            <label className="setting-row" key={id}>
              {label}
              <input
                type="checkbox"
                checked={state.settings[id]}
                onChange={(e) =>
                  act({ type: "setting", key: id, value: e.target.checked })
                }
              />
            </label>
          ))}
        <label className="setting-row">
          Visual effects
          <select
            aria-label="Visual effects intensity"
            value={state.settings.intensity}
            onChange={(e) =>
              act({
                type: "setting",
                key: "intensity",
                value: Number(e.target.value),
              })
            }
          >
            <option value={1}>Full scenery</option>
            <option value={0.3}>Low effects</option>
            <option value={0}>Essential cues only</option>
          </select>
        </label>
        <label className="setting-row">
          Night speed
          <select
            aria-label="Night speed setting"
            value={state.settings.speed}
            onChange={(e) =>
              act({
                type: "setting",
                key: "speed",
                value: Number(e.target.value),
              })
            }
          >
            <option value={0.5}>Half speed</option>
            <option value={1}>Normal</option>
            <option value={2}>Double</option>
            <option value={3}>Triple</option>
          </select>
        </label>
        <details>
          <summary>Carry your fire · save and restore</summary>
          <p>
            Take this save to another device. Bringing one in replaces the
            progress here, and what was here is set aside in case you want it
            back.
          </p>
          <div className="button-row">
            <button
              onClick={() => {
                download(
                  new Blob([JSON.stringify(state)], {
                    type: "application/json",
                  }),
                  `hearthlight-${new Date().toLocaleDateString("sv")}.json`,
                );
                setNote("Saved to your downloads.");
              }}
            >
              Save to a file
            </button>
            <button onClick={() => file.current.click()}>Open a file</button>
            <input
              ref={file}
              type="file"
              hidden
              accept=".json,application/json"
              aria-label="Save file"
              onChange={async (e) => {
                const [chosen] = e.target.files;
                e.target.value = "";
                if (!chosen) return;
                const saved = await chosen.text().catch(() => "");
                restore(() => JSON.parse(saved), "Your fire has been carried.");
              }}
            />
            {asideSave() && (
              <button
                onClick={() => restore(asideSave, "Your earlier fire is back.")}
              >
                Bring back the save before that
              </button>
            )}
          </div>
          <p>Or carry it as text:</p>
          <textarea
            aria-label="Save transfer text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Your save will appear here"
            rows={4}
          />
          <div className="button-row">
            <button
              onClick={() => {
                const save = JSON.stringify(state);
                setText(save);
                setNote("Save ready. Select and copy the text.");
                navigator.clipboard?.writeText(save).then(
                  () => setNote("Copied. Paste it on the other device."),
                  () => {},
                );
              }}
            >
              Export save
            </button>
            <button
              disabled={!state.round && !state.lastPlaytestRound}
              onClick={() => {
                setText(
                  JSON.stringify({
                    format: "hearthlight-playtest-v1",
                    build: __COMMIT__,
                    viewport: [window.innerWidth, window.innerHeight],
                    browser: navigator.userAgent,
                    round: state.round || state.lastPlaytestRound,
                    attempts: state.playtestLog,
                  }),
                );
                setNote(
                  "Playtest record ready. It includes the seed, commands, outcomes and, if recording was enabled, accepted and rejected inputs. Nothing is uploaded; copy it only if you choose to share it.",
                );
              }}
            >
              Export playtest record
            </button>
            <button
              disabled={!text.trim()}
              onClick={() =>
                restore(() => JSON.parse(text), "Your fire has been carried.")
              }
            >
              Import save
            </button>
          </div>
          <p role="status">{note}</p>
        </details>
        <details>
          <summary>Design and replay tools</summary>
          <p>Author a local encounter or inspect a recorded attempt.</p>
          <button onClick={onWorkshop}>Open encounter workshop</button>
        </details>
        <details>
          <summary>Keyboard</summary>
          <dl className="keys">
            {KEYS.map(([when, ...rows]) => (
              <Fragment key={when}>
                <dt className="when">{when}</dt>
                {rows.map(([keys, does]) => (
                  <div key={does}>
                    <dt>
                      {keys.map((key) => (
                        <kbd key={key}>{key}</kbd>
                      ))}
                    </dt>
                    <dd>{does}</dd>
                  </div>
                ))}
              </Fragment>
            ))}
          </dl>
        </details>
      </section>
    </div>
  );
}
