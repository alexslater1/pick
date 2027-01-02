import { useEffect, useRef, useState } from "react";
import { keepLatest } from "../lib/latest.ts";
import {
  withChanges,
  type QuickChange,
  type Song,
  type UnsavedChange,
} from "../lib/songs.ts";
import { loadLibrary, saveQuickChange, type Library } from "./songs.ts";

/**
 * One person's songs and tunings, or null until they've loaded. They load again when
 * the app comes back into view, in case another device changed them.
 *
 * `userId` can't change while the component is on the page.
 *
 * A change from the list shows straight away, and goes back if it can't be
 * saved.
 */
export function useLibrary(userId: string) {
  const [library, setLibrary] = useState<Library | null>(null);
  const [failed, setFailed] = useState(false);
  const [unsaved, setUnsaved] = useState<UnsavedChange[]>([]);
  const [saveProblem, setSaveProblem] = useState<string | null>(null);
  const lastSave = useRef<Promise<unknown>>(Promise.resolve());

  const [load] = useState(() =>
    keepLatest(
      () => loadLibrary(userId),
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

  async function changeSong(song: Song, change: QuickChange) {
    const added = { songId: song.id, change };
    setUnsaved((unsaved) => [...unsaved, added]);
    setSaveProblem(null);

    // One at a time, or two quick changes to a song could be saved in the
    // wrong order
    const save = lastSave.current.then(() => saveQuickChange(song, change));
    lastSave.current = save;
    const problem = await save;

    if (problem) {
      setSaveProblem(problem);
    } else {
      setLibrary(
        (library) =>
          library && {
            ...library,
            songs: withChanges(library.songs, [added]),
          },
      );
    }
    setUnsaved((unsaved) => unsaved.filter((change) => change !== added));
    load();
  }

  return {
    library: library && {
      ...library,
      songs: withChanges(library.songs, unsaved),
    },
    failed,
    load,
    changeSong,
    saveProblem,
    dismissSaveProblem: () => setSaveProblem(null),
  };
}
