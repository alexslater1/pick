import type { Share } from "../lib/share.ts";
import "../styles/shared-link.css";

/** What another app shared with this one. */
export function SharedLink({ link, title }: Share) {
  return (
    <>
      <h1>Shared with Pick</h1>
      <p className="lede">Songs can't be saved yet.</p>
      <dl className="shared">
        <dt>Title</dt>
        <dd>{title ?? "No title was shared"}</dd>
        <dt>Link</dt>
        <dd>{link ? <a href={link}>{link}</a> : "No link was shared"}</dd>
      </dl>
    </>
  );
}
