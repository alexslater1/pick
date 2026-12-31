/**
 * Makes a function that loads something each time it's called. An answer is
 * dropped once a later call has started, as it may be from before a change that
 * the later one was made to pick up.
 */
export function keepLatest<T>(
  load: () => Promise<T>,
  onLoaded: (loaded: T) => void,
  onFailed: (error: unknown) => void,
): () => void {
  let calls = 0;

  return () => {
    const call = ++calls;
    const ifLatest =
      <V>(show: (value: V) => void) =>
      (value: V) => {
        if (call === calls) show(value);
      };
    load().then(ifLatest(onLoaded), ifLatest(onFailed));
  };
}
