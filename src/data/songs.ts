import type { Song, Tuning } from "../lib/songs.ts";
import { supabase } from "./supabase.ts";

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
        "id, title, artist, tuningId:tuning_id, capo, link, stage, wantToLearn:want_to_learn",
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
