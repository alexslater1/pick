import type { Share } from "./share.ts";

export type Route =
  | { screen: "list" }
  | { screen: "login" }
  | { screen: "add"; link: string; title: string }
  | { screen: "edit"; id: number };

/** The screen for an address's hash. Anything unknown is the list. */
export function parseRoute(hash: string): Route {
  const [path, query] = hash.split("?", 2);
  if (path === "#/login") return { screen: "login" };
  if (path === "#/add") {
    const params = new URLSearchParams(query);
    return {
      screen: "add",
      link: params.get("link") ?? "",
      title: params.get("title") ?? "",
    };
  }
  const song = path.match(/^#\/edit\/(\d+)$/);
  if (song) return { screen: "edit", id: Number(song[1]) };
  return { screen: "list" };
}

/** The hash that opens the form for changing a song. */
export function editHash(id: number): string {
  return `#/edit/${id}`;
}

/** The hash that opens the form for a new song with what was shared. */
export function addHash({ link, title }: Share): string {
  const params = new URLSearchParams({ link: link ?? "", title: title ?? "" });
  return `#/add?${params}`;
}
