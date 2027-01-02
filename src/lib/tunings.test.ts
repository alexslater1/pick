import { describe, expect, it } from "vitest";
import { hasTuning, readNotes } from "./tunings.ts";

describe("hasTuning", () => {
  it("ignores capitals", () => {
    const tunings = [{ id: 1, name: "Drop D", notes: "D A D G B E" }];
    expect(hasTuning(tunings, "drop d")).toBe(true);
    expect(hasTuning(tunings, "Drop C")).toBe(false);
  });
});

describe("readNotes", () => {
  it.each([
    ["E A E A C# E", "E A E A C# E"],
    [" d a d  g b e ", "D A D G B E"],
    ["D, A, D, F♯, A, D", "D A D F# A D"],
    ["EB AB DB GB BB EB", "Eb Ab Db Gb Bb Eb"],
    ["e♭ a♭ d♭ g♭ b♭ e♭", "Eb Ab Db Gb Bb Eb"],
  ])("reads %j as %j", (text, notes) => {
    expect(readNotes(text)).toBe(notes);
  });

  it.each(["", "DADGBE", "D A D G B", "D A D G B E E", "D A D G B H"])(
    "refuses %j",
    (text) => {
      expect(readNotes(text)).toBeNull();
    },
  );
});
