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
    });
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
    });
  });
});
