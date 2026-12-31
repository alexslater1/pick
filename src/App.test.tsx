import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import App from "./App.tsx";
import { useHash } from "./components/useHash.ts";
import { useOwner } from "./data/useOwner.ts";
import { addHash } from "./lib/route.ts";
import type { Song } from "./lib/songs.ts";

const PAPER_BOATS: Song = {
  id: 1,
  title: "Paper Boats",
  artist: "The Tin Harbour",
  tuningId: null,
  capo: null,
  link: "https://www.youtube.com/watch?v=abc123DEF45",
  stage: "learning",
  wantToLearn: true,
};
const LANTERNS: Song = {
  ...PAPER_BOATS,
  id: 2,
  title: "Lanterns",
  link: null,
  wantToLearn: false,
};

// Making the real client needs an address and key
vi.mock("./data/supabase.ts", () => ({ supabase: {} }));
vi.mock("./data/useOwner.ts", () => ({ useOwner: vi.fn() }));
vi.mock("./components/useHash.ts", () => ({ useHash: vi.fn() }));
vi.mock("./data/useLibrary.ts", () => ({
  useLibrary: () => ({
    library: { songs: [PAPER_BOATS, LANTERNS], tunings: [] },
    failed: false,
    load: vi.fn(),
  }),
}));

function html(owner: boolean | null, hash = "") {
  vi.mocked(useOwner).mockReturnValue(owner);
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

  it("only offers to add songs to the owner", () => {
    expect(html(true)).toContain("Add song");
    expect(html(false)).not.toContain("Add song");
    expect(html(null)).not.toContain("Add song");
  });

  it("fills in a shared link and shows its title", () => {
    const page = html(true, shared(NEW_LINK));
    expect(page).toContain(`value="${NEW_LINK}"`);
    expect(page).toContain("How to play Gravel");
  });

  it("opens the song that already has a shared link", () => {
    const page = html(true, shared("https://youtu.be/abc123DEF45?si=xYz_789"));
    expect(page).toContain("Already saved");
    expect(page).toContain("Paper Boats");
    expect(page).not.toContain("<form");
  });

  it("asks anyone else to log in first", () => {
    const page = html(false, shared(NEW_LINK));
    expect(page).toContain('type="password"');
    expect(page).not.toContain("Gravel");
  });

  it("doesn't ask before it knows who's logged in", () => {
    expect(html(null, shared(NEW_LINK))).not.toContain('type="password"');
  });
});
