import { describe, expect, it } from "vitest";
import { describeSetup, songsToShow, type Song } from "./songs.ts";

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
    coverUrl: null,
    ...fields,
  };
}

const SONGS = [
  song(6),
  song(5, { stage: "learning", tuningId: DROP_D }),
  song(4, { stage: "can_play", tuningId: DROP_D, wantToLearn: true }),
  song(3, { stage: "learning", tuningId: STANDARD, wantToLearn: true }),
  song(2, { stage: "learning", tuningId: DROP_D, capo: 3, wantToLearn: true }),
  song(1, { stage: "can_play", tuningId: STANDARD }),
];

function ids(...choice: [Parameters<typeof songsToShow>[1], number | null]) {
  return songsToShow(SONGS, ...choice).map((s) => s.id);
}

describe("songsToShow", () => {
  it("shows marked songs in want to learn, whatever their stage", () => {
    expect(ids("want_to_learn", null)).toEqual([4, 3, 2]);
  });

  it("puts marked songs first in a stage, then keeps the order", () => {
    expect(ids("learning", null)).toEqual([3, 2, 5]);
    expect(ids("can_play", null)).toEqual([4, 1]);
    expect(ids("not_started", null)).toEqual([6]);
  });

  it("shows every song in all", () => {
    expect(ids("all", null)).toEqual([4, 3, 2, 6, 5, 1]);
  });

  it("keeps to a chosen tuning, with or without a capo", () => {
    expect(ids("all", DROP_D)).toEqual([4, 2, 5]);
    expect(ids("learning", DROP_D)).toEqual([2, 5]);
    expect(ids("not_started", DROP_D)).toEqual([]);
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
