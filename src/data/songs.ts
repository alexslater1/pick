import type { NewSong } from "../lib/songForm.ts";
import { isSameSong, type Song, type Tuning } from "../lib/songs.ts";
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
        "id, title, artist, tuningId:tuning_id, capo, link, stage, wantToLearn:want_to_learn, tags, coverUrl:cover_url",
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

/** Saves a new song and gives its ID, or a message saying why it couldn't. */
export async function addSong(
  song: NewSong,
): Promise<{ id: number } | { problem: string }> {
  const { data, error } = await supabase
    .from("songs")
    .insert(toRow(song))
    .select("id")
    .single<{ id: number }>();
  if (!error) return data;
  console.error(error);
  return { problem: SAVE_FAILED };
}

/**
 * Saves changes to a song, or returns a message saying why it couldn't. A new
 * title or artist clears the cover, as it may be the wrong one.
 */
export async function updateSong(
  song: Song,
  changed: NewSong,
): Promise<string | null> {
  const row = toRow(changed);
  const { data, error } = await supabase
    .from("songs")
    .update(isSameSong(song, changed) ? row : { ...row, cover_url: null })
    .eq("id", song.id)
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
    tags: song.tags,
  };
}
