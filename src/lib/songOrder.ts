import type { Suggestion } from "./suggest.ts";

/** The parts used of a recording in MusicBrainz. */
export interface Recording {
  title: string;
  "artist-credit": { name: string; joinphrase?: string }[];
}

/**
 * A MusicBrainz search for recordings that fit a suggestion either way round,
 * or null unless there are two names to tell apart.
 */
export function orderQuery({ title, artist }: Suggestion): string | null {
  if (!plain(title) || !plain(artist)) return null;
  const [a, b] = [title, artist].map(
    (name) => `"${name.replace(/["\\]/g, "\\$&")}"`,
  );
  return `(recording:${a} AND artist:${b}) OR (recording:${b} AND artist:${a})`;
}

/**
 * Whether the title and artist look to be the wrong way round. Bands and songs
 * can share names, so the order that more recordings fit wins.
 */
export function isSwapped(
  { title, artist }: Suggestion,
  recordings: Recording[],
): boolean {
  const fitting = (song: string, by: string) =>
    recordings.filter((recording) => fits(recording, song, by)).length;
  return fitting(artist, title) > fitting(title, artist);
}

/** Both names have to match in full, or "Wind" by "Dust" could fit too much. */
function fits(recording: Recording, title: string, artist: string): boolean {
  const credit = recording["artist-credit"];
  const everyone = credit
    .map(({ name, joinphrase = "" }) => name + joinphrase)
    .join("");
  return (
    plain(recording.title) === plain(title) &&
    [everyone, ...credit.map(({ name }) => name)].some(
      (name) => plain(name) === plain(artist),
    )
  );
}

/** A name without the details that video titles often leave out or change. */
function plain(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "") // accents
    .toLowerCase()
    .replace(/\([^()]*\)|\[[^[\]]*\]/g, " ")
    .replace(/['‘’]/g, "")
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word && word !== "the" && word !== "and")
    .join(" ");
}
