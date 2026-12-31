import { useState } from "react";
import { readSongForm, type NewSong } from "../lib/songForm.ts";
import type { Tuning } from "../lib/songs.ts";
import "../styles/form.css";

const CAPO_FRETS = Array.from({ length: 12 }, (_, i) => i + 1);

interface SongFormProps {
  /** What the form starts with. */
  song: NewSong;
  tunings: Tuning[];
  videoTitle?: string;
  onLinkChange?(link: string): void;
  /** Saves the song, or returns a message saying why it couldn't. */
  onSave(song: NewSong): Promise<string | null>;
}

/** The fields of a song, whether it's new or being changed. */
export function SongForm(props: SongFormProps) {
  const { song, tunings, videoTitle, onLinkChange, onSave } = props;
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(form: FormData) {
    setBusy(true);
    setProblem(null);
    setProblem(await onSave(readSongForm(form)));
    setBusy(false);
  }

  return (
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
          defaultValue={song.link ?? ""}
          onChange={(e) => onLinkChange?.(e.target.value)}
          pattern="https?://.+"
          title="A web link, starting with https://"
          placeholder="https://"
        />
      </label>
      {videoTitle && (
        <div className="shared-title">
          Video title
          <strong>{videoTitle}</strong>
        </div>
      )}
      <label>
        Title
        <input
          name="title"
          defaultValue={song.title}
          autoComplete="off"
          pattern=".*\S.*"
          title="The song's title"
          required
        />
      </label>
      <label>
        Artist
        <input
          name="artist"
          defaultValue={song.artist ?? ""}
          autoComplete="off"
        />
      </label>
      <label>
        Tuning
        <select name="tuning" defaultValue={song.tuningId ?? ""}>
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
        <select name="capo" defaultValue={song.capo ?? ""}>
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
        <select name="stage" defaultValue={song.stage}>
          <option value="not_started">Not started</option>
          <option value="learning">Learning</option>
          <option value="can_play">Can play</option>
        </select>
      </label>
      <label className="checkbox">
        <input
          type="checkbox"
          name="wantToLearn"
          defaultChecked={song.wantToLearn}
        />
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
  );
}
