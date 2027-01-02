import { DEFAULT_USERNAME, type Person } from "../lib/person.ts";
import { supabase } from "./supabase.ts";

export interface NewAccount {
  name: string;
  username: string;
  email: string;
  password: string;
}

// The apps share these accounts, so they're kept apart from the songs
const profiles = () => supabase.schema("accounts").from("profiles");

/**
 * Whose page to show: the one asked for by username, or else the person who's
 * logged in. Null if nobody has that username.
 */
export async function findPerson(
  username: string | null,
  userId: string | null,
): Promise<Person | null> {
  const columns = "id:user_id, username, name";
  const query =
    userId && !username
      ? profiles().select(columns).eq("user_id", userId)
      : profiles()
          .select(columns)
          .eq("username", username ?? DEFAULT_USERNAME);
  const { data } = await query.maybeSingle<Person>().throwOnError();
  return data;
}

/** Logs in, or returns a message saying why it couldn't. */
export async function logIn(
  email: string,
  password: string,
): Promise<string | null> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (!error) return null;
  if (error.code === "invalid_credentials") {
    return "That email and password don't match.";
  }
  console.error(error);
  return "Couldn't log in. Check your connection and try again.";
}

/** Makes an account and logs in to it, or returns a message if it couldn't. */
export async function signUp({
  name,
  username,
  email,
  password,
}: NewAccount): Promise<string | null> {
  // The database refuses a taken username too, but without saying why
  const taken = await profiles().select("username").eq("username", username);
  if (taken.data?.length) return "That username is taken. Try another.";

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name, username } },
  });
  if (!error) return null;
  if (error.code === "user_already_exists") {
    return "There's already an account with that email. Try logging in.";
  }
  if (error.code === "weak_password") return "Choose a stronger password.";
  console.error(error);
  return "Couldn't make the account. Check your connection and try again.";
}

/** Logs out on this device only. */
export async function logOut(): Promise<void> {
  // This device forgets the login first, so an error only means that the
  // server couldn't be told
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) console.error(error);
}
