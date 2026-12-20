import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (path: string) => readFileSync(resolve(__dirname, "..", path), "utf8");

describe("static site files", () => {
  it("ships a top-level 404.html so Cloudflare Pages returns a real 404 for unknown paths, not the homepage", () => {
    const page = read("public/404.html");
    expect(page).toContain('<meta name="robots" content="noindex" />');
    expect(page).toContain('href="/"');
    // The CSP allows only same-origin scripts and styles, so the page must not rely on inline ones.
    expect(page).not.toMatch(/<script|<style|style="/);
    expect(page).toContain('<link rel="stylesheet" href="/404.css" />');
    expect(existsSync(resolve(__dirname, "..", "public/404.css"))).toBe(true);
  });

  it("ships favicons and links them from the app and the 404 page", () => {
    for (const file of ["public/favicon.svg", "public/favicon.ico", "public/apple-touch-icon.png"]) {
      expect(existsSync(resolve(__dirname, "..", file)), file).toBe(true);
    }
    for (const page of [read("index.html"), read("public/404.html")]) {
      expect(page).toContain('<link rel="icon" href="/favicon.svg" type="image/svg+xml" />');
      expect(page).toContain('<link rel="icon" href="/favicon.ico" sizes="any" />');
      expect(page).toContain('<link rel="apple-touch-icon" href="/apple-touch-icon.png" />');
    }
  });
});
