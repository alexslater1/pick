import type { Song, Stage } from "./songs.ts";

export type NewSong = Omit<Song, "id">;

/** Reads the song form. Anything left empty is null. */
export function readSongForm(form: FormData): NewSong {
  const text = (name: string) => String(form.get(name) ?? "").trim();
  return {
    title: text("title"),
    artist: text("artist") || null,
    tuningId: Number(text("tuning")) || null,
    capo: Number(text("capo")) || null,
    link: text("link") || null,
    stage: text("stage") as Stage,
    wantToLearn: form.has("wantToLearn"),
  };
}
