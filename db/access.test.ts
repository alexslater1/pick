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
  create table auth.users (
    id uuid primary key,
    raw_app_meta_data jsonb,
    raw_user_meta_data jsonb
  );
  create function auth.jwt() returns jsonb language sql stable as
    $$ select current_setting('request.jwt.claims', true)::jsonb $$;
  create function auth.uid() returns uuid language sql stable as
    $$ select (auth.jwt() ->> 'sub')::uuid $$;
`;

const ALEX = "00000000-0000-0000-0000-00000000000a";
const SAM = "00000000-0000-0000-0000-00000000000b";

const visitor = { role: "anon", claims: {} };
const alex = { role: "authenticated", claims: { sub: ALEX } };
const sam = { role: "authenticated", claims: { sub: SAM } };

const db = new PGlite();

beforeAll(async () => {
  await db.exec(SUPABASE);
  // dbmate makes the schema and this table before it runs the first migration
  await db.exec(`
    create schema pick;
    create table pick.schema_migrations (version varchar primary key);
  `);
  for (const file of readdirSync(MIGRATIONS).sort()) {
    // Alex was there, with a song and a tuning, before anyone could sign up
    if (file.endsWith("_add_accounts.sql")) {
      await db.exec(`
        insert into auth.users values ('${ALEX}', '{"owner": true}', '{}');
        insert into pick.tunings (name, notes) values ('Open A', 'E A E A C# E');
        insert into pick.songs (title, tuning_id)
          select 'Paper Boats', id from pick.tunings where name = 'Drop D';
      `);
    }
    const migration = readFileSync(new URL(file, MIGRATIONS), "utf8");
    await db.exec(migration.split("-- migrate:down")[0]);
  }
  await db.exec(`
    ${signUp(SAM, { username: "sam", name: "Sam" })};
    create schema other_app;
    create table other_app.diary (entry text);
  `);
});

function signUp(id: string, details: Record<string, string>): string {
  return `insert into auth.users values ('${id}', '{}', '${JSON.stringify(details)}')`;
}

/** Runs a query as the API would for this person, then undoes it. */
function runAs(person: typeof visitor | typeof alex, query: string) {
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
  "insert into pick.tunings (name, notes) values ('Open B', 'B F# B F# B D#')",
];
const CHANGE = [
  "update pick.songs set title = 'Lanterns'",
  "update pick.songs set tags = '{riffs}'",
  "update pick.songs set notes = 'Capo off for the outro'",
  "update pick.tunings set notes = 'E A E A C# E' where name = 'Open A'",
  "delete from pick.songs",
  "delete from pick.tunings where name = 'Open A'",
];

describe("an account", () => {
  it("is given a page under its username", async () => {
    const people = await runAs(
      visitor,
      "select username, name from accounts.profiles order by username",
    );
    expect(people.rows).toEqual([
      { username: "alex", name: "Alex Slater" },
      { username: "sam", name: "Sam" },
    ]);
  });

  it.each([
    ["a taken username", { username: "alex", name: "Mara" }],
    ["a badly formed username", { username: "Mara Quill", name: "Mara" }],
    ["no username", { name: "Mara" }],
    ["a blank name", { username: "mara", name: " " }],
  ])("isn't made with %s", async (_, details) => {
    const id = "00000000-0000-0000-0000-00000000000c";
    await expect(
      db.query(signUp(id, details as Record<string, string>)),
    ).rejects.toThrow("profiles");
  });

  it.each([
    "update accounts.profiles set username = 'sam2'",
    "delete from accounts.profiles",
  ])("can't run: %s", async (query) => {
    await expect(runAs(sam, query)).rejects.toThrow("permission denied");
  });
});

describe("a visitor", () => {
  it("can read songs and tunings", async () => {
    const songs = await runAs(visitor, "select title from pick.songs");
    expect(songs.rows).toEqual([{ title: "Paper Boats" }]);
    const tunings = await runAs(visitor, "select name from pick.tunings");
    expect(tunings.rows).toHaveLength(12);
  });

  it.each([...ADD, ...CHANGE])("can't run: %s", async (query) => {
    await expect(runAs(visitor, query)).rejects.toThrow("permission denied");
  });

  it.each(["pick.schema_migrations", "other_app.diary", "auth.users"])(
    "can't read %s",
    async (table) => {
      await expect(runAs(visitor, `select * from ${table}`)).rejects.toThrow(
        "permission denied",
      );
    },
  );
});

describe("someone else's account", () => {
  // Postgres hides the rows instead of refusing the query
  it.each(CHANGE)("changes nothing with: %s", async (query) => {
    expect((await runAs(sam, query)).affectedRows).toBe(0);
  });

  it.each([
    `insert into pick.songs (title, user_id) values ('Lanterns', '${ALEX}')`,
    "insert into pick.tunings (name, notes, user_id) values ('Open B', 'B', null)",
  ])("can't run: %s", async (query) => {
    await expect(runAs(sam, query)).rejects.toThrow("row-level security");
  });

  it("can have a tuning with the same name", async () => {
    const query =
      "insert into pick.tunings (name, notes) values ('Open A', 'E A C# E A E')";
    expect((await runAs(sam, query)).affectedRows).toBe(1);
  });
});

describe("the person whose songs they are", () => {
  it.each(ADD)("can run: %s", async (query) => {
    for (const person of [alex, sam]) {
      expect((await runAs(person, query)).affectedRows).toBe(1);
    }
  });

  it.each(CHANGE)("can run: %s", async (query) => {
    expect((await runAs(alex, query)).affectedRows).toBe(1);
  });

  it("owns what they add", async () => {
    const { rows } = await runAs(sam, `${ADD[0]} returning user_id`);
    expect(rows).toEqual([{ user_id: SAM }]);
  });

  it("can't change the tunings everyone has", async () => {
    const query = "delete from pick.tunings where name = 'Open G'";
    expect((await runAs(alex, query)).affectedRows).toBe(0);
  });

  it("can give a song several tags, or none", async () => {
    const add = "insert into pick.songs (title, tags) values";
    const all = "'{strumming,barre_chords,fingerpicking,riffs}'";
    for (const tags of [all, "'{}'", "default"]) {
      const query = `${add} ('Lanterns', ${tags})`;
      expect((await runAs(alex, query)).affectedRows).toBe(1);
    }
  });

  it("can't delete a tuning that a song uses", async () => {
    await expect(
      db.query("delete from pick.tunings where name = 'Drop D'"),
    ).rejects.toThrow("foreign key");
  });

  it("can't add the same tuning in different capitals", async () => {
    await expect(
      runAs(
        alex,
        "insert into pick.tunings (name, notes) values ('open a', 'E A E A C# E')",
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
      runAs(alex, `update pick.songs set ${column} = ${value}`),
    ).rejects.toThrow(`songs_${column}_check`);
  });
});
