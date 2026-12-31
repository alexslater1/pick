import { describe, expect, it } from "vitest";
import { albumQuery, findCoverUrl } from "./cover.ts";
import type { Recording, Release } from "./recording.ts";

const TIN_HARBOUR = [{ name: "The Tin Harbour" }];

function album(id: string, date?: string, details: Partial<Release> = {}) {
  return {
    date,
    status: "Official",
    "artist-credit": TIN_HARBOUR,
    "release-group": { id, "primary-type": "Album" },
    ...details,
  };
}

function paperBoats(...releases: Release[]): Recording {
  return { title: "Paper Boats", "artist-credit": TIN_HARBOUR, releases };
}

function find(...recordings: Recording[]) {
  return findCoverUrl("Paper Boats", "Tin Harbour", recordings);
}

function cover(id: string) {
  return `https://coverartarchive.org/release-group/${id}/front-250`;
}

describe("albumQuery", () => {
  it("looks for the song on albums, leaving out live recordings", () => {
    expect(albumQuery('Paper "Boats"', "The Tin Harbour")).toBe(
      'recording:"Paper \\"Boats\\"" AND artist:"The Tin Harbour" ' +
        "AND primarytype:album AND status:official AND NOT secondarytype:live",
    );
  });
});

describe("findCoverUrl", () => {
  it("chooses the earliest album across all the recordings", () => {
    const later = paperBoats(album("later", "2004"));
    const earlier = paperBoats(
      album("reissue", "1998-05"),
      album("first", "1998-02-11"),
    );
    expect(find(later, earlier)).toBe(cover("first"));
  });

  it.each([undefined, ""])("puts an album dated %j last", (date) => {
    const undated = album("undated", date);
    expect(find(paperBoats(undated, album("dated", "2004")))).toBe(
      cover("dated"),
    );
    expect(find(paperBoats(undated))).toBe(cover("undated"));
  });

  it("accepts an album that doesn't name its artist", () => {
    const unnamed = album("unnamed", "1998", { "artist-credit": undefined });
    expect(find(paperBoats(unnamed))).toBe(cover("unnamed"));
  });

  it.each<[string, Partial<Release>]>([
    ["by various artists", { "artist-credit": [{ name: "Various Artists" }] }],
    ["that's unofficial", { status: "Bootleg" }],
    [
      "that's a single",
      { "release-group": { id: "x", "primary-type": "Single" } },
    ],
    [
      "that's a compilation",
      {
        "release-group": {
          id: "x",
          "primary-type": "Album",
          "secondary-types": ["Compilation"],
        },
      },
    ],
  ])("ignores a release %s", (_, details) => {
    expect(find(paperBoats(album("x", "1990", details)))).toBeNull();
  });

  it("ignores other songs and other artists' versions", () => {
    const releases = [album("x", "1990", { "artist-credit": undefined })];
    expect(
      find(
        { ...paperBoats(), title: "Paper Boats and Kites", releases },
        { ...paperBoats(), "artist-credit": [{ name: "Quill" }], releases },
      ),
    ).toBeNull();
  });

  it("finds nothing when a recording isn't on any release", () => {
    const { title, "artist-credit": credit } = paperBoats();
    expect(find({ title, "artist-credit": credit })).toBeNull();
    expect(find()).toBeNull();
  });
});
