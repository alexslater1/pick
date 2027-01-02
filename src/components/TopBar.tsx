import { logOut } from "../data/account.ts";
import { personAddress, type Person } from "../lib/person.ts";
import "../styles/top-bar.css";
import { ThemeToggle } from "./ThemeToggle.tsx";

interface TopBarProps {
  /** Whose songs are showing, or null until that's known. */
  person: Person | null;
  /** Whether they belong to whoever is logged in. */
  owner: boolean;
  loggedIn: boolean;
}

export function TopBar({ person, owner, loggedIn }: TopBarProps) {
  return (
    <header className="top-bar">
      <a className="brand" href="#">
        Pick
      </a>
      {person && !owner && (
        <span className="person">{person.name} (read-only)</span>
      )}
      {person && owner && (
        <a
          className="account person"
          href={personAddress(person)}
          title="Your public page"
        >
          {person.name}
        </a>
      )}
      {person && !loggedIn && (
        <a className="account" href="./#/login">
          Log in
        </a>
      )}
      {loggedIn && !owner && (
        <a className="account" href="./">
          My songs
        </a>
      )}
      {owner && (
        <button className="account" type="button" onClick={logOut}>
          Log out
        </button>
      )}
      <ThemeToggle />
    </header>
  );
}
