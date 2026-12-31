import type { Song } from "./songs.ts";

const VIDEO_ID = /^[\w-]{11}$/;

/** The ID in a YouTube link, or null if it isn't a link to a YouTube video. */
export function youtubeId(link: string): string | null {
  if (!URL.canParse(link)) return null;
  const { hostname, pathname, searchParams } = new URL(link);
  const [, first, second] = pathname.split("/");

  let id: string | null = null;
  if (hostname === "youtu.be") {
    id = first;
  } else if (/^((www|m|music)\.)?youtube\.com$/.test(hostname)) {
    const inPath = ["shorts", "live", "embed"].includes(first);
    id = inPath ? second : searchParams.get("v");
  }
  return id && VIDEO_ID.test(id) ? id : null;
}

/**
 * The song that already has a link. Links to one YouTube video count as the
 * same, and any other link has to match exactly.
 */
export function findByLink(songs: Song[], link: string): Song | undefined {
  const wanted = link.trim();
  if (!wanted) return undefined;
  const id = youtubeId(wanted);
  return songs.find(
    (song) =>
      song.link === wanted ||
      (id !== null && song.link !== null && youtubeId(song.link) === id),
  );
}
