import type { Tuning } from "./songs.ts";

const STRINGS = 6;

/** Whether a name is used already. "Drop D" and "drop d" are the same. */
export function hasTuning(tunings: Tuning[], name: string): boolean {
  return tunings.some(
    (tuning) => tuning.name.toLowerCase() === name.toLowerCase(),
  );
}

/**
 * Tidies notes such as "d a d f♯ a d" into "D A D F# A D". Null unless
 * there's one for each string, with spaces between them.
 */
export function readNotes(text: string): string | null {
  const notes = text
    .replaceAll("♯", "#")
    .replaceAll("♭", "b")
    .split(/[\s,]+/)
    .filter(Boolean);
  if (notes.length !== STRINGS) return null;
  if (!notes.every((note) => /^[a-g][#b]?$/i.test(note))) return null;
  return notes
    .map((note) => note[0].toUpperCase() + note.slice(1).toLowerCase())
    .join(" ");
}
