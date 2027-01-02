import { useState } from "react";
import { exportLibrary } from "../data/songs.ts";
import { exportName } from "../lib/export.ts";
import "../styles/export-songs.css";

/** Downloads a copy of everything, whatever the list is narrowed down to. */
export function ExportSongs({ userId }: { userId: string }) {
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  async function download() {
    setBusy(true);
    setFailed(false);
    try {
      save(await exportLibrary(userId));
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
    setBusy(false);
  }

  return (
    <div className="export-songs">
      <button type="button" disabled={busy} onClick={download}>
        {busy ? "Exporting…" : "Export all songs and tunings"}
      </button>
      {failed && (
        <p role="alert">
          Couldn't export the songs. Check your connection and try again.
        </p>
      )}
    </div>
  );
}

function save(contents: string) {
  const url = URL.createObjectURL(
    new Blob([contents], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = exportName(new Date());
  link.click();
  URL.revokeObjectURL(url);
}
