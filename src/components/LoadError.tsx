import "../styles/load-error.css";

interface LoadErrorProps {
  /** Whether songs from an earlier load are still showing. */
  stale: boolean;
  onRetry(): void;
}

export function LoadError({ stale, onRetry }: LoadErrorProps) {
  return (
    <div className="load-error" role="alert">
      <p>
        {stale
          ? "Couldn't check for changes, so these songs may be out of date."
          : "Couldn't load the songs."}
      </p>
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
