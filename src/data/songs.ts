import type { NewSong } from "../lib/songForm.ts";
import type { Song, Tuning } from "../lib/songs.ts";
import { supabase } from "./supabase.ts";

const SAVE_FAILED =
  "Couldn't save the song. Check your connection and try again.";

export interface Library {
  /** Newest first. */
  songs: Song[];
  tunings: Tuning[];
}

export async function loadLibrary(): Promise<Library> {
  const [songs, tunings] = await Promise.all([
    supabase
      .from("songs")
      .select(
        "id, title, artist, tuningId:tuning_id, capo, link, stage, wantToLearn:want_to_learn, coverUrl:cover_url",
      )
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .overrideTypes<Song[], { merge: false }>()
      .throwOnError(),
    supabase
      .from("tunings")
      .select("id, name, notes")
      .order("id")
      .overrideTypes<Tuning[], { merge: false }>()
      .throwOnError(),
  ]);
  return { songs: songs.data, tunings: tunings.data };
}

/** Saves a new song, or returns a message saying why it couldn't. */
export async function addSong(song: NewSong): Promise<string | null> {
  const { error } = await supabase.from("songs").insert(toRow(song));
  if (!error) return null;
  console.error(error);
  return SAVE_FAILED;
}

/** Saves changes to a song, or returns a message saying why it couldn't. */
export async function updateSong(
  id: number,
  song: NewSong,
): Promise<string | null> {
  const { data, error } = await supabase
    .from("songs")
    .update(toRow(song))
    .eq("id", id)
    .select("id");
  if (error) {
    console.error(error);
    return SAVE_FAILED;
  }
  // Changing a song that isn't there doesn't count as an error
  if (data.length === 0) return "This song has been deleted.";
  return null;
}

/** Deletes a song, or returns a message saying why it couldn't. */
export async function deleteSong(id: number): Promise<string | null> {
  const { error } = await supabase.from("songs").delete().eq("id", id);
  if (!error) return null;
  console.error(error);
  return "Couldn't delete the song. Check your connection and try again.";
}

function toRow(song: NewSong) {
  return {
    title: song.title,
    artist: song.artist,
    tuning_id: song.tuningId,
    capo: song.capo,
    link: song.link,
    stage: song.stage,
    want_to_learn: song.wantToLearn,
  };
}
