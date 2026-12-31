import { LoadError } from "./components/LoadError.tsx";
import { TopBar } from "./components/TopBar.tsx";
import { useLibrary } from "./data/useLibrary.ts";
import { readShare } from "./lib/share.ts";
import { SharedLink } from "./pages/SharedLink.tsx";
import { SongList } from "./pages/SongList.tsx";

/** `query` is the part of the page address after the "?". */
export default function App({ query }: { query: string }) {
  const share = readShare(query);
  const { library, failed, load } = useLibrary();

  return (
    <>
      <TopBar />
      <main>
        {share ? (
          <SharedLink {...share} />
        ) : (
          <>
            <h1>Guitar songs by tuning</h1>
            {failed && <LoadError stale={library !== null} onRetry={load} />}
            {library && <SongList {...library} />}
            {!library && !failed && <p className="lede">Loading songs…</p>}
          </>
        )}
      </main>
    </>
  );
}
