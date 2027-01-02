import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  addBeat,
  BAR_LINE,
  emptyBeat,
  HIGHEST_FRET,
  MOVES,
  MUTED,
  nextBeat,
  removeBeat,
  setCell,
  toggleBarLine,
  withDigit,
  withFret,
  withMove,
  type Place,
  type Step,
  type Tab,
} from "../lib/tab.ts";
import "../styles/tab-editor.css";

const FEWEST_STEPS = 17; // fills the width of a laptop's page
const LOW_FRETS = Array.from({ length: 13 }, (_, fret) => String(fret));
const HIGH_FRETS = Array.from({ length: HIGHEST_FRET - 12 }, (_, i) =>
  String(i + 13),
);

interface TabEditorProps {
  tab: Tab;
  /** The strings' names, highest first. */
  strings: string[];
  onChange(tab: Tab): void;
  onRemove(): void;
}

/** One piece of tab, filled in by choosing a place on a string and a fret. */
export function TabEditor({
  tab,
  strings,
  onChange,
  onRemove,
}: TabEditorProps) {
  const { steps } = tab;
  const [at, setAt] = useState(0);
  const [string, setString] = useState(0);
  const [highFrets, setHighFrets] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const chosen = useRef<HTMLButtonElement>(null);
  // Noted here, as adding a bar line can take away the cell with the focus
  const typing = useRef(false);

  // There's always an empty beat to go on to
  const length = Math.max(FEWEST_STEPS, steps.length + 1, at + 1);
  const shown: Step[] = Array.from(
    { length },
    (_, i) => steps[i] ?? emptyBeat(),
  );
  const beat = steps[at];
  const cell = beat && beat !== BAR_LINE ? beat[string] : "";

  useEffect(() => {
    if (!grid.current || !chosen.current) return;
    if (typing.current) chosen.current.focus();
    typing.current = false;
    // Keeps the next beat in view too. Only sideways, so the page stays still
    const { offsetLeft, offsetWidth } = chosen.current;
    const end = offsetLeft + 2 * offsetWidth - grid.current.clientWidth;
    if (grid.current.scrollLeft < end) grid.current.scrollLeft = end;
  }, [at, string]);

  function write(cell: string) {
    onChange({ ...tab, steps: setCell(steps, at, string, cell) });
  }

  function change(edit: (place: Place) => Place) {
    const place = edit({ steps, at });
    onChange({ ...tab, steps: place.steps });
    setAt(place.at);
  }

  function pressFret(fret: string) {
    write(withFret(cell, fret));
    setAt(nextBeat(steps, at, 1));
  }

  function pressKey(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key.toLowerCase();
    if (/^\d$/.test(key)) write(withDigit(cell, key));
    else if (key === MUTED) write(withFret(cell, MUTED));
    else if (MOVES.some(({ symbol }) => symbol === key)) {
      write(withMove(cell, key));
    } else if (key === "backspace" || key === "delete") write("");
    else if (key === BAR_LINE) change(toggleBarLine);
    else if (key === "arrowleft") setAt(nextBeat(steps, at, -1));
    else if (key === "arrowright") setAt(nextBeat(steps, at, 1));
    else if (key === "arrowup") setString(Math.max(0, string - 1));
    else if (key === "arrowdown") {
      setString(Math.min(strings.length - 1, string + 1));
    } else return;
    typing.current = true;
    e.preventDefault(); // or the arrows would scroll the page
  }

  return (
    <fieldset className="tab-editor">
      <legend>Tab</legend>
      <div className="tab-head">
        <input
          aria-label="Part of the song"
          value={tab.name}
          onChange={(e) => onChange({ ...tab, name: e.target.value })}
          placeholder="Part, such as Intro"
          autoComplete="off"
        />
        <button type="button" className="quiet" onClick={onRemove}>
          Remove
        </button>
      </div>
      <p className="tab-hint">
        Choose a place on a string, then a fret. With a keyboard, type the fret
        and move with the arrows.
      </p>
      <div onKeyDown={pressKey}>
        <div className="tab-grid" ref={grid}>
          <div className="tab-strings" aria-hidden>
            {strings.map((name, i) => (
              <span key={i}>{name}</span>
            ))}
          </div>
          {shown.map((step, i) =>
            step === BAR_LINE ? (
              <div key={i} className="tab-bar-line" />
            ) : (
              <div key={i} className="tab-beat">
                {step.map((cell, s) => {
                  const isChosen = i === at && s === string;
                  return (
                    <button
                      key={s}
                      ref={isChosen ? chosen : undefined}
                      type="button"
                      aria-label={`${strings[s]} string, step ${i + 1}, ${cell || "empty"}`}
                      aria-pressed={isChosen}
                      tabIndex={isChosen ? 0 : -1}
                      autoFocus={isChosen && steps.length === 0}
                      onClick={() => {
                        setAt(i);
                        setString(s);
                      }}
                    >
                      <span>{cell}</span>
                    </button>
                  );
                })}
              </div>
            ),
          )}
        </div>
        <div className="tab-keys" role="group" aria-label="Fret">
          {(highFrets ? HIGH_FRETS : LOW_FRETS).map((fret) => (
            <button key={fret} type="button" onClick={() => pressFret(fret)}>
              {fret}
            </button>
          ))}
          <button
            type="button"
            className="quiet"
            aria-label={highFrets ? "Frets 0 to 12" : "Frets 13 to 24"}
            onClick={() => setHighFrets(!highFrets)}
          >
            {highFrets ? "0–12" : "13+"}
          </button>
        </div>
        <div className="tab-keys" role="group" aria-label="How it's played">
          {MOVES.map(({ symbol, label }) => (
            <button
              key={symbol}
              type="button"
              className="quiet"
              aria-label={label}
              title={label}
              aria-pressed={cell.startsWith(symbol)}
              onClick={() => write(withMove(cell, symbol))}
            >
              {symbol}
            </button>
          ))}
          <button
            type="button"
            className="quiet"
            aria-label="Muted"
            title="Muted"
            onClick={() => pressFret(MUTED)}
          >
            {MUTED}
          </button>
          <button
            type="button"
            className="quiet"
            disabled={!cell}
            onClick={() => write("")}
          >
            Clear
          </button>
        </div>
        <div className="tab-steps">
          <button
            type="button"
            className="quiet"
            aria-pressed={steps[at - 1] === BAR_LINE}
            disabled={at === 0}
            onClick={() => change(toggleBarLine)}
          >
            Bar line
          </button>
          <button
            type="button"
            className="quiet"
            onClick={() => change(addBeat)}
          >
            Add gap
          </button>
          <button
            type="button"
            className="quiet"
            disabled={at >= steps.length}
            onClick={() => change(removeBeat)}
          >
            Delete step
          </button>
        </div>
      </div>
    </fieldset>
  );
}
