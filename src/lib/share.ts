export interface Share {
  link: string | null;
  title: string | null;
}

const LINK = /https?:\/\/\S+/i;

/**
 * Reads what another app shared, from the page address. The field names are set
 * in public/manifest.webmanifest. Returns null if nothing was shared.
 */
export function readShare(query: string): Share | null {
  const params = new URLSearchParams(query);
  const title = params.get("title") ?? "";
  const text = params.get("text") ?? "";
  const url = params.get("url") ?? "";
  if (!(title + text + url).trim()) return null;

  // Android has no field for links, so they usually arrive in the text
  const link = [url, text, title].map(findLink).find(Boolean);
  const name = [title, text].map(withoutLink).find(Boolean);
  return { link: link ?? null, title: name ?? null };
}

function findLink(field: string): string | undefined {
  return field.match(LINK)?.[0];
}

function withoutLink(field: string): string {
  return field.replace(LINK, "").trim();
}
