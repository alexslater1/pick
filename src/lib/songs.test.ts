import { describe, expect, it } from "vitest";
import {
  describeSetup,
  songsToShow,
  withChanges,
  type Filters,
  type Song,
} from "./songs.ts";

const STANDARD = 1;
const DROP_D = 2;

function song(id: number, fields: Partial<Song> = {}): Song {
  return {
    id,
    title: `Song ${id}`,
    artist: null,
    tuningId: null,
    capo: null,
    link: null,
    stage: "not_started",
    wantToLearn: false,
    tags: [],
    notes: null,
    coverUrl: null,
    ...fields,
  };
}

const SONGS = [
  song(6),
  song(5, { stage: "learning", tuningId: DROP_D, tags: ["riffs"] }),
  song(4, { stage: "can_play", tuningId: DROP_D, wantToLearn: true }),
  song(3, { stage: "learning", tuningId: STANDARD, wantToLearn: true }),
  song(2, { stage: "learning", tuningId: DROP_D, capo: 3, wantToLearn: true }),
  song(1, {
    stage: "can_play",
    tuningId: STANDARD,
    tags: ["strumming", "riffs"],
  }),
];

function ids(
  tab: Filters["tab"],
  tuningId: Filters["tuningId"] = null,
  tag: Filters["tag"] = null,
) {
  return songsToShow(SONGS, { tab, tuningId, tag, search: "" }).map(
    (s) => s.id,
  );
}

describe("songsToShow", () => {
  it("shows marked songs in want to learn, whatever their stage", () => {
    expect(ids("want_to_learn")).toEqual([4, 3, 2]);
  });

  it("puts marked songs first in a stage, then keeps the order", () => {
    expect(ids("learning")).toEqual([3, 2, 5]);
    expect(ids("can_play")).toEqual([4, 1]);
    expect(ids("not_started")).toEqual([6]);
  });

  it("shows every song in all", () => {
    expect(ids("all")).toEqual([4, 3, 2, 6, 5, 1]);
  });

  it("keeps to a chosen tuning, with or without a capo", () => {
    expect(ids("all", DROP_D)).toEqual([4, 2, 5]);
    expect(ids("learning", DROP_D)).toEqual([2, 5]);
    expect(ids("not_started", DROP_D)).toEqual([]);
  });

  it("keeps to a chosen style, whatever else a song is tagged", () => {
    expect(ids("all", null, "riffs")).toEqual([5, 1]);
    expect(ids("all", null, "strumming")).toEqual([1]);
    expect(ids("all", null, "fingerpicking")).toEqual([]);
  });

  it("fits the tab, tuning and style together", () => {
    expect(ids("can_play", null, "riffs")).toEqual([1]);
    expect(ids("all", DROP_D, "riffs")).toEqual([5]);
    expect(ids("can_play", DROP_D, "riffs")).toEqual([]);
  });
});

describe("searching", () => {
  const NAMED = [
    song(5, { title: "Don't Wait Up", artist: "Björn Åkerby" }),
    song(4, { title: "Half-Moon", artist: "Mara Quill", wantToLearn: true }),
    song(3, { title: "Lanterns", artist: "B/SD", tuningId: DROP_D }),
    song(2, { title: "Lantern Street", stage: "learning" }),
    song(1, { title: "雨の歌" }),
  ];

  function found(search: string, filters: Partial<Filters> = {}) {
    return songsToShow(NAMED, {
      tab: "all",
      tuningId: null,
      tag: null,
      search,
      ...filters,
    }).map((s) => s.id);
  }

  it("finds part of a word in the title or artist", () => {
    expect(found("anter")).toEqual([3, 2]);
    expect(found("quil")).toEqual([4]);
    expect(found("歌")).toEqual([1]);
    expect(found("gravel")).toEqual([]);
  });

  it("ignores capitals and accents, however they're typed", () => {
    expect(found("BJORN akerby")).toEqual([5]);
    expect(found("björn")).toEqual([5]);
    expect(found("bjo\u0308rn")).toEqual([5]);
  });

  it("ignores punctuation on either side", () => {
    for (const search of ["dont", "don't", "don’t"]) {
      expect(found(search)).toEqual([5]);
    }
    for (const search of ["half moon", "half-moon", "halfmoon"]) {
      expect(found(search)).toEqual([4]);
    }
    for (const search of ["b/sd", "bsd", "b sd"]) {
      expect(found(search)).toEqual([3]);
    }
  });

  it("needs every word, in any order", () => {
    expect(found("quill half")).toEqual([4]);
    expect(found("quill lanterns")).toEqual([]);
  });

  it("shows everything when there's nothing to search for", () => {
    expect(found("")).toEqual([4, 5, 3, 2, 1]);
    expect(found("  ")).toEqual([4, 5, 3, 2, 1]);
  });

  it("keeps to the tab and tuning", () => {
    expect(found("lantern", { tab: "learning" })).toEqual([2]);
    expect(found("lantern", { tuningId: DROP_D })).toEqual([3]);
  });
});

describe("withChanges", () => {
  it("changes only the field and song it's given", () => {
    const changed = withChanges(SONGS, [
      { songId: 5, change: { wantToLearn: true } },
    ]);
    expect(changed[1]).toEqual({ ...SONGS[1], wantToLearn: true });
    expect(changed.filter((song, i) => song !== SONGS[i])).toHaveLength(1);
  });

  it("puts several changes to one song together, keeping the last", () => {
    const [changed] = withChanges(
      [song(1)],
      [
        { songId: 1, change: { stage: "learning" } },
        { songId: 1, change: { wantToLearn: true } },
        { songId: 1, change: { stage: "can_play" } },
      ],
    );
    expect(changed).toEqual(song(1, { stage: "can_play", wantToLearn: true }));
  });

  it("ignores a change to a song that's gone", () => {
    expect(
      withChanges(SONGS, [{ songId: 99, change: { stage: "learning" } }]),
    ).toEqual(SONGS);
  });
});

describe("describeSetup", () => {
  const standard = { id: STANDARD, name: "Standard", notes: "E A D G B E" };

  it("adds the capo to the tuning", () => {
    expect(describeSetup(standard, null)).toBe("Standard");
    expect(describeSetup(standard, 2)).toBe("Standard, capo 2");
  });

  it("says when there's no tuning", () => {
    expect(describeSetup(undefined, null)).toBe("Tuning not set");
    expect(describeSetup(undefined, 2)).toBe("Tuning not set, capo 2");
  });
});
