import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("Application root element was not found");

/** Details saved on this device change the first render, so the pre-rendered default HTML cannot be reused. */
function hasSavedDetails(): boolean {
  try {
    for (const storage of [window.localStorage, window.sessionStorage]) {
      for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index);
        if (key?.startsWith("ukcpc:") && key !== "ukcpc:v2:lastActivityAt") return true;
      }
    }
  } catch {
    // If storage cannot be read, the app will render its defaults, which match the pre-rendered HTML.
  }
  return false;
}

const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

if (root.hasChildNodes() && !hasSavedDetails()) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
