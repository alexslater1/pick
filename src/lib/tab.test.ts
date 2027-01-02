import { describe, expect, it } from "vitest";
import {
  addBeat,
  BAR_LINE,
  joinNotes,
  nextBeat,
  removeBeat,
  setCell,
  splitNotes,
  stringNames,
  toggleBarLine,
  withDigit,
  withFret,
  withMove,
  writeSteps,
  type Step,
} from "./tab.ts";

const STANDARD = stringNames();

const RIFF: Step[] = [
  ["", "", "", "", "", "0"],
  ["", "", "", "", "", "12"],
  BAR_LINE,
  ["", "3", "", "5", "", ""],
  ["", "", "", "h7", "x", ""],
];
const RIFF_TEXT = `e|------|------|
B|------|-3----|
G|------|------|
D|------|-5-h7-|
A|------|----x-|
E|-0--12|------|`;

describe("stringNames", () => {
  it("goes from the highest string down", () => {
    expect(stringNames()).toEqual(["e", "B", "G", "D", "A", "E"]);
    const openG = { id: 1, name: "Open G", notes: "D G D G B D" };
    expect(stringNames(openG)).toEqual(["d", "B", "G", "D", "G", "D"]);
    const openC = { id: 2, name: "Open C", notes: "C G C G C E" };
    expect(stringNames(openC)).toEqual(["e", "C", "G", "C", "G", "C"]);
  });
});

describe("writeSteps", () => {
  it("lines up every string", () => {
    expect(writeSteps(RIFF, STANDARD)).toBe(RIFF_TEXT);
  });

  it("lines up names of different lengths", () => {
    const names = ["D#", "A#", "F#", "C#", "G#", "C"];
    const lines = writeSteps(RIFF, names).split("\n");
    expect(lines[5]).toBe("C |-0--12|------|");
    expect(new Set(lines.map((line) => line.length)).size).toBe(1);
  });

  it("keeps a rest at the end", () => {
    const rest = ["", "", "", "", "", ""];
    const [highest] = writeSteps([...RIFF, rest], STANDARD).split("\n");
    expect(highest).toBe("e|------|---------|");
  });
});

describe("splitNotes", () => {
  const tabs = [
    { name: "Intro", steps: RIFF },
    { name: "", steps: RIFF },
  ];

  it("reads back what was written", () => {
    for (const text of ["", "Thumb on the low E\n\n\nLet it ring"]) {
      const notes = joinNotes({ text, tabs }, STANDARD);
      expect(splitNotes(notes, STANDARD)).toEqual({ text, tabs });
    }
  });

  it.each([
    ["no tab", "Thumb on the low E\n\n  Then let ring"],
    ["tab for some of the strings", "B|---3---|\nG|---0---|"],
    ["tab spaced another way", RIFF_TEXT.replaceAll("|---", "|----")],
    ["tab with other symbols", RIFF_TEXT.replace("h7-", "7~-")],
    ["tab for another tuning", RIFF_TEXT.replace("E|", "D|")],
    ["tab with words beside it", `${RIFF_TEXT} x2`],
    ["tab with nothing in it", "e||\nB||\nG||\nD||\nA||\nE||"],
    ["tab with words after it", `${RIFF_TEXT}\n\nThen let ring`],
    ["an indented name", `  Intro\n${RIFF_TEXT}`],
  ])("leaves %s as text", (_, notes) => {
    expect(splitNotes(notes, STANDARD)).toEqual({ text: notes, tabs: [] });
  });

  it("drops a tab that was never filled in", () => {
    const notes = { text: "Let it ring", tabs: [{ name: "Intro", steps: [] }] };
    expect(joinNotes(notes, STANDARD)).toBe("Let it ring");
  });
});

describe("changing a cell", () => {
  it("adds the beats needed to reach it", () => {
    const steps = setCell([], 2, 5, "3");
    expect(steps).toHaveLength(3);
    expect(steps[2]).toEqual(["", "", "", "", "", "3"]);
  });

  it("joins digits up to fret 24", () => {
    expect(withDigit("", "1")).toBe("1");
    expect(withDigit("1", "2")).toBe("12");
    expect(withDigit("h1", "2")).toBe("h12");
    expect(withDigit("2", "5")).toBe("5");
    expect(withDigit("0", "5")).toBe("5");
    expect(withDigit("12", "3")).toBe("3");
    expect(withDigit("x", "3")).toBe("3");
  });

  it("takes how a fret is reached before or after the fret", () => {
    expect(withFret(withMove("", "h"), "7")).toBe("h7");
    expect(withMove("7", "h")).toBe("h7");
    expect(withMove("h7", "p")).toBe("p7");
    expect(withMove("h7", "h")).toBe("7");
  });

  it("doesn't reach a muted string in any special way", () => {
    expect(withFret("h7", "x")).toBe("x");
    expect(withMove("x", "h")).toBe("x");
  });
});

describe("moving and changing beats", () => {
  it("skips bar lines, and stops at the start", () => {
    expect(nextBeat(RIFF, 1, 1)).toBe(3);
    expect(nextBeat(RIFF, 3, -1)).toBe(1);
    expect(nextBeat(RIFF, 0, -1)).toBe(0);
  });

  it("adds and takes away a bar line, keeping the same beat", () => {
    const without = toggleBarLine({ steps: RIFF, at: 3 });
    expect(without.at).toBe(2);
    expect(without.steps).toEqual(RIFF.filter((step) => step !== BAR_LINE));
    expect(toggleBarLine(without)).toEqual({ steps: RIFF, at: 3 });
  });

  it("adds a bar line after the last beat", () => {
    const { steps, at } = toggleBarLine({ steps: RIFF, at: 5 });
    expect(steps).toEqual([...RIFF, BAR_LINE]);
    expect(at).toBe(6);
  });

  it("adds an empty beat and takes it away again", () => {
    const added = addBeat({ steps: RIFF, at: 3 });
    expect(added.steps[3]).toEqual(["", "", "", "", "", ""]);
    expect(removeBeat(added)).toEqual({ steps: RIFF, at: 3 });
  });

  it("never leaves a bar line chosen", () => {
    expect(removeBeat({ steps: RIFF, at: 1 }).at).toBe(2);
    expect(removeBeat({ steps: [["3"], BAR_LINE, ["5"]], at: 0 }).at).toBe(1);
  });
});
