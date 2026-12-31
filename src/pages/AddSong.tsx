import { useState } from "react";
import { SongRow } from "../components/SongRow.tsx";
import { addSong, type Library } from "../data/songs.ts";
import { findByLink } from "../lib/link.ts";
import { readSongForm, type NewSong } from "../lib/songForm.ts";
import "../styles/form.css";

const CAPO_FRETS = Array.from({ length: 12 }, (_, i) => i + 1);

interface AddSongProps extends Library {
  /** Empty unless the form was opened by sharing. */
  sharedLink: string;
  sharedTitle: string;
  onSaved(song: NewSong): void;
}

/** The form for a new song, or the song that already has its link. */
export function AddSong(props: AddSongProps) {
  const { songs, tunings, sharedLink, sharedTitle, onSaved } = props;
  const [link, setLink] = useState(sharedLink);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const existing = findByLink(songs, link);
  if (existing) {
    return (
      <>
        <h1>Already saved</h1>
        <p className="lede">This song has the same link.</p>
        <ul className="song-list">
          <SongRow
            song={existing}
            tuning={tunings.find((tuning) => tuning.id === existing.tuningId)}
          />
        </ul>
        <p>
          <a className="back" href="#">
            Back to the songs
          </a>
        </p>
      </>
    );
  }

  async function submit(form: FormData) {
    const song = readSongForm(form);
    setBusy(true);
    setProblem(null);
    const failure = await addSong(song);
    setBusy(false);
    if (failure) setProblem(failure);
    else onSaved(song);
  }

  return (
    <>
      <h1>Add a song</h1>
      <p className="lede">Only the title is needed.</p>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault(); // keeps what was typed if saving fails
          submit(new FormData(e.currentTarget));
        }}
      >
        <label>
          Link
          <input
            type="url"
            name="link"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            pattern="https?://.+"
            title="A web link, starting with https://"
            placeholder="https://"
          />
        </label>
        {sharedTitle && (
          <div className="shared-title">
            Video title
            <strong>{sharedTitle}</strong>
          </div>
        )}
        <label>
          Title
          <input
            name="title"
            autoComplete="off"
            pattern=".*\S.*"
            title="The song's title"
            required
          />
        </label>
        <label>
          Artist
          <input name="artist" autoComplete="off" />
        </label>
        <label>
          Tuning
          <select name="tuning">
            <option value="">Not set</option>
            {tunings.map(({ id, name, notes }) => (
              <option key={id} value={id}>
                {name} ({notes})
              </option>
            ))}
          </select>
        </label>
        <label>
          Capo
          <select name="capo">
            <option value="">None</option>
            {CAPO_FRETS.map((fret) => (
              <option key={fret} value={fret}>
                Fret {fret}
              </option>
            ))}
          </select>
        </label>
        <label>
          Stage
          <select name="stage">
            <option value="not_started">Not started</option>
            <option value="learning">Learning</option>
            <option value="can_play">Can play</option>
          </select>
        </label>
        <label className="checkbox">
          <input type="checkbox" name="wantToLearn" />
          Want to learn
        </label>
        {problem && <p role="alert">{problem}</p>}
        <button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </button>
        <a className="back" href="#">
          Cancel
        </a>
      </form>
    </>
  );
}
