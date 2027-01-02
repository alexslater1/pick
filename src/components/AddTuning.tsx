import { useState, type KeyboardEvent } from "react";
import { addTuning } from "../data/songs.ts";
import type { Tuning } from "../lib/songs.ts";
import { hasTuning, readNotes } from "../lib/tunings.ts";

interface AddTuningProps {
  /** The tunings there are already. */
  tunings: Tuning[];
  onAdded(tuning: Tuning): void;
  onCancel(): void;
}

/** The part of the song form that adds a tuning to choose from. */
export function AddTuning({ tunings, onAdded, onCancel }: AddTuningProps) {
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function add() {
    if (busy) return;
    const tidyName = name.trim().replace(/\s+/g, " ");
    if (!tidyName) {
      setProblem("Give the tuning a name.");
      return;
    }
    if (hasTuning(tunings, tidyName)) {
      setProblem(`There's already a tuning called “${tidyName}”.`);
      return;
    }
    const tidyNotes = readNotes(notes);
    if (!tidyNotes) {
      setProblem(
        "Give six notes with spaces between them, such as D A D F# A D.",
      );
      return;
    }

    setBusy(true);
    setProblem(null);
    const saved = await addTuning(tidyName, tidyNotes);
    setBusy(false);
    if ("problem" in saved) setProblem(saved.problem);
    else onAdded(saved);
  }

  function addOnEnter(e: KeyboardEvent) {
    if (e.key !== "Enter") return;
    e.preventDefault(); // or it would save the song
    add();
  }

  // The boxes have no name, which keeps them out of the song that's saved
  return (
    <fieldset className="add-tuning">
      <legend>New tuning</legend>
      <label>
        Name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={addOnEnter}
          autoComplete="off"
          autoFocus
        />
      </label>
      <label>
        Notes, low to high
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onKeyDown={addOnEnter}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          placeholder="D A D F# A D"
        />
      </label>
      {problem && <p role="alert">{problem}</p>}
      <div className="add-tuning-buttons">
        <button type="button" disabled={busy} onClick={add}>
          {busy ? "Adding…" : "Add tuning"}
        </button>
        <button
          type="button"
          className="quiet"
          disabled={busy}
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </fieldset>
  );
}
