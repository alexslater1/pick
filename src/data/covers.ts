import { albumQuery, findCoverUrl } from "../lib/cover.ts";
import type { NewSong } from "../lib/songForm.ts";
import { searchRecordings } from "./musicbrainz.ts";
import { supabase } from "./supabase.ts";

const LONGEST_SEARCH_MS = 60_000;

/**
 * Finds a song's album cover and saves its address, or returns a message
 * saying why it couldn't.
 */
export async function findCover(
  id: number,
  { title, artist }: Pick<NewSong, "title" | "artist">,
): Promise<string | null> {
  if (!artist) return "Finding a cover needs an artist.";

  let url: string | null;
  try {
    const recordings = await searchRecordings(
      albumQuery(title, artist),
      AbortSignal.timeout(LONGEST_SEARCH_MS),
    );
    url = findCoverUrl(title, artist, recordings);
  } catch (error) {
    console.error(error);
    return "MusicBrainz didn't answer. It's often busy, so try again later.";
  }
  if (!url || !(await imageLoads(url))) return "No cover found.";

  const { error } = await supabase
    .from("songs")
    .update({ cover_url: url })
    .eq("id", id)
    // The song may have been changed to another one during the search
    .eq("title", title)
    .eq("artist", artist);
  if (!error) return null;
  console.error(error);
  return "Couldn't save the cover. Check your connection and try again.";
}

function imageLoads(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = url;
  });
}
