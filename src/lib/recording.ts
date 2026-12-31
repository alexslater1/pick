/** The parts used of a recording in MusicBrainz. */
export interface Recording {
  title: string;
  "artist-credit": Credit[];
  releases?: Release[];
}

/** An album or single that a recording is on. */
export interface Release {
  /** Such as "1994", "1994-08" or "1994-08-29". Missing or empty if unknown. */
  date?: string;
  status?: string;
  /** Left out for some releases, often when it's the recording's artist. */
  "artist-credit"?: Credit[];
  "release-group": {
    id: string;
    "primary-type"?: string;
    /** Such as "Live" or "Compilation". */
    "secondary-types"?: string[];
  };
}

interface Credit {
  name: string;
  joinphrase?: string;
}

/**
 * Whether a recording is of this song by this artist. Both names have to match
 * in full, or "Wind" by "Dust" could fit too much.
 */
export function fits(
  recording: Recording,
  title: string,
  artist: string,
): boolean {
  return (
    plain(recording.title) === plain(title) &&
    isBy(recording["artist-credit"], artist)
  );
}

/** Whether an artist is one of those credited, or all of them together. */
export function isBy(credit: Credit[], artist: string): boolean {
  const everyone = credit
    .map(({ name, joinphrase = "" }) => name + joinphrase)
    .join("");
  return [everyone, ...credit.map(({ name }) => name)].some(
    (name) => plain(name) === plain(artist),
  );
}

/** A name as an exact phrase in a MusicBrainz search. */
export function phrase(name: string): string {
  return `"${name.replace(/["\\]/g, "\\$&")}"`;
}

/** A name without the details that video titles often leave out or change. */
export function plain(name: string): string {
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
