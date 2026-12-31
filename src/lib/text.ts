/** Text in small letters without accents, so "Björk" and "bjork" match. */
export function unaccented(text: string): string {
  return text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
}
