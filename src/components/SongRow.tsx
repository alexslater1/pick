import { editHash } from "../lib/route.ts";
import { describeSetup, type Song, type Tuning } from "../lib/songs.ts";
import { Cover } from "./Cover.tsx";
import "../styles/song-row.css";

interface SongRowProps {
  song: Song;
  tuning?: Tuning;
  editable: boolean;
}

/** A song in the list. Choosing it opens its tutorial, if it has a link. */
export function SongRow({ song, tuning, editable }: SongRowProps) {
  return (
    <li className="song-row">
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
          {song.wantToLearn && <Mark />}
        </h2>
        {song.artist && <p>{song.artist}</p>}
      </div>
      <div className="song-setup">
        <p>{describeSetup(tuning, song.capo)}</p>
        {!song.link && <p>No link</p>}
      </div>
      {editable && (
        <a
          className="edit-song"
          href={editHash(song.id)}
          aria-label={`Edit ${song.title}`}
        >
          Edit
        </a>
      )}
    </li>
  );
}

function Mark() {
  return (
    <svg className="mark" viewBox="0 0 16 16" role="img">
      <title>Want to learn</title>
      <path d="m8 1.5 2 4.2 4.6.6-3.4 3.2.9 4.6L8 11.8l-4.1 2.3.9-4.6L1.4 6.3 6 5.7Z" />
    </svg>
  );
}
