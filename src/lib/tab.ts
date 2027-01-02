import type { Tuning } from "./songs.ts";

/**
 * What each string plays at one moment, highest string first. It's a fret or
 * "x", after how it's reached if that matters, such as "h7". Empty if the
 * string isn't played.
 */
export type Beat = string[];
export const BAR_LINE = "|";
export type Step = Beat | typeof BAR_LINE;

export interface Tab {
  /** Which part of the song it is, such as "Intro". Can be empty. */
  name: string;
  steps: Step[];
}

/** A song's notes, which are saved as one piece of text. */
export interface Notes {
  text: string;
  tabs: Tab[];
}

/** Ways to reach a fret, as they're written in tab. */
export const MOVES = [
  { symbol: "h", label: "Hammer-on" },
  { symbol: "p", label: "Pull-off" },
  { symbol: "/", label: "Slide up" },
  { symbol: "\\", label: "Slide down" },
  { symbol: "b", label: "Bend" },
] as const;

export const HIGHEST_FRET = 24;
export const MUTED = "x";

const PLAYED = /^([hpb/\\]?)(\d{1,2}|x)$/;
const BEAT_WIDTH = 3;

/**
 * The names beside the lines of a tab, with the highest in lower case, as tab
 * usually has it. Standard unless a tuning is given.
 */
export function stringNames(tuning?: Tuning): string[] {
  const notes = tuning?.notes ?? "E A D G B E";
  const [highest, ...others] = notes.split(" ").reverse();
  return [highest.toLowerCase(), ...others];
}

/** Tab as text, one line for each string. */
export function writeSteps(steps: Step[], strings: string[]): string {
  const nameWidth = Math.max(...strings.map((name) => name.length));
  return strings
    .map((name, string) => {
      const line = steps.map((step) =>
        step === BAR_LINE ? step : writeCell(step[string]),
      );
      return `${name.padEnd(nameWidth)}|${line.join("")}|`;
    })
    .join("\n");
}

function isPlayed(step: Step): boolean {
  return step !== BAR_LINE && step.some((cell) => PLAYED.test(cell));
}

function writeCell(cell: string): string {
  const [, move = "", fret = ""] = cell.match(PLAYED) ?? [];
  return (move || "-") + fret.padEnd(BEAT_WIDTH - 1, "-");
}

/**
 * Takes the tabs off the end of a song's notes. Only tab that would be written
 * again exactly as it is counts, so any other tab stays in the text, unchanged.
 */
export function splitNotes(notes: string, strings: string[]): Notes {
  const blocks = notes.split("\n\n");
  const tabs: Tab[] = [];
  while (blocks.length > 0) {
    const tab = readTab(blocks[blocks.length - 1], strings);
    if (!tab) break;
    tabs.unshift(tab);
    blocks.pop();
  }
  return { text: blocks.join("\n\n"), tabs };
}

/** The opposite of `splitNotes`. Tabs with nothing in them are left out. */
export function joinNotes({ text, tabs }: Notes, strings: string[]): string {
  const written = tabs
    .filter(({ steps }) => steps.some(isPlayed))
    .map(({ name, steps }) =>
      [name.trim(), writeSteps(steps, strings)].filter(Boolean).join("\n"),
    );
  return [text.trimEnd(), ...written].filter(Boolean).join("\n\n");
}

function readTab(block: string, strings: string[]): Tab | null {
  const lines = block.split("\n");
  const name = lines.length > strings.length ? lines.shift()! : "";
  if (lines.length !== strings.length) return null;

  const start = lines[0].indexOf("|") + 1;
  const rows = lines.map((line) => line.slice(start, -1));
  const steps: Step[] = [];
  for (let at = 0; at < rows[0].length;) {
    if (rows[0][at] === BAR_LINE) {
      steps.push(BAR_LINE);
      at += 1;
    } else {
      const cells = rows.map((row) => row.slice(at, at + BEAT_WIDTH));
      steps.push(cells.map((cell) => cell.replaceAll("-", "")));
      at += BEAT_WIDTH;
    }
  }
  const tab = { name, steps };
  return joinNotes({ text: "", tabs: [tab] }, strings) === block ? tab : null;
}

/** Changes one string's part of a beat, adding empty beats to reach it. */
export function setCell(
  steps: Step[],
  at: number,
  string: number,
  cell: string,
): Step[] {
  return withBeatsTo(steps, at + 1).map((step, i) =>
    i === at && step !== BAR_LINE ? step.with(string, cell) : step,
  );
}

/** Puts a fret or "x" in a cell, keeping how it's reached. */
export function withFret(cell: string, fret: string): string {
  return fret === MUTED ? fret : moveOf(cell) + fret;
}

/** Adds a typed digit, so 1 then 2 makes 12. Starts again past the last fret. */
export function withDigit(cell: string, digit: string): string {
  const fret = cell.slice(moveOf(cell).length);
  const longer = fret + digit;
  const fits = /^[1-9]\d$/.test(longer) && Number(longer) <= HIGHEST_FRET;
  return withFret(cell, fits ? longer : digit);
}

/** Sets how a fret is reached, or clears it if it's that already. */
export function withMove(cell: string, move: string): string {
  const fret = cell.slice(moveOf(cell).length);
  if (fret === MUTED) return cell;
  return moveOf(cell) === move ? fret : move + fret;
}

function moveOf(cell: string): string {
  return cell.match(/^[hpb/\\]/)?.[0] ?? "";
}

/** The nearest beat in a direction, past any bar lines, or the same one. */
export function nextBeat(steps: Step[], at: number, direction: 1 | -1): number {
  let next = at + direction;
  while (steps[next] === BAR_LINE) next += direction;
  return next < 0 ? at : next;
}

/** A tab, and the beat that's chosen in it. */
export interface Place {
  steps: Step[];
  at: number;
}

/** Adds a bar line before the chosen beat, or takes away the one there. */
export function toggleBarLine({ steps, at }: Place): Place {
  if (at === 0) return { steps, at };
  if (steps[at - 1] === BAR_LINE) {
    return { steps: steps.toSpliced(at - 1, 1), at: at - 1 };
  }
  return {
    steps: withBeatsTo(steps, at).toSpliced(at, 0, BAR_LINE),
    at: at + 1,
  };
}

/** Adds an empty beat before the chosen one, and chooses it. */
export function addBeat({ steps, at }: Place): Place {
  return { steps: withBeatsTo(steps, at).toSpliced(at, 0, emptyBeat()), at };
}

/** Takes away the chosen beat, and chooses the one after it. */
export function removeBeat({ steps, at }: Place): Place {
  const rest = steps.toSpliced(at, 1);
  return { steps: rest, at: nextBeat(rest, at - 1, 1) };
}

function withBeatsTo(steps: Step[], length: number): Step[] {
  const missing = Math.max(0, length - steps.length);
  return [...steps, ...Array.from({ length: missing }, emptyBeat)];
}

export function emptyBeat(): Beat {
  return Array<string>(6).fill("");
}
