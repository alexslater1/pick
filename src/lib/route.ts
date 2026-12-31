export type Route = "list" | "login";

/** The screen for an address's hash. Anything unknown is the list. */
export function parseRoute(hash: string): Route {
  return hash === "#/login" ? "login" : "list";
}
