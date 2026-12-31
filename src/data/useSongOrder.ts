import { useEffect, useState } from "react";
import { isSwapped, orderQuery } from "../lib/songOrder.ts";
import type { Suggestion } from "../lib/suggest.ts";
import { searchRecordings } from "./musicbrainz.ts";

const NOTHING: Suggestion = { title: "", artist: "" };

/**
 * A suggestion, turned round once MusicBrainz shows that its title is really
 * the artist. It stays as it is if `settled` is set before the answer comes.
 */
export function useSongOrder(
  suggestion: Suggestion = NOTHING,
  settled: boolean,
): Suggestion {
  const { title, artist } = suggestion;
  const [swapped, setSwapped] = useState(NOTHING);

  useEffect(() => {
    const names = { title, artist };
    const query = orderQuery(names);
    if (settled || !query) return;
    const request = new AbortController();
    searchRecordings(query, request.signal).then(
      (recordings) => {
        if (request.signal.aborted) return;
        if (isSwapped(names, recordings)) setSwapped(names);
      },
      (error) => {
        if (!request.signal.aborted) console.error(error);
      },
    );
    return () => request.abort();
  }, [title, artist, settled]);

  return swapped.title === title && swapped.artist === artist
    ? { title: artist, artist: title }
    : suggestion;
}
