export interface Tuning {
  id: number;
  name: string;
  /** Low string to high, such as "D A D G B E". */
  notes: string;
}

export type Stage = "not_started" | "learning" | "can_play";

export const TAGS = [
  { value: "strumming", label: "Strumming" },
  { value: "barre_chords", label: "Barre chords" },
  { value: "fingerpicking", label: "Fingerpicking" },
  { value: "riffs", label: "Riffs" },
] as const;

/** A style of playing. */
export type Tag = (typeof TAGS)[number]["value"];

export interface Song {
  id: number;
  title: string;
  artist: string | null;
  tuningId: number | null;
  capo: number | null;
  link: string | null;
  stage: Stage;
  wantToLearn: boolean;
  tags: Tag[];
  coverUrl: string | null;
}

export type Tab = "want_to_learn" | Stage | "all";

/** What the list is narrowed down to. Null means any. */
export interface Filters {
  tab: Tab;
  tuningId: number | null;
  tag: Tag | null;
}

/**
 * The songs that fit every filter, with the ones marked want to learn first
 * and otherwise in the order given. Choosing a tuning hides songs without one.
 */
export function songsToShow(
  songs: Song[],
  { tab, tuningId, tag }: Filters,
): Song[] {
  return songs
    .filter((song) => inTab(song, tab))
    .filter((song) => tuningId === null || song.tuningId === tuningId)
    .filter((song) => tag === null || song.tags.includes(tag))
    .sort((a, b) => Number(b.wantToLearn) - Number(a.wantToLearn));
}

function inTab(song: Song, tab: Tab): boolean {
  if (tab === "all") return true;
  if (tab === "want_to_learn") return song.wantToLearn;
  return song.stage === tab;
}

/** Whether two versions of a song have the same title and artist. */
export function isSameSong(
  a: Pick<Song, "title" | "artist">,
  b: Pick<Song, "title" | "artist">,
): boolean {
  return a.title === b.title && a.artist === b.artist;
}

/** How to set up the guitar, such as "Standard, capo 2". */
export function describeSetup(
  tuning: Tuning | undefined,
  capo: number | null,
): string {
  const name = tuning?.name ?? "Tuning not set";
  return capo === null ? name : `${name}, capo ${capo}`;
}
