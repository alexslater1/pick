import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

const MIGRATIONS = new URL("./migrations/", import.meta.url);

// The parts of Supabase the migrations and access rules rely on
const SUPABASE = `
  create role anon;
  create role authenticated;
  create schema auth;
  grant usage on schema auth to anon, authenticated;
  create function auth.jwt() returns jsonb language sql stable as
    $$ select current_setting('request.jwt.claims', true)::jsonb $$;
`;

const visitor = { role: "anon", claims: {} };
const owner = {
  role: "authenticated",
  claims: { app_metadata: { owner: true } },
};
const otherAccount = {
  role: "authenticated",
  claims: { app_metadata: {}, user_metadata: { owner: true } },
};

const db = new PGlite();

beforeAll(async () => {
  await db.exec(SUPABASE);
  // dbmate makes the schema and this table before it runs the first migration
  await db.exec(`
    create schema pick;
    create table pick.schema_migrations (version varchar primary key);
  `);
  for (const file of readdirSync(MIGRATIONS).sort()) {
    const migration = readFileSync(new URL(file, MIGRATIONS), "utf8");
    await db.exec(migration.split("-- migrate:down")[0]);
  }
  await db.exec(`
    insert into pick.songs (title, tuning_id)
      select 'Paper Boats', id from pick.tunings where name = 'Drop D';
    create schema other_app;
    create table other_app.diary (entry text);
  `);
});

/** Runs a query as the API would for this person, then undoes it. */
function runAs(person: typeof visitor | typeof owner, query: string) {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claims', $1, true)", [
      JSON.stringify(person.claims),
    ]);
    await tx.exec(`set local role ${person.role}`);
    const result = await tx.query(query);
    await tx.rollback();
    return result;
  });
}

const ADD = [
  "insert into pick.songs (title) values ('Lanterns')",
  "insert into pick.tunings (name, notes) values ('Open A', 'E A E A C# E')",
];
const CHANGE = [
  "update pick.songs set title = 'Lanterns'",
  "update pick.songs set tags = '{riffs}'",
  "update pick.songs set notes = 'Capo off for the outro'",
  "update pick.tunings set notes = 'E A E A C# E' where name = 'Open G'",
  "delete from pick.songs",
  "delete from pick.tunings where name = 'Open G'",
];

describe("a visitor", () => {
  it("can read songs and tunings", async () => {
    const songs = await runAs(visitor, "select title from pick.songs");
    expect(songs.rows).toEqual([{ title: "Paper Boats" }]);
    const tunings = await runAs(visitor, "select name from pick.tunings");
    expect(tunings.rows).toHaveLength(11);
  });

  it.each([...ADD, ...CHANGE])("can't run: %s", async (query) => {
    await expect(runAs(visitor, query)).rejects.toThrow("permission denied");
  });

  it.each(["pick.schema_migrations", "other_app.diary"])(
    "can't read %s",
    async (table) => {
      await expect(runAs(visitor, `select * from ${table}`)).rejects.toThrow(
        "permission denied",
      );
    },
  );
});

describe("an account without the owner mark", () => {
  it.each(ADD)("can't run: %s", async (query) => {
    await expect(runAs(otherAccount, query)).rejects.toThrow(
      "row-level security",
    );
  });

  // Postgres hides the rows instead of refusing the query
  it.each(CHANGE)("changes nothing with: %s", async (query) => {
    expect((await runAs(otherAccount, query)).affectedRows).toBe(0);
  });
});

describe("the owner", () => {
  it.each([...ADD, ...CHANGE])("can run: %s", async (query) => {
    expect((await runAs(owner, query)).affectedRows).toBe(1);
  });

  it("can give a song several tags, or none", async () => {
    const add = "insert into pick.songs (title, tags) values";
    const all = "'{strumming,barre_chords,fingerpicking,riffs}'";
    for (const tags of [all, "'{}'", "default"]) {
      const query = `${add} ('Lanterns', ${tags})`;
      expect((await runAs(owner, query)).affectedRows).toBe(1);
    }
  });

  it("can't delete a tuning that a song uses", async () => {
    await expect(
      runAs(owner, "delete from pick.tunings where name = 'Drop D'"),
    ).rejects.toThrow("foreign key");
  });

  it("can't add the same tuning in different capitals", async () => {
    await expect(
      runAs(
        owner,
        "insert into pick.tunings (name, notes) values ('drop d', 'D A D G B E')",
      ),
    ).rejects.toThrow("tunings_name_key");
  });

  it.each([
    ["title", "' '"],
    ["capo", "0"],
    ["capo", "13"],
    ["link", "'javascript:alert(1)'"],
    ["stage", "'finished'"],
    ["tags", "'{riffs,shredding}'"],
    ["tags", "'{null}'"],
    ["cover_url", "'https://example.com/cover.jpg'"],
    ["cover_url", "'https://coverartarchive.org.example.com/cover.jpg'"],
  ])("can't set a song's %s to %s", async (column, value) => {
    await expect(
      runAs(owner, `update pick.songs set ${column} = ${value}`),
    ).rejects.toThrow(`songs_${column}_check`);
  });
});
