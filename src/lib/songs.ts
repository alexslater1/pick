export interface Tuning {
  id: number;
  name: string;
  /** Low string to high, such as "D A D G B E". */
  notes: string;
}

export type Stage = "not_started" | "learning" | "can_play";

export interface Song {
  id: number;
  title: string;
  artist: string | null;
  tuningId: number | null;
  capo: number | null;
  link: string | null;
  stage: Stage;
  wantToLearn: boolean;
  coverUrl: string | null;
}

export type Tab = "want_to_learn" | Stage | "all";

/**
 * The songs to show in a tab, with the ones marked want to learn first and
 * otherwise in the order given. Choosing a tuning hides songs without one.
 */
export function songsToShow(
  songs: Song[],
  tab: Tab,
  tuningId: number | null,
): Song[] {
  return songs
    .filter((song) => inTab(song, tab))
    .filter((song) => tuningId === null || song.tuningId === tuningId)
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
