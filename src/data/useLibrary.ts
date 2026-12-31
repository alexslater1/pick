import { useEffect, useState } from "react";
import { keepLatest } from "../lib/latest.ts";
import { loadLibrary, type Library } from "./songs.ts";

/**
 * The songs and tunings, or null until they've loaded. They load again when
 * the app comes back into view, in case another device changed them.
 */
export function useLibrary() {
  const [library, setLibrary] = useState<Library | null>(null);
  const [failed, setFailed] = useState(false);

  const [load] = useState(() =>
    keepLatest(
      loadLibrary,
      (loaded) => {
        setLibrary(loaded);
        setFailed(false);
      },
      (error) => {
        console.error(error);
        setFailed(true);
      },
    ),
  );

  useEffect(() => {
    const loadIfVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    load();
    document.addEventListener("visibilitychange", loadIfVisible);
    return () =>
      document.removeEventListener("visibilitychange", loadIfVisible);
  }, [load]);

  return { library, failed, load };
}
