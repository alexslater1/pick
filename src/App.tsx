import { useEffect, useState } from "react";
import { ExportSongs } from "./components/ExportSongs.tsx";
import { LoadError } from "./components/LoadError.tsx";
import { SaveProblem } from "./components/SaveProblem.tsx";
import { TopBar } from "./components/TopBar.tsx";
import { useHash } from "./components/useHash.ts";
import { findCover } from "./data/covers.ts";
import { useLibrary } from "./data/useLibrary.ts";
import { useOwner } from "./data/useOwner.ts";
import { parseRoute } from "./lib/route.ts";
import type { NewSong } from "./lib/songForm.ts";
import type { Filters } from "./lib/songs.ts";
import { AddSong } from "./pages/AddSong.tsx";
import { EditSong } from "./pages/EditSong.tsx";
import { Login } from "./pages/Login.tsx";
import { SongList } from "./pages/SongList.tsx";

export default function App() {
  const route = parseRoute(useHash());
  const owner = useOwner();
  const { library, failed, load, changeSong, saveProblem, dismissSaveProblem } =
    useLibrary();
  // Kept here so they're still set after visiting another screen
  const [filters, setFilters] = useState<Filters>({
    tab: "want_to_learn",
    tuningId: null,
    tag: null,
    search: "",
  });

  useEffect(() => {
    // Replaced, so the back button doesn't return to the login screen
    if (owner && route.screen === "login") window.location.replace("#");
  }, [owner, route.screen]);

  function showSaved(id: number, song: NewSong) {
    const tab = song.wantToLearn ? "want_to_learn" : song.stage;
    setFilters((filters) => ({ ...filters, tab }));
    backToList();
    addCover(id, song);
  }

  async function addCover(id: number, song: NewSong) {
    const problem = await findCover(id, song);
    if (!problem) load();
    return problem;
  }

  function backToList() {
    // Before loading, or a new song's form would find its own link saved
    window.location.replace("#");
    load();
  }

  function screen() {
    if (route.screen === "login" && !owner) {
      return <Login reason="Only the owner of this list can change it." />;
    }
    if (route.screen === "add") {
      if (owner === null) return <p className="lede">Loading…</p>;
      // The address keeps the link, so it's still there after logging in
      if (!owner) return <Login reason="Then you can add the song." />;
      if (library) {
        return (
          <AddSong
            {...library}
            sharedLink={route.link}
            sharedTitle={route.title}
            onSaved={showSaved}
            onTuningAdded={load}
            onChange={changeSong}
          />
        );
      }
    }
    if (route.screen === "edit") {
      if (owner === null) return <p className="lede">Loading…</p>;
      if (!owner) return <Login reason="Then you can change the song." />;
      if (library) {
        return (
          <EditSong
            key={route.id}
            {...library}
            id={route.id}
            onDone={backToList}
            onTuningAdded={load}
            onFindCover={addCover}
          />
        );
      }
    }
    return (
      <>
        <div className="page-head">
          <h1>Guitar songs by tuning</h1>
          {owner && (
            <a className="add-song" href="#/add">
              Add song
            </a>
          )}
        </div>
        {failed && <LoadError stale={library !== null} onRetry={load} />}
        {library && (
          <SongList
            {...library}
            filters={filters}
            onFilter={setFilters}
            onChange={owner ? changeSong : undefined}
          />
        )}
        {library && owner && <ExportSongs />}
        {!library && !failed && <p className="lede">Loading songs…</p>}
      </>
    );
  }

  return (
    <>
      <TopBar owner={owner} />
      <main>{screen()}</main>
      {saveProblem && (
        <SaveProblem message={saveProblem} onDismiss={dismissSaveProblem} />
      )}
    </>
  );
}
