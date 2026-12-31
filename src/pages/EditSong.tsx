import { useState } from "react";
import { FindCover } from "../components/FindCover.tsx";
import { SongForm } from "../components/SongForm.tsx";
import { deleteSong, updateSong, type Library } from "../data/songs.ts";
import { findByLink } from "../lib/link.ts";
import type { NewSong } from "../lib/songForm.ts";
import { isSameSong, type Song } from "../lib/songs.ts";

interface EditSongProps extends Library {
  id: number;
  /** Called once the song has been saved or deleted. */
  onDone(): void;
  onTuningAdded(): void;
  /** Finds a cover, or returns a message saying why it couldn't. */
  onFindCover(id: number, song: NewSong): Promise<string | null>;
}

/** The form for changing or deleting a song. */
export function EditSong(props: EditSongProps) {
  const { songs, tunings, id, onDone, onTuningAdded, onFindCover } = props;
  const [problem, setProblem] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const song = songs.find((song) => song.id === id);
  if (!song) {
    return (
      <>
        <h1>Song not found</h1>
        <p className="lede">It may have been deleted.</p>
        <a className="back" href="#">
          Back to the songs
        </a>
      </>
    );
  }
  const { title } = song;

  async function save(song: Song, changed: NewSong) {
    const others = songs.filter((song) => song.id !== id);
    const existing = findByLink(others, changed.link ?? "");
    if (existing) return `“${existing.title}” already has this link.`;

    const problem = await updateSong(song, changed);
    if (problem) return problem;
    onDone();
    if (!isSameSong(song, changed)) onFindCover(id, changed);
    return null;
  }

  async function confirmDelete() {
    if (!window.confirm(`Delete “${title}”? This can't be undone.`)) return;
    setDeleting(true);
    setProblem(null);
    const problem = await deleteSong(id);
    setDeleting(false);
    if (problem) setProblem(problem);
    else onDone();
  }

  return (
    <>
      <h1>Edit song</h1>
      <p className="lede">{title}</p>
      <FindCover song={song} onFind={() => onFindCover(id, song)} />
      <SongForm
        song={song}
        tunings={tunings}
        onTuningAdded={onTuningAdded}
        onSave={(changed) => save(song, changed)}
      />
      <div className="delete-song">
        {problem && <p role="alert">{problem}</p>}
        <button type="button" disabled={deleting} onClick={confirmDelete}>
          {deleting ? "Deleting…" : "Delete song"}
        </button>
      </div>
    </>
  );
}
