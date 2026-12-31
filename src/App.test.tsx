import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import App from "./App.tsx";

// Making the real client needs an address and key
vi.mock("./data/supabase.ts", () => ({ supabase: {} }));

describe("App", () => {
  it("renders the app name", () => {
    expect(renderToString(<App query="" />)).toContain("Pick");
  });

  it("shows a link shared from another app", () => {
    const html = renderToString(
      <App query="?title=Paper+Boats&text=https%3A%2F%2Fyoutu.be%2Fabc123DEF45" />,
    );
    expect(html).toContain("Paper Boats");
    expect(html).toContain('href="https://youtu.be/abc123DEF45"');
  });
});
