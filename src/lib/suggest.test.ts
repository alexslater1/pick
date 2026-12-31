import { describe, expect, it } from "vitest";
import { suggestSong } from "./suggest.ts";

describe("suggestSong", () => {
  it.each([
    "Paper Boats - The Tin Harbour",
    "Paper Boats – The Tin Harbour (Guitar Lesson)",
    "Paper Boats- The Tin Harbour [EASY]",
    "Paper Boats - The Tin Harbour - Fingerstyle Guitar Tutorial + TAB",
    "Paper Boats fingerstyle guitar tutorial with full on-screen Tab - The Tin Harbour",
    "Paper Boats - The Tin Harbour | Easy Guitar Lesson | Six String Shed",
    "Paper Boats - The Tin Harbour (Official Music Video) [HD]",
    "Guitar Lesson | Paper Boats - The Tin Harbour",
    "Easy Guitar Tutorial: Paper Boats - The Tin Harbour",
    "How to play Paper Boats by The Tin Harbour on acoustic guitar",
    "Learn to play Paper Boats by The Tin Harbour - Guitar Tutorial for Beginners!",
    "Paper Boats by The Tin Harbour in Drop D tuning (with tabs)",
    'How to Play "Paper Boats" by The Tin Harbour',
    "The Tin Harbour - “Paper Boats” Guitar Lesson",
    "🎸 Paper Boats - The Tin Harbour 🔥 #guitar #tutorial",
  ])("reads the song and artist in %j", (videoTitle) => {
    expect(suggestSong(videoTitle)).toEqual({
      title: "Paper Boats",
      artist: "The Tin Harbour",
    });
  });

  it.each([
    ["Paper Boats", "Paper Boats"],
    ["How to play Paper Boats", "Paper Boats"],
    ["Paper Boats EASY Guitar Tutorial", "Paper Boats"],
    ["Paper Boats - Guitar Lesson by Six String Shed", "Paper Boats"],
    ["Paper Boats Guitar Lesson | Six String Shed", "Paper Boats"],
    ["Drifting On Guitar Lesson", "Drifting On"],
    ["Stand by Me guitar chords", "Stand by Me"],
    ["Lo-Fi Lanterns acoustic cover", "Lo-Fi Lanterns"],
    ["505 guitar tutorial", "505"],
  ])("leaves the artist empty in %j", (videoTitle, title) => {
    expect(suggestSong(videoTitle)).toEqual({ title, artist: "" });
  });

  it.each([
    ["Easy - Mara Quill", "Easy", "Mara Quill"],
    ["Down by the Weir - Mara Quill", "Down by the Weir", "Mara Quill"],
    ["(Half) The Moon - Mara Quill", "(Half) The Moon", "Mara Quill"],
    ["My Guitar Sleeps - Mara Quill", "My Guitar Sleeps", "Mara Quill"],
    ["Video (Reprise) - Mara Quill", "Video (Reprise)", "Mara Quill"],
  ])("keeps the whole name in %j", (videoTitle, title, artist) => {
    expect(suggestSong(videoTitle)).toEqual({ title, artist });
  });

  it.each(["", "Easy Guitar Lesson", "🎸 #guitar"])(
    "suggests nothing for %j",
    (videoTitle) => {
      expect(suggestSong(videoTitle)).toEqual({ title: "", artist: "" });
    },
  );
});
