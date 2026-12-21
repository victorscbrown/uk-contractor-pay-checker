import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { META_DESCRIPTION, PAGE_TITLE, SITE_NAME, TAX_YEAR } from "./src/siteCopy";
import { structuredDataScript } from "./src/structuredData";

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Fills %PAGE_TITLE%-style placeholders in index.html from src/siteCopy.ts, so the tax year lives in one place, and adds the JSON-LD structured data. */
function siteCopy(): Plugin {
  const values: Record<string, string> = { PAGE_TITLE, META_DESCRIPTION, SITE_NAME, TAX_YEAR };
  return {
    name: "site-copy",
    transformIndexHtml(html) {
      const filled = html.replace("%STRUCTURED_DATA%", () => structuredDataScript()).replace(/%(PAGE_TITLE|META_DESCRIPTION|SITE_NAME|TAX_YEAR)%/g, (_, key: string) => escapeHtml(values[key]));
      if (/%[A-Z_]+%/.test(filled)) throw new Error("index.html has an unknown site-copy placeholder");
      return filled;
    }
  };
}

export default defineConfig({
  plugins: [react(), siteCopy()]
});
