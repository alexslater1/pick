import { useEffect, useState } from "react";
import { ExportSongs } from "./components/ExportSongs.tsx";
import { LoadError } from "./components/LoadError.tsx";
import { SaveProblem } from "./components/SaveProblem.tsx";
import { TopBar } from "./components/TopBar.tsx";
import { useHash } from "./components/useHash.ts";
import { findCover } from "./data/covers.ts";
import { useLibrary } from "./data/useLibrary.ts";
import { usePerson } from "./data/usePerson.ts";
import type { Person } from "./lib/person.ts";
import { parseRoute } from "./lib/route.ts";
import type { NewSong } from "./lib/songForm.ts";
import type { Filters } from "./lib/songs.ts";
import { AddSong } from "./pages/AddSong.tsx";
import { EditSong } from "./pages/EditSong.tsx";
import { Login } from "./pages/Login.tsx";
import { SongList } from "./pages/SongList.tsx";

export default function App() {
  const { person, owner, loggedIn, failed, retry } = usePerson();

  function content() {
    if (person) {
      return (
        <Songs
          key={person.id}
          person={person}
          owner={owner}
          loggedIn={loggedIn}
        />
      );
    }
    if (failed) return <LoadError stale={false} onRetry={retry} />;
    if (person === null) {
      return <p className="lede">Nobody here has that username.</p>;
    }
    return <p className="lede">Loading…</p>;
  }

  return (
    <>
      <TopBar person={person ?? null} owner={owner} loggedIn={loggedIn} />
      <main>{content()}</main>
    </>
  );
}

interface SongsProps {
  person: Person;
  /** Whether these are the songs of whoever is logged in. */
  owner: boolean;
  loggedIn: boolean;
}

/** One person's songs, and the screens for changing them. */
function Songs({ person, owner, loggedIn }: SongsProps) {
  const route = parseRoute(useHash());
  const { library, failed, load, changeSong, saveProblem, dismissSaveProblem } =
    useLibrary(person.id);
  // Kept here so they're still set after visiting another screen
  const [filters, setFilters] = useState<Filters>({
    tab: "want_to_learn",
    tuningId: null,
    tag: null,
    search: "",
  });

  useEffect(() => {
    // Replaced, so the back button doesn't return to the login screen
    if (loggedIn && route.screen === "login") window.location.replace("#");
  }, [loggedIn, route.screen]);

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
    if (route.screen === "login" && !loggedIn) {
      return <Login reason="Then you can keep a list of your own." />;
    }
    if ((route.screen === "add" || route.screen === "edit") && !owner) {
      if (loggedIn) {
        return <p className="lede">You can only change your own songs.</p>;
      }
      // The address keeps the link, so it's still there after logging in
      return (
        <Login
          reason={`Then you can ${route.screen === "add" ? "add" : "change"} the song.`}
        />
      );
    }
    if (route.screen === "add") {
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
        {library && owner && <ExportSongs userId={person.id} />}
        {!library && !failed && <p className="lede">Loading songs…</p>}
      </>
    );
  }

  return (
    <>
      {screen()}
      {saveProblem && (
        <SaveProblem message={saveProblem} onDismiss={dismissSaveProblem} />
      )}
    </>
  );
}
