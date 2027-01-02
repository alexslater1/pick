/** Someone with an account. */
export interface Person {
  id: string;
  username: string;
  /** What they're called on the page. */
  name: string;
}

/** Whose page it is when the address doesn't say and nobody's logged in. */
export const DEFAULT_USERNAME = "alex";

/** The username in a page address's query, or null if there isn't one. */
export function askedUsername(query: string): string | null {
  const username = new URLSearchParams(query).get("user");
  return username ? tidyUsername(username) : null;
}

/** The address of someone's page, which anyone can open. */
export function personAddress({ username }: Person): string {
  return `./?${new URLSearchParams({ user: username })}`;
}

export function tidyUsername(text: string): string {
  return text.trim().toLowerCase();
}
