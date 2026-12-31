import { describe, expect, it, vi } from "vitest";
import { keepLatest } from "./latest.ts";

interface Answer {
  resolve(loaded: string): void;
  reject(error: Error): void;
}

/** Loads twice, with each answer arriving when the test says so. */
function loadTwice() {
  const answers: Answer[] = [];
  const shown = vi.fn();
  const failed = vi.fn();
  const load = keepLatest(
    () =>
      new Promise<string>((resolve, reject) => {
        answers.push({ resolve, reject });
      }),
    shown,
    failed,
  );
  load();
  load();
  const [first, second] = answers;
  return { first, second, shown, failed };
}

const settled = () => new Promise((resolve) => setTimeout(resolve));

describe("keepLatest", () => {
  it("drops an answer that arrives while a later one is on its way", async () => {
    const { first, second, shown } = loadTwice();
    first.resolve("old");
    await settled();
    expect(shown).not.toHaveBeenCalled();
    second.resolve("new");
    await settled();
    expect(shown.mock.calls).toEqual([["new"]]);
  });

  it("drops an answer that arrives after a later one", async () => {
    const { first, second, shown } = loadTwice();
    second.resolve("new");
    await settled();
    first.resolve("old");
    await settled();
    expect(shown.mock.calls).toEqual([["new"]]);
  });

  it("drops a failure that arrives after a later answer", async () => {
    const { first, second, shown, failed } = loadTwice();
    second.resolve("new");
    await settled();
    first.reject(new Error("offline"));
    await settled();
    expect(shown.mock.calls).toEqual([["new"]]);
    expect(failed).not.toHaveBeenCalled();
  });
});
