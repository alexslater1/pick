import { useEffect } from "react";
import { LoadError } from "./components/LoadError.tsx";
import { TopBar } from "./components/TopBar.tsx";
import { useHash } from "./components/useHash.ts";
import { useLibrary } from "./data/useLibrary.ts";
import { useOwner } from "./data/useOwner.ts";
import { parseRoute } from "./lib/route.ts";
import { readShare } from "./lib/share.ts";
import { Login } from "./pages/Login.tsx";
import { SharedLink } from "./pages/SharedLink.tsx";
import { SongList } from "./pages/SongList.tsx";

/** `query` is the part of the page address after the "?". */
export default function App({ query }: { query: string }) {
  const share = readShare(query);
  const route = parseRoute(useHash());
  const owner = useOwner();
  const { library, failed, load } = useLibrary();

  useEffect(() => {
    // Replaced, so the back button doesn't return to the login screen
    if (owner && route === "login") window.location.replace("#");
  }, [owner, route]);

  function screen() {
    if (share) {
      if (owner === null) return <p className="lede">Loading…</p>;
      // The address keeps the link, so it's still there after logging in
      if (!owner) return <Login reason="Then you can save the shared link." />;
      return <SharedLink {...share} />;
    }
    if (route === "login" && !owner) {
      return <Login reason="Only the owner of this list can change it." />;
    }
    return (
      <>
        <h1>Guitar songs by tuning</h1>
        {failed && <LoadError stale={library !== null} onRetry={load} />}
        {library && <SongList {...library} />}
        {!library && !failed && <p className="lede">Loading songs…</p>}
      </>
    );
  }

  return (
    <>
      <TopBar owner={owner} />
      <main>{screen()}</main>
    </>
  );
}
