import { describe, expect, it } from "vitest";
import { findByLink, youtubeId } from "./link.ts";
import type { Song } from "./songs.ts";

const ID = "abc123DEF45";

function song(id: number, link: string | null): Song {
  return {
    id,
    title: `Song ${id}`,
    artist: null,
    tuningId: null,
    capo: null,
    link,
    stage: "not_started",
    wantToLearn: false,
    tags: [],
    notes: null,
    coverUrl: null,
  };
}

describe("youtubeId", () => {
  it.each([
    `https://youtu.be/${ID}?si=xYz_789`,
    `https://www.youtube.com/watch?v=${ID}`,
    `https://m.youtube.com/watch?app=desktop&v=${ID}&t=42s`,
    `https://music.youtube.com/watch?v=${ID}`,
    `https://youtube.com/shorts/${ID}?feature=share`,
    `https://www.youtube.com/live/${ID}`,
  ])("reads %s", (link) => {
    expect(youtubeId(link)).toBe(ID);
  });

  it.each([
    "",
    "not a link",
    "https://youtu.be/",
    "https://www.youtube.com/@maraquill",
    "https://www.youtube.com/playlist?list=PL123",
    `https://example.com/watch?v=${ID}`,
    `https://notyoutube.com/watch?v=${ID}`,
  ])("finds no video in %j", (link) => {
    expect(youtubeId(link)).toBeNull();
  });
});

describe("findByLink", () => {
  const songs = [
    song(1, null),
    song(2, "https://www.tiktok.com/@maraquill/video/123"),
    song(3, `https://www.youtube.com/watch?v=${ID}`),
  ];

  it("matches any link to the same YouTube video", () => {
    expect(findByLink(songs, `https://youtu.be/${ID}?si=1`)?.id).toBe(3);
  });

  it("tells apart IDs that differ only in capitals", () => {
    expect(
      findByLink(songs, `https://youtu.be/${ID.toLowerCase()}`),
    ).toBeUndefined();
  });

  it("matches other links exactly, ignoring spaces around them", () => {
    const link = "https://www.tiktok.com/@maraquill/video/123";
    expect(findByLink(songs, ` ${link} `)?.id).toBe(2);
    expect(findByLink(songs, `${link}4`)).toBeUndefined();
  });

  it("doesn't match an empty link to a song without one", () => {
    expect(findByLink(songs, "")).toBeUndefined();
  });
});
