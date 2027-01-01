import { describe, expect, it } from "vitest";
import { readSongForm } from "./songForm.ts";

function read(fields: Record<string, string>, tags: string[] = []) {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  for (const tag of tags) form.append("tags", tag);
  return readSongForm(form);
}

describe("readSongForm", () => {
  it("reads every field", () => {
    expect(
      read(
        {
          link: "https://youtu.be/abc123DEF45",
          title: " Paper Boats ",
          artist: "The Tin Harbour ",
          tuning: "2",
          capo: "3",
          stage: "learning",
          wantToLearn: "on",
          notes: "Thumb on the low E",
        },
        ["barre_chords", "riffs"],
      ),
    ).toEqual({
      link: "https://youtu.be/abc123DEF45",
      title: "Paper Boats",
      artist: "The Tin Harbour",
      tuningId: 2,
      capo: 3,
      stage: "learning",
      wantToLearn: true,
      tags: ["barre_chords", "riffs"],
      notes: "Thumb on the low E",
    });
  });

  it("keeps notes lined up, without blank lines around them", () => {
    const chords = "   C      G\nx32010 320003\n\n  Then let ring";
    expect(read({ notes: `\n  \n${chords} \n\n` }).notes).toBe(chords);
    expect(read({ notes: " \n \n" }).notes).toBeNull();
  });

  it("reads a song with only a title", () => {
    expect(
      read({
        link: "",
        title: "Paper Boats",
        artist: " ",
        tuning: "",
        capo: "",
        stage: "not_started",
      }),
    ).toEqual({
      link: null,
      title: "Paper Boats",
      artist: null,
      tuningId: null,
      capo: null,
      stage: "not_started",
      wantToLearn: false,
      tags: [],
      notes: null,
    });
  });
});
