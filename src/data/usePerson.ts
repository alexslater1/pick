import { useEffect, useState } from "react";
import { askedUsername, type Person } from "../lib/person.ts";
import { findPerson } from "./account.ts";
import { supabase } from "./supabase.ts";

export interface Viewing {
  /** Whose page it is. Undefined until that's known, or null if nobody's. */
  person: Person | null | undefined;
  /** Whether the page belongs to whoever is logged in. */
  owner: boolean;
  loggedIn: boolean;
  failed: boolean;
  retry(): void;
}

/** Whose page this is, from the address and who's logged in. */
export function usePerson(): Viewing {
  const username = askedUsername(window.location.search);
  // Undefined until it's known, or null if nobody's logged in
  const [userId, setUserId] = useState<string | null>();
  const [found, setFound] = useState<{
    person: Person | null;
    userId: string | null;
  }>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Also called once at the start, with any login saved on this device
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      setUserId(session?.user.id ?? null),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (userId === undefined) return;
    let current = true;
    findPerson(username, userId).then(
      (person) => {
        if (current) setFound({ person, userId });
      },
      (error) => {
        console.error(error);
        if (current) setFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [username, userId, attempt]);

  function retry() {
    setFailed(false);
    setAttempt(attempt + 1);
  }

  // Logging in or out can change whose page it is, so an earlier answer is out
  // of date
  const person = found?.userId === userId ? found?.person : undefined;
  return {
    person,
    owner: Boolean(person && person.id === userId),
    loggedIn: Boolean(userId),
    failed,
    retry,
  };
}
