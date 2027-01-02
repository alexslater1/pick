import { useState } from "react";
import { logIn, signUp } from "../data/account.ts";
import { tidyUsername } from "../lib/person.ts";
import "../styles/form.css";

/** `reason` says what logging in is for. */
export function Login({ reason }: { reason: string }) {
  const [joining, setJoining] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(form: FormData) {
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setBusy(true);
    setProblem(null);
    setProblem(
      joining
        ? await signUp({
            name: String(form.get("name")).trim(),
            username: tidyUsername(String(form.get("username"))),
            email,
            password,
          })
        : await logIn(email, password),
    );
    setBusy(false);
  }

  function switchForm() {
    setJoining(!joining);
    setProblem(null);
  }

  return (
    <>
      <h1>{joining ? "Create an account" : "Log in"}</h1>
      <p className="lede">
        {joining
          ? "It works in Pick, Relistened, Lineup and Statify. Anyone can see the songs you add, with your name but not your email."
          : reason}
      </p>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault(); // keeps what was typed if it's wrong
          submit(new FormData(e.currentTarget));
        }}
      >
        {joining && (
          <>
            <label>
              Name
              <input
                name="name"
                autoComplete="name"
                maxLength={40}
                pattern=".*\S.*"
                title="Your name"
                required
              />
            </label>
            <label>
              Username, for your page's address
              <input
                name="username"
                autoCapitalize="none"
                autoComplete="off"
                spellCheck={false}
                pattern="\s*[A-Za-z0-9_\-]{3,20}\s*"
                title="3 to 20 letters, numbers, hyphens or underscores"
                required
              />
            </label>
          </>
        )}
        <label>
          Email
          <input type="email" name="email" autoComplete="username" required />
        </label>
        <label>
          Password
          <input
            // Keeps a password manager from filling in an old one
            key={joining ? "new" : "current"}
            type="password"
            name="password"
            autoComplete={joining ? "new-password" : "current-password"}
            minLength={joining ? 8 : undefined}
            required
          />
        </label>
        {joining && (
          <p className="form-note">
            Keep your password somewhere safe, as it can't be reset by email.
          </p>
        )}
        {problem && <p role="alert">{problem}</p>}
        <button type="submit" disabled={busy}>
          {joining
            ? busy
              ? "Creating…"
              : "Create account"
            : busy
              ? "Logging in…"
              : "Log in"}
        </button>
        <button type="button" className="quiet" onClick={switchForm}>
          {joining ? "I already have an account" : "Create an account"}
        </button>
      </form>
    </>
  );
}
