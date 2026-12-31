import { useState } from "react";
import type { Song } from "../lib/songs.ts";
import { Cover } from "./Cover.tsx";

interface FindCoverProps {
  song: Song;
  /** Finds a cover, or returns a message saying why it couldn't. */
  onFind(): Promise<string | null>;
}

/** A song's cover, with a button to look for one if it's missing. */
export function FindCover({ song, onFind }: FindCoverProps) {
  const [problem, setProblem] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  async function find() {
    setSearching(true);
    setProblem(null);
    setProblem(await onFind());
    setSearching(false);
  }

  return (
    <div className="find-cover">
      <Cover url={song.coverUrl} />
      {!song.coverUrl && song.artist && (
        <button type="button" disabled={searching} onClick={find}>
          {searching ? "Looking…" : "Find cover"}
        </button>
      )}
      {!song.coverUrl && !song.artist && <p>Save an artist to get a cover.</p>}
      {problem && <p role="alert">{problem}</p>}
    </div>
  );
}
