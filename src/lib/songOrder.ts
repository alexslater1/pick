import { fits, phrase, plain, type Recording } from "./recording.ts";
import type { Suggestion } from "./suggest.ts";

/**
 * A MusicBrainz search for recordings that fit a suggestion either way round,
 * or null unless there are two names to tell apart.
 */
export function orderQuery({ title, artist }: Suggestion): string | null {
  if (!plain(title) || !plain(artist)) return null;
  const [a, b] = [phrase(title), phrase(artist)];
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
