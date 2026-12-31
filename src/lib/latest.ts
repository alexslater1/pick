/**
 * Makes a function that loads something each time it's called. A slow answer
 * is dropped if a later call has already finished, as it would be out of date.
 */
export function keepLatest<T>(
  load: () => Promise<T>,
  onLoaded: (loaded: T) => void,
  onFailed: (error: unknown) => void,
): () => void {
  let calls = 0;
  let finished = 0;

  return () => {
    const call = ++calls;
    const ifLatest =
      <V>(show: (value: V) => void) =>
      (value: V) => {
        if (call < finished) return;
        finished = call;
        show(value);
      };
    load().then(ifLatest(onLoaded), ifLatest(onFailed));
  };
}
