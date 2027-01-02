import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Filters, Song } from "../lib/songs.ts";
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
  starred: true,
  tags: ["strumming"],
  notes: null,
  coverUrl: null,
};

function html(songs: Song[], filters: Partial<Filters> = {}) {
  return renderToString(
    <SongList
      songs={songs}
      tunings={TUNINGS}
      filters={{
        tab: "starred",
        tuningId: null,
        tag: null,
        search: "",
        ...filters,
      }}
      onFilter={() => {}}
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

  it("shows a song's notes to visitors, only when it has some", () => {
    const notes = "   C\nx32010";
    expect(html([{ ...PAPER_BOATS, notes }])).toContain(`<pre>${notes}</pre>`);
    expect(html([PAPER_BOATS])).not.toContain("Notes");
  });

  it("shows tab apart from the notes, under its name", () => {
    const tab = `e|---|
B|-1-|
G|-0-|
D|-2-|
A|-3-|
E|---|`;
    const notes = `Let it ring\n\nIntro\n${tab}`;
    const page = html([{ ...PAPER_BOATS, notes }]);
    expect(page).toContain("<pre>Let it ring</pre>");
    expect(page).toContain(`<h3>Intro</h3><pre class="tab">${tab}</pre>`);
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
    expect(html([PAPER_BOATS], { tag: "barre_chords" })).toContain(
      "No songs tagged barre chords in this tab.",
    );
    expect(html([PAPER_BOATS], { tuningId: 1, tag: "riffs" })).toContain(
      "No songs in Standard tagged riffs in this tab.",
    );
    expect(html([PAPER_BOATS], { search: "gravel " })).toContain(
      "No songs matching “gravel” in this tab.",
    );
  });
});
