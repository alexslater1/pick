import { SongRow } from "../components/SongRow.tsx";
import type { Library } from "../data/songs.ts";
import { songsToShow, type Tab } from "../lib/songs.ts";
import "../styles/song-list.css";

const TABS: { value: Tab; label: string }[] = [
  { value: "want_to_learn", label: "Want to learn" },
  { value: "learning", label: "Learning" },
  { value: "can_play", label: "Can play" },
  { value: "not_started", label: "Not started" },
  { value: "all", label: "All" },
];

interface SongListProps extends Library {
  tab: Tab;
  tuningId: number | null;
  editable: boolean;
  onTabChange(tab: Tab): void;
  onTuningChange(tuningId: number | null): void;
}

/** Every song, narrowed down by tab and tuning. */
export function SongList(props: SongListProps) {
  const { songs, tunings, tab, tuningId, editable } = props;
  const { onTabChange, onTuningChange } = props;
  const shown = songsToShow(songs, tab, tuningId);
  const chosen = tunings.find((tuning) => tuning.id === tuningId);

  let empty = "No songs in this tab yet.";
  if (tab === "all") empty = "There are no songs here yet.";
  if (chosen) empty = `No songs in ${chosen.name} in this tab.`;

  return (
    <>
      <div className="tabs" role="group" aria-label="Songs to show">
        {TABS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === tab}
            onClick={() => onTabChange(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <label className={chosen ? "tuning-picker chosen" : "tuning-picker"}>
        Tuning
        <select
          value={tuningId ?? ""}
          onChange={(e) => onTuningChange(Number(e.target.value) || null)}
        >
          <option value="">Any</option>
          {tunings.map(({ id, name, notes }) => (
            <option key={id} value={id}>
              {name} ({notes})
            </option>
          ))}
        </select>
      </label>
      {shown.length > 0 ? (
        <ul className="song-list">
          {shown.map((song) => (
            <SongRow
              key={song.id}
              song={song}
              tuning={tunings.find((tuning) => tuning.id === song.tuningId)}
              editable={editable}
            />
          ))}
        </ul>
      ) : (
        <p className="lede">{empty}</p>
      )}
    </>
  );
}
