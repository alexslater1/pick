import type { Song, Stage, Tag } from "./songs.ts";

/** What the form can set. The cover is found separately. */
export type NewSong = Omit<Song, "id" | "coverUrl">;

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
    tags: form.getAll("tags") as Tag[],
    notes: withoutBlankEnds(String(form.get("notes") ?? "")) || null,
  };
}

/** Keeps the first line's indent, as chords or tab may be lined up with it. */
function withoutBlankEnds(text: string): string {
  return text.trimEnd().replace(/^\s*\n/, "");
}
