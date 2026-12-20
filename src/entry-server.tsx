import React from "react";
import { renderToString } from "react-dom/server";
import App from "./App";

/** Renders the calculator in its default, empty state for the pre-rendered HTML. */
export function render(): string {
  return renderToString(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
