import { editHash } from "../lib/route.ts";
import {
  describeSetup,
  STAGES,
  type QuickChange,
  type Song,
  type Stage,
  type Tuning,
} from "../lib/songs.ts";
import { splitNotes, stringNames, writeSteps } from "../lib/tab.ts";
import { Cover } from "./Cover.tsx";
import { Star } from "./Star.tsx";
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
          {song.starred && !onChange && <Star label="Starred" />}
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
            aria-label={`Star ${song.title}`}
            aria-pressed={song.starred}
            title="Star, to keep it at the top"
            onClick={() => onChange({ starred: !song.starred })}
          >
            <Star />
          </button>
          <a href={editHash(song.id)} aria-label={`Edit ${song.title}`}>
            Edit
          </a>
        </div>
      )}
      {song.notes && <SongNotes song={song} tuning={tuning} />}
    </li>
  );
}

/** A song's typed notes, then its tabs, closed until asked for. */
function SongNotes({ song, tuning }: { song: Song; tuning?: Tuning }) {
  const strings = stringNames(tuning);
  const { text, tabs } = splitNotes(song.notes ?? "", strings);
  let label = "Notes";
  if (tabs.length > 0) label = text ? "Notes and tab" : "Tab";

  return (
    <details className="song-notes">
      <summary aria-label={`${label} for ${song.title}`}>{label}</summary>
      {text && <pre>{text}</pre>}
      {tabs.map(({ name, steps }, i) => (
        <div key={i}>
          {name && <h3>{name}</h3>}
          <pre className="tab">{writeSteps(steps, strings)}</pre>
        </div>
      ))}
    </details>
  );
}
