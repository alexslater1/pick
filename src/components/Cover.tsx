import { useState } from "react";
import "../styles/cover.css";

/** A song's album cover, or a blank square if there isn't one to show. */
export function Cover({ url }: { url: string | null }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  if (!url || url === failedUrl) return <span className="cover" />;
  return (
    <img
      className="cover"
      src={url}
      alt=""
      loading="lazy"
      onError={() => setFailedUrl(url)}
    />
  );
}
