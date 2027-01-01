import { editHash } from "../lib/route.ts";
import {
  describeSetup,
  STAGES,
  type QuickChange,
  type Song,
  type Stage,
  type Tuning,
} from "../lib/songs.ts";
import { Cover } from "./Cover.tsx";
import "../styles/song-row.css";

interface SongRowProps {
  song: Song;
  tuning?: Tuning;
  /** Left out for visitors, who can't change anything. */
  onChange?(change: QuickChange): void;
}

/** A song in the list. Choosing it opens its tutorial, if it has a link. */
export function SongRow({ song, tuning, onChange }: SongRowProps) {
  return (
    <li className={onChange ? "song-row editable" : "song-row"}>
      <Cover url={song.coverUrl} />
      <div className="song-name">
        <h2>
          {song.link ? (
            // In a new tab, as leaving this one would clear the chosen tuning
            <a href={song.link} target="_blank" rel="noreferrer">
              {song.title}
            </a>
          ) : (
            song.title
          )}
          {song.wantToLearn && !onChange && <Star label="Want to learn" />}
        </h2>
        {song.artist && <p>{song.artist}</p>}
      </div>
      <div className="song-setup">
        <p>{describeSetup(tuning, song.capo)}</p>
        {!song.link && <p>No link</p>}
      </div>
      {onChange && (
        <div className="song-controls">
          <select
            aria-label={`Stage of ${song.title}`}
            value={song.stage}
            onChange={(e) => onChange({ stage: e.target.value as Stage })}
          >
            {STAGES.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <button
            type="button"
            aria-label={`Want to learn ${song.title}`}
            aria-pressed={song.wantToLearn}
            title="Want to learn"
            onClick={() => onChange({ wantToLearn: !song.wantToLearn })}
          >
            <Star />
          </button>
          <a href={editHash(song.id)} aria-label={`Edit ${song.title}`}>
            Edit
          </a>
        </div>
      )}
      {song.notes && (
        <details className="song-notes">
          <summary aria-label={`Notes on ${song.title}`}>Notes</summary>
          <pre>{song.notes}</pre>
        </details>
      )}
    </li>
  );
}

/** Hidden from screen readers unless it has a label. */
function Star({ label }: { label?: string }) {
  return (
    <svg
      className="star"
      viewBox="0 0 16 16"
      role={label && "img"}
      aria-hidden={!label}
    >
      {label && <title>{label}</title>}
      <path d="m8 1.5 2 4.2 4.6.6-3.4 3.2.9 4.6L8 11.8l-4.1 2.3.9-4.6L1.4 6.3 6 5.7Z" />
    </svg>
  );
}
