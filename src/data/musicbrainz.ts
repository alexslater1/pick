import type { Recording } from "../lib/recording.ts";

// MusicBrainz allows one request a second, and often refuses the first few
// tries as too busy
const REQUEST_GAP_MS = 1100;
const MOST_TRIES = 8;
const TIMEOUT_MS = 10_000;

/**
 * Recordings matching a MusicBrainz search, best match first. While it's busy
 * this keeps trying, and throws if there's still no answer.
 */
export async function searchRecordings(
  query: string,
  signal: AbortSignal,
): Promise<Recording[]> {
  const params = new URLSearchParams({ query, fmt: "json", limit: "25" });
  for (let tries = 1; ; tries++) {
    await waitForTurn(signal);
    const response = await fetch(
      `https://musicbrainz.org/ws/2/recording?${params}`,
      { signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]) },
    );
    if (response.ok) return (await response.json()).recordings;
    if (response.status !== 503 || tries === MOST_TRIES) {
      throw new Error(`MusicBrainz answered with ${response.status}`);
    }
  }
}

let nextTurn = 0;

/** Waits until another request is allowed. Throws if `signal` is aborted. */
async function waitForTurn(signal: AbortSignal): Promise<void> {
  const now = Date.now();
  const turn = Math.max(now, nextTurn);
  nextTurn = turn + REQUEST_GAP_MS;
  await new Promise((resolve) => setTimeout(resolve, turn - now));
  signal.throwIfAborted();
}
