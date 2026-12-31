import { describe, expect, it } from "vitest";
import type { Recording } from "./recording.ts";
import { isSwapped, orderQuery } from "./songOrder.ts";

function recording(title: string, ...artists: string[]): Recording {
  return {
    title,
    "artist-credit": artists.map((name, i) => ({
      name,
      joinphrase: i < artists.length - 1 ? " & " : "",
    })),
  };
}

const PAPER_BOATS = recording("Paper Boats", "The Tin Harbour");

describe("orderQuery", () => {
  it("looks for the names both ways round", () => {
    expect(orderQuery({ title: "Paper Boats", artist: "Tin Harbour" })).toBe(
      '(recording:"Paper Boats" AND artist:"Tin Harbour") OR ' +
        '(recording:"Tin Harbour" AND artist:"Paper Boats")',
    );
  });

  it("escapes quotes and backslashes", () => {
    expect(orderQuery({ title: 'The 7" \\', artist: "Quill" })).toContain(
      'recording:"The 7\\" \\\\"',
    );
  });

  it.each([
    ["Paper Boats", ""],
    ["", ""],
    ["Paper Boats", "?"],
  ])("has nothing to look for in %j and %j", (title, artist) => {
    expect(orderQuery({ title, artist })).toBeNull();
  });
});

describe("isSwapped", () => {
  it("finds an artist suggested as the title", () => {
    const names = { title: "The Tin Harbour", artist: "Paper Boats" };
    expect(isSwapped(names, [PAPER_BOATS])).toBe(true);
  });

  it("leaves names that are the right way round", () => {
    const names = { title: "Paper Boats", artist: "The Tin Harbour" };
    expect(isSwapped(names, [PAPER_BOATS])).toBe(false);
  });

  it("goes with the order that more recordings fit", () => {
    const names = { title: "The Tin Harbour", artist: "Paper Boats" };
    const namesake = recording("Tin Harbour", "Paper Boats");
    expect(isSwapped(names, [namesake, PAPER_BOATS])).toBe(false);
    expect(isSwapped(names, [namesake, PAPER_BOATS, PAPER_BOATS])).toBe(true);
  });

  it.each([
    ["Tin Harbour", "paper boats"],
    ["The Tin Harbour", "Paper Boats (Acoustic)"],
    ["Tín Hárbour", "Paper-Boats"],
  ])("matches %j and %j despite small differences", (title, artist) => {
    expect(isSwapped({ title, artist }, [PAPER_BOATS])).toBe(true);
  });

  it("matches one of several artists, or all of them", () => {
    const duet = recording("Don’t Drift", "Mara Quill", "Tin Harbour");
    for (const title of ["Mara Quill", "Mara Quill and the Tin Harbour"]) {
      expect(isSwapped({ title, artist: "Dont Drift" }, [duet])).toBe(true);
    }
  });

  it.each([
    ["Six String Shed", "Paper Boats"],
    ["The Tin Harbour", "Boats"],
    ["Tin", "Paper Boats"],
  ])(
    "ignores a match that only explains part of %j and %j",
    (title, artist) => {
      expect(isSwapped({ title, artist }, [PAPER_BOATS])).toBe(false);
    },
  );
});
