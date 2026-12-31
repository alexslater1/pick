import "../styles/save-problem.css";

interface SaveProblemProps {
  message: string;
  onDismiss(): void;
}

/** Says that a change from the list wasn't saved, wherever it's scrolled to. */
export function SaveProblem({ message, onDismiss }: SaveProblemProps) {
  return (
    <div className="save-problem" role="alert">
      <p>{message}</p>
      <button type="button" onClick={onDismiss}>
        Close
      </button>
    </div>
  );
}
