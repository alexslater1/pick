import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { addHash } from "./lib/route.ts";
import { readShare } from "./lib/share.ts";
import "./styles/theme.css";
import "./styles/base.css";

// Android puts what was shared before the hash, where it would stay in the
// address after leaving the form
const share = readShare(window.location.search);
if (share) window.history.replaceState(null, "", `./${addHash(share)}`);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
