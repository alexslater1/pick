import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Song } from "../lib/songs.ts";
import { SongList } from "./SongList.tsx";

const TUNINGS = [{ id: 1, name: "Standard", notes: "E A D G B E" }];

const PAPER_BOATS: Song = {
  id: 1,
  title: "Paper Boats",
  artist: "The Tin Harbour",
  tuningId: 1,
  capo: 2,
  link: "https://youtu.be/abc123DEF45",
  stage: "learning",
  wantToLearn: true,
  coverUrl: null,
};

function html(songs: Song[]) {
  return renderToString(
    <SongList
      songs={songs}
      tunings={TUNINGS}
      tab="want_to_learn"
      tuningId={null}
      editable={false}
      onTabChange={() => {}}
      onTuningChange={() => {}}
    />,
  );
}

describe("SongList", () => {
  it("links a song to its tutorial and shows its tuning and capo", () => {
    const page = html([PAPER_BOATS]);
    expect(page).toContain('href="https://youtu.be/abc123DEF45"');
    expect(page).toContain("Standard, capo 2");
  });

  it("shows a song's cover only when it has one", () => {
    const coverUrl =
      "https://coverartarchive.org/release-group/made-up-album/front-250";
    expect(html([{ ...PAPER_BOATS, coverUrl }])).toContain(`src="${coverUrl}"`);
    expect(html([PAPER_BOATS])).not.toContain("<img");
  });

  it("shows a song that only has a title", () => {
    const page = html([
      {
        ...PAPER_BOATS,
        artist: null,
        tuningId: null,
        capo: null,
        link: null,
      },
    ]);
    expect(page).toContain("Tuning not set");
    expect(page).toContain("No link");
    expect(page).not.toContain("href");
  });

  it("says when there's nothing to show", () => {
    expect(html([])).toContain("No songs in this tab yet.");
  });
});
