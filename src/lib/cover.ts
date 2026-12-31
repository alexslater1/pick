import {
  fits,
  isBy,
  phrase,
  type Recording,
  type Release,
} from "./recording.ts";

/**
 * A MusicBrainz search for a song's recordings on albums. Live recordings are
 * left out, as a well-known song can have enough to crowd out the others.
 */
export function albumQuery(title: string, artist: string): string {
  return (
    `recording:${phrase(title)} AND artist:${phrase(artist)} ` +
    "AND primarytype:album AND status:official AND NOT secondarytype:live"
  );
}

/** The cover of the artist's earliest studio album with a song, if any. */
export function findCoverUrl(
  title: string,
  artist: string,
  recordings: Recording[],
): string | null {
  const [earliest] = recordings
    .filter((recording) => fits(recording, title, artist))
    .flatMap(({ releases = [] }) => releases)
    .filter((release) => isStudioAlbum(release, artist))
    .sort((a, b) => sortableDate(a).localeCompare(sortableDate(b)));
  if (!earliest) return null;
  const { id } = earliest["release-group"];
  return `https://coverartarchive.org/release-group/${id}/front-250`;
}

function isStudioAlbum(release: Release, artist: string): boolean {
  const group = release["release-group"];
  const credit = release["artist-credit"];
  return (
    release.status === "Official" &&
    group["primary-type"] === "Album" &&
    !group["secondary-types"]?.length &&
    // Compilations aren't always labelled, but are by Various Artists
    (!credit || isBy(credit, artist))
  );
}

/** Puts releases without a date last. */
function sortableDate({ date }: Release): string {
  return date || "9999";
}
