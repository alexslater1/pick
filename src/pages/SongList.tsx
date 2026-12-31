import { SongRow } from "../components/SongRow.tsx";
import type { Library } from "../data/songs.ts";
import {
  songsToShow,
  TAGS,
  type Filters,
  type Tab,
  type Tag,
} from "../lib/songs.ts";
import "../styles/song-list.css";

const TABS: { value: Tab; label: string }[] = [
  { value: "want_to_learn", label: "Want to learn" },
  { value: "learning", label: "Learning" },
  { value: "can_play", label: "Can play" },
  { value: "not_started", label: "Not started" },
  { value: "all", label: "All" },
];

interface SongListProps extends Library {
  filters: Filters;
  editable: boolean;
  onFilter(filters: Filters): void;
}

/** Every song, narrowed down by tab, tuning and style. */
export function SongList(props: SongListProps) {
  const { songs, tunings, filters, editable, onFilter } = props;
  const shown = songsToShow(songs, filters);
  const tuning = tunings.find(({ id }) => id === filters.tuningId);
  const tag = TAGS.find(({ value }) => value === filters.tag);

  let empty = "No songs in this tab yet.";
  if (filters.tab === "all") empty = "There are no songs here yet.";
  if (tuning || tag) {
    const inTuning = tuning ? ` in ${tuning.name}` : "";
    const tagged = tag ? ` tagged ${tag.label.toLowerCase()}` : "";
    empty = `No songs${inTuning}${tagged} in this tab.`;
  }

  return (
    <>
      <div className="tabs" role="group" aria-label="Songs to show">
        {TABS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === filters.tab}
            onClick={() => onFilter({ ...filters, tab: value })}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="filters">
        <label className={tuning && "chosen"}>
          Tuning
          <select
            value={filters.tuningId ?? ""}
            onChange={(e) =>
              onFilter({ ...filters, tuningId: Number(e.target.value) || null })
            }
          >
            <option value="">Any</option>
            {tunings.map(({ id, name, notes }) => (
              <option key={id} value={id}>
                {name} ({notes})
              </option>
            ))}
          </select>
        </label>
        <label className={tag && "chosen"}>
          Style
          <select
            value={filters.tag ?? ""}
            onChange={(e) =>
              onFilter({ ...filters, tag: (e.target.value as Tag) || null })
            }
          >
            <option value="">Any</option>
            {TAGS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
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
