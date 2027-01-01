import { useState } from "react";
import { SongForm } from "../components/SongForm.tsx";
import { SongRow } from "../components/SongRow.tsx";
import { addSong, type Library } from "../data/songs.ts";
import { useVideoTitle } from "../data/useVideoTitle.ts";
import { findByLink, youtubeId } from "../lib/link.ts";
import type { NewSong } from "../lib/songForm.ts";
import type { QuickChange, Song } from "../lib/songs.ts";
import { suggestSong } from "../lib/suggest.ts";

interface AddSongProps extends Library {
  /** Empty unless the form was opened by sharing. */
  sharedLink: string;
  sharedTitle: string;
  onSaved(id: number, song: NewSong): void;
  onTuningAdded(): void;
  /** Changes the song that already has the link. */
  onChange(song: Song, change: QuickChange): void;
}

/** The form for a new song, or the song that already has its link. */
export function AddSong(props: AddSongProps) {
  const { songs, tunings, sharedLink, sharedTitle } = props;
  const { onSaved, onTuningAdded, onChange } = props;
  const [link, setLink] = useState(sharedLink);
  const givenTitle = link === sharedLink ? sharedTitle : "";
  const loadedTitle = useVideoTitle(link, givenTitle !== "");
  const videoTitle = givenTitle || loadedTitle;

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
            onChange={(change) => onChange(existing, change)}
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

  async function save(song: NewSong) {
    const saved = await addSong(song);
    if ("problem" in saved) return saved.problem;
    onSaved(saved.id, song);
    return null;
  }

  return (
    <>
      <h1>Add a song</h1>
      <p className="lede">Only the title is needed.</p>
      <SongForm
        song={{
          title: "",
          artist: null,
          tuningId: null,
          capo: null,
          link: sharedLink,
          stage: "not_started",
          wantToLearn: false,
          tags: [],
          notes: null,
        }}
        tunings={tunings}
        videoTitle={videoTitle}
        suggestion={youtubeId(link) ? suggestSong(videoTitle) : undefined}
        onLinkChange={setLink}
        onTuningAdded={onTuningAdded}
        onSave={save}
      />
    </>
  );
}
