/** Hidden from screen readers unless it has a label. */
export function Star({ label }: { label?: string }) {
  return (
    <svg
      className="star"
      viewBox="0 0 16 16"
      role={label && "img"}
      aria-hidden={!label}
    >
      {label && <title>{label}</title>}
      <path d="m8 1.5 2 4.2 4.6.6-3.4 3.2.9 4.6L8 11.8l-4.1 2.3.9-4.6L1.4 6.3 6 5.7Z" />
    </svg>
  );
}
