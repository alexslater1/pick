import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import App from "./App.tsx";
import { useOwner } from "./data/useOwner.ts";

// Making the real client needs an address and key
vi.mock("./data/supabase.ts", () => ({ supabase: {} }));
vi.mock("./data/useOwner.ts", () => ({ useOwner: vi.fn(() => false) }));

const SHARED = "?title=Paper+Boats&text=https%3A%2F%2Fyoutu.be%2Fabc123DEF45";

describe("App", () => {
  it("renders the app name", () => {
    expect(renderToString(<App query="" />)).toContain("Pick");
  });

  it("shows the owner a link shared from another app", () => {
    vi.mocked(useOwner).mockReturnValueOnce(true);
    const html = renderToString(<App query={SHARED} />);
    expect(html).toContain("Paper Boats");
    expect(html).toContain('href="https://youtu.be/abc123DEF45"');
  });

  it("asks anyone else to log in first", () => {
    const html = renderToString(<App query={SHARED} />);
    expect(html).toContain('type="password"');
    expect(html).not.toContain("Paper Boats");
  });

  it("doesn't ask before it knows who's logged in", () => {
    vi.mocked(useOwner).mockReturnValueOnce(null);
    expect(renderToString(<App query={SHARED} />)).not.toContain(
      'type="password"',
    );
  });
});
