import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import App from "./App.tsx";
import { useHash } from "./components/useHash.ts";
import { usePerson, type Viewing } from "./data/usePerson.ts";
import type { Person } from "./lib/person.ts";
import { addHash, editHash } from "./lib/route.ts";
import type { Song, Tuning } from "./lib/songs.ts";

const PAPER_BOATS: Song = {
  id: 1,
  title: "Paper Boats",
  artist: "The Tin Harbour",
  tuningId: null,
  capo: null,
  link: "https://www.youtube.com/watch?v=abc123DEF45",
  stage: "learning",
  wantToLearn: true,
  tags: ["riffs"],
  notes: null,
  coverUrl: null,
};
const OPEN_A: Tuning = { id: 5, name: "Open A", notes: "E A E A C# E" };
const LANTERNS: Song = {
  ...PAPER_BOATS,
  id: 2,
  tuningId: 5,
  title: "Lanterns",
  link: null,
  wantToLearn: false,
};
const GRAVEL: Song = {
  ...LANTERNS,
  id: 3,
  title: "Gravel",
  coverUrl: "https://coverartarchive.org/release-group/made-up/front-250",
};

// Making the real client needs an address and key
vi.mock("./data/supabase.ts", () => ({ supabase: {} }));
vi.mock("./data/usePerson.ts", () => ({ usePerson: vi.fn() }));
vi.mock("./components/useHash.ts", () => ({ useHash: vi.fn() }));
vi.mock("./data/useLibrary.ts", () => ({
  useLibrary: () => ({
    library: { songs: [PAPER_BOATS, LANTERNS, GRAVEL], tunings: [OPEN_A] },
    failed: false,
    load: vi.fn(),
    changeSong: vi.fn(),
    saveProblem: null,
    dismissSaveProblem: vi.fn(),
  }),
}));

const ALEX: Person = { id: "1", username: "alex", name: "Alex Slater" };
const NOBODY_LOGGED_IN = {
  person: ALEX,
  owner: false,
  loggedIn: false,
  failed: false,
  retry: vi.fn(),
};

/** `owner` is whether Alex is logged in, or null until that's known. */
function html(owner: boolean | null, hash = "") {
  return htmlFor(
    owner === null
      ? { ...NOBODY_LOGGED_IN, person: undefined }
      : { ...NOBODY_LOGGED_IN, owner, loggedIn: owner },
    hash,
  );
}

function htmlFor(viewing: Viewing, hash = "") {
  vi.mocked(usePerson).mockReturnValue(viewing);
  vi.mocked(useHash).mockReturnValue(hash);
  return renderToString(<App />);
}

function shared(link: string) {
  return addHash({ link, title: "How to play Gravel" });
}

const NEW_LINK = "https://youtu.be/gra123VEL45";

describe("App", () => {
  it("opens on want to learn", () => {
    const page = html(false);
    expect(page).toContain("Paper Boats");
    expect(page).not.toContain("Lanterns");
  });

  it.each([
    "Add song",
    "Edit Paper Boats",
    "Stage of Paper Boats",
    "Want to learn Paper Boats",
    "Export all songs and tunings",
  ])("only offers %j to the owner", (control) => {
    expect(html(true)).toContain(control);
    expect(html(false)).not.toContain(control);
    expect(html(null)).not.toContain(control);
  });

  it("fills in a shared link and shows its title", () => {
    const page = html(true, shared(NEW_LINK));
    expect(page).toContain(`value="${NEW_LINK}"`);
    expect(page).toContain("How to play Gravel");
  });

  it("suggests the song and artist from a shared title", () => {
    const title = "Gravel - Static Orchard (Guitar Lesson)";
    const page = html(true, addHash({ link: NEW_LINK, title }));
    expect(page).toContain('value="Gravel"');
    expect(page).toContain('value="Static Orchard"');
  });

  it("opens the song that already has a shared link", () => {
    const page = html(true, shared("https://youtu.be/abc123DEF45?si=xYz_789"));
    expect(page).toContain("Already saved");
    expect(page).toContain("Paper Boats");
    expect(page).not.toContain("<form");
  });

  it("fills in the song being edited", () => {
    const page = html(true, editHash(1));
    expect(page).toContain('value="Paper Boats"');
    expect(page).toContain('value="The Tin Harbour"');
    expect(page).toMatch(/<option value="learning" selected/);
    expect(page).toMatch(/<input[^>]* name="wantToLearn"[^>]* checked/);
    expect(page).toMatch(/<input[^>]* name="tags" checked="" value="riffs"/);
    expect(page.match(/name="tags" checked/g)).toHaveLength(1);
    expect(page).toContain("Delete song");
  });

  it("chooses the tuning of the song being edited", () => {
    expect(html(true, editHash(2))).toMatch(
      /<option value="5" selected="">Open A/,
    );
  });

  it("offers to find a cover for a song without one", () => {
    expect(html(true, editHash(1))).toContain("Find cover");
    expect(html(true, editHash(3))).not.toContain("Find cover");
  });

  it("says when the song to edit isn't there", () => {
    expect(html(true, editHash(99))).toContain("Song not found");
  });

  it("asks anyone else to log in before editing", () => {
    const page = html(false, editHash(1));
    expect(page).toContain('type="password"');
    expect(page).not.toContain("Paper Boats");
  });

  it("asks anyone else to log in first", () => {
    const page = html(false, shared(NEW_LINK));
    expect(page).toContain('type="password"');
    expect(page).not.toContain("Gravel");
  });

  it("doesn't ask before it knows who's logged in", () => {
    expect(html(null, shared(NEW_LINK))).not.toContain('type="password"');
  });

  it("tells a visitor whose songs they're looking at", () => {
    expect(html(false)).toContain("Alex Slater<!-- --> (read-only)");
    expect(html(true)).not.toContain("(read-only)");
  });

  it("shows someone else's songs as read-only after logging in", () => {
    const viewing = { ...NOBODY_LOGGED_IN, loggedIn: true };
    const page = htmlFor(viewing);
    expect(page).toContain("(read-only)");
    expect(page).toContain("My songs");
    expect(page).not.toContain("Add song");
    expect(htmlFor(viewing, editHash(1))).not.toContain("<form");
  });

  it("says when nobody has the username asked for", () => {
    const page = htmlFor({ ...NOBODY_LOGGED_IN, person: null });
    expect(page).toContain("Nobody here has that username.");
  });
});
