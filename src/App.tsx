import { TopBar } from "./components/TopBar.tsx";
import { readShare } from "./lib/share.ts";
import { SharedLink } from "./pages/SharedLink.tsx";

/** `query` is the part of the page address after the "?". */
export default function App({ query }: { query: string }) {
  const share = readShare(query);

  return (
    <>
      <TopBar />
      <main>
        {share ? (
          <SharedLink {...share} />
        ) : (
          <>
            <h1>Guitar songs by tuning</h1>
            <p className="lede">There are no songs here yet.</p>
          </>
        )}
      </main>
    </>
  );
}
