import { useEffect, useState } from "react";
import { youtubeId } from "../lib/link.ts";

/**
 * The title of the YouTube video a link goes to. It's empty until it's known,
 * and stays empty if YouTube won't say or the title was already given.
 */
export function useVideoTitle(link: string, known: boolean): string {
  const [video, setVideo] = useState({ id: "", title: "" });
  const id = known ? null : youtubeId(link);

  useEffect(() => {
    if (!id) return;
    const request = new AbortController();
    loadTitle(id, request.signal).then(
      (title) => setVideo({ id, title }),
      (error) => {
        if (!request.signal.aborted) console.error(error);
      },
    );
    return () => request.abort();
  }, [id]);

  return video.id === id ? video.title : "";
}

async function loadTitle(id: string, signal: AbortSignal): Promise<string> {
  const params = new URLSearchParams({
    url: `https://www.youtube.com/watch?v=${id}`,
    format: "json",
  });
  const response = await fetch(`https://www.youtube.com/oembed?${params}`, {
    signal,
  });
  if (!response.ok) {
    throw new Error(`YouTube gave no title for ${id}: ${response.status}`);
  }
  return (await response.json()).title;
}
