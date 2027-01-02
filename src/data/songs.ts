import { readEvery, type Row } from "../lib/export.ts";
import type { NewSong } from "../lib/songForm.ts";
import {
  isSameSong,
  type QuickChange,
  type Song,
  type Tuning,
} from "../lib/songs.ts";
import { supabase } from "./supabase.ts";

const SAVE_FAILED =
  "Couldn't save the song. Check your connection and try again.";

const LONGEST_QUICK_SAVE_MS = 15_000;

// Postgres's code for a value that has to be unique but isn't
const ALREADY_EXISTS = "23505";

export interface Library {
  /** Newest first. */
  songs: Song[];
  tunings: Tuning[];
}

/** One person's songs and tunings, and the tunings everyone has. */
export async function loadLibrary(userId: string): Promise<Library> {
  const [songs, tunings] = await Promise.all([
    supabase
      .from("songs")
      // want_to_learn is from before it was just a star
      .select(
        "id, title, artist, tuningId:tuning_id, capo, link, stage, starred:want_to_learn, tags, notes, coverUrl:cover_url",
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .overrideTypes<Song[], { merge: false }>()
      .throwOnError(),
    supabase
      .from("tunings")
      .select("id, name, notes")
      .or(ownOrShared(userId))
      .order("id")
      .overrideTypes<Tuning[], { merge: false }>()
      .throwOnError(),
  ]);
  return { songs: songs.data, tunings: tunings.data };
}

/** Tunings that came with the app belong to nobody. */
function ownOrShared(userId: string): string {
  return `user_id.is.null,user_id.eq.${userId}`;
}

/** What `loadLibrary` does, with every field, as the text of a JSON file. */
export async function exportLibrary(userId: string): Promise<string> {
  // Songs first, so a tuning added meanwhile can't be missing from the file
  const songs = await readTable("songs", userId);
  const tunings = await readTable("tunings", userId);
  const exportedAt = new Date().toISOString();
  return JSON.stringify({ exportedAt, tunings, songs }, null, 2);
}

function readTable(table: "songs" | "tunings", userId: string): Promise<Row[]> {
  return readEvery(async (id) => {
    const { data } = await supabase
      .from(table)
      .select("*")
      .or(ownOrShared(userId))
      .gt("id", id)
      .order("id")
      .overrideTypes<Row[], { merge: false }>()
      .throwOnError();
    return data;
  });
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

/**
 * Saves only what was changed from the list, so an edit made on another device
 * is kept. Returns a message if it couldn't.
 */
export async function saveQuickChange(
  { id, title }: Song,
  { stage, starred }: QuickChange,
): Promise<string | null> {
  const { data, error } = await supabase
    .from("songs")
    // Whichever is undefined is left out of the request
    .update({ stage, want_to_learn: starred })
    .eq("id", id)
    .select("id")
    .abortSignal(AbortSignal.timeout(LONGEST_QUICK_SAVE_MS));
  if (error) {
    console.error(error);
    return `Couldn't change “${title}”. Check your connection and try again.`;
  }
  if (data.length === 0) return `“${title}” has been deleted.`;
  return null;
}

/** Deletes a song, or returns a message saying why it couldn't. */
export async function deleteSong(id: number): Promise<string | null> {
  const { error } = await supabase.from("songs").delete().eq("id", id);
  if (!error) return null;
  console.error(error);
  return "Couldn't delete the song. Check your connection and try again.";
}

/** Saves a new tuning and gives it back, or a message saying why it couldn't. */
export async function addTuning(
  name: string,
  notes: string,
): Promise<Tuning | { problem: string }> {
  const { data, error } = await supabase
    .from("tunings")
    .insert({ name, notes })
    .select("id, name, notes")
    .single<Tuning>();
  if (!error) return data;
  if (error.code === ALREADY_EXISTS) {
    return { problem: `There's already a tuning called “${name}”.` };
  }
  console.error(error);
  return {
    problem: "Couldn't add the tuning. Check your connection and try again.",
  };
}

function toRow(song: NewSong) {
  return {
    title: song.title,
    artist: song.artist,
    tuning_id: song.tuningId,
    capo: song.capo,
    link: song.link,
    stage: song.stage,
    want_to_learn: song.starred,
    tags: song.tags,
    notes: song.notes,
  };
}
