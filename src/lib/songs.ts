import { unaccented } from "./text.ts";

export interface Tuning {
  id: number;
  name: string;
  /** Low string to high, such as "D A D G B E". */
  notes: string;
}

export const STAGES = [
  { value: "not_started", label: "Not started" },
  { value: "learning", label: "Learning" },
  { value: "can_play", label: "Can play" },
] as const;

export type Stage = (typeof STAGES)[number]["value"];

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
  /** Starred songs come first in the list. */
  starred: boolean;
  tags: Tag[];
  /** How to play it, such as the fingering, then any tab. */
  notes: string | null;
  coverUrl: string | null;
}

/** What can be changed from the list, without the form. */
export type QuickChange = Partial<Pick<Song, "stage" | "starred">>;

export interface UnsavedChange {
  songId: number;
  change: QuickChange;
}

export type Tab = "all" | "starred" | Stage;

/** What the list is narrowed down to. Null or an empty search means any. */
export interface Filters {
  tab: Tab;
  tuningId: number | null;
  tag: Tag | null;
  search: string;
}

/**
 * The songs that fit every filter, with the starred ones first and otherwise in
 * the order given. Choosing a tuning hides songs without one.
 */
export function songsToShow(
  songs: Song[],
  { tab, tuningId, tag, search }: Filters,
): Song[] {
  return songs
    .filter((song) => inTab(song, tab))
    .filter((song) => tuningId === null || song.tuningId === tuningId)
    .filter((song) => tag === null || song.tags.includes(tag))
    .filter((song) => matches(song, search))
    .sort((a, b) => Number(b.starred) - Number(a.starred));
}

function inTab(song: Song, tab: Tab): boolean {
  if (tab === "all") return true;
  if (tab === "starred") return song.starred;
  return song.stage === tab;
}

/**
 * Whether every word searched for is somewhere in the title or artist, even
 * inside another word. Capitals, accents and punctuation make no difference.
 */
function matches({ title, artist }: Song, search: string): boolean {
  // Closed up rather than split, so "acdc" and "ac dc" both find "AC/DC"
  const names = unaccented(`${title} ${artist ?? ""}`).replace(
    /[^\p{L}\p{N}\s]/gu,
    "",
  );
  return unaccented(search)
    .split(/[^\p{L}\p{N}]+/u)
    .every((word) => names.includes(word));
}

/** The songs as they'll be once these changes are saved, oldest change first. */
export function withChanges(songs: Song[], changes: UnsavedChange[]): Song[] {
  return songs.map((song) =>
    changes
      .filter(({ songId }) => songId === song.id)
      .reduce((changed, { change }) => ({ ...changed, ...change }), song),
  );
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
