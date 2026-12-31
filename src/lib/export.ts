/** A row as the database has it, so the export never misses a column. */
export interface Row {
  id: number;
  [column: string]: unknown;
}

/**
 * Every row of a table, given a way to read the ones that follow an ID, in
 * order. The database limits how many it returns at once, so only an empty
 * page counts as the end.
 */
export async function readEvery(
  readAfter: (id: number) => Promise<Row[]>,
): Promise<Row[]> {
  const rows: Row[] = [];
  let page = await readAfter(0);
  while (page.length > 0) {
    rows.push(...page);
    page = await readAfter(page[page.length - 1].id);
  }
  return rows;
}

/** A file name with the local date, such as "pick-2027-01-05.json". */
export function exportName(now: Date): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `pick-${now.getFullYear()}-${month}-${day}.json`;
}
