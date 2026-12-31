import { useState } from "react";
import { useSongOrder } from "../data/useSongOrder.ts";
import { readSongForm, type NewSong } from "../lib/songForm.ts";
import { TAGS, type Tuning } from "../lib/songs.ts";
import type { Suggestion } from "../lib/suggest.ts";
import "../styles/form.css";

const CAPO_FRETS = Array.from({ length: 12 }, (_, i) => i + 1);

interface SongFormProps {
  /** What the form starts with. */
  song: NewSong;
  tunings: Tuning[];
  videoTitle?: string;
  /** Fills the title and artist until something is typed in them. */
  suggestion?: Suggestion;
  onLinkChange?(link: string): void;
  /** Saves the song, or returns a message saying why it couldn't. */
  onSave(song: NewSong): Promise<string | null>;
}

/** The fields of a song, whether it's new or being changed. */
export function SongForm(props: SongFormProps) {
  const { song, tunings, videoTitle, suggestion, onLinkChange, onSave } = props;
  // Null until typed in or swapped, so a suggestion never replaces a change
  const [changedTitle, setTitle] = useState<string | null>(null);
  const [changedArtist, setArtist] = useState<string | null>(null);
  const suggested = useSongOrder(
    suggestion,
    changedTitle !== null || changedArtist !== null,
  );
  const title = changedTitle ?? (song.title || suggested.title);
  const artist = changedArtist ?? (song.artist || suggested.artist);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function swap() {
    setTitle(artist);
    setArtist(title);
  }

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
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoComplete="off"
          pattern=".*\S.*"
          title="The song's title"
          required
        />
      </label>
      <button
        type="button"
        className="swap"
        disabled={!title && !artist}
        onClick={swap}
      >
        Swap title and artist
      </button>
      <label>
        Artist
        <input
          name="artist"
          value={artist}
          onChange={(e) => setArtist(e.target.value)}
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
      <fieldset>
        <legend>Style</legend>
        {TAGS.map(({ value, label }) => (
          <label key={value} className="checkbox">
            <input
              type="checkbox"
              name="tags"
              value={value}
              defaultChecked={song.tags.includes(value)}
            />
            {label}
          </label>
        ))}
      </fieldset>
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
