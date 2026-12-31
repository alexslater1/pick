import { describe, expect, it } from "vitest";
import { exportName, readEvery, type Row } from "./export.ts";

/** A table that returns at most `limit` rows at a time. */
function table(rows: Row[], limit: number) {
  return async (after: number) =>
    rows.filter(({ id }) => id > after).slice(0, limit);
}

describe("readEvery", () => {
  // Deleted songs leave gaps in the IDs
  const rows = [2, 3, 7, 8, 20, 21].map((id) => ({ id, title: `Song ${id}` }));

  it.each([1, 3, 4, 6, 1000])(
    "reads every row once when given %i at a time",
    async (limit) => {
      expect(await readEvery(table(rows, limit))).toEqual(rows);
    },
  );

  it("reads an empty table", async () => {
    expect(await readEvery(table([], 1000))).toEqual([]);
  });

  it("fails if a later page does, rather than leaving songs out", async () => {
    const readAfter = async (after: number) => {
      if (after > 0) throw new Error("Connection lost");
      return rows.slice(0, 3);
    };
    await expect(readEvery(readAfter)).rejects.toThrow("Connection lost");
  });
});

describe("exportName", () => {
  it("has the local date", () => {
    expect(exportName(new Date(2027, 0, 5, 0, 30))).toBe(
      "pick-2027-01-05.json",
    );
  });
});
