import { describe, expect, it } from "vitest";
import indexHtml from "../index.html?raw";
import notFoundHtml from "../public/404.html?raw";
import notFoundCss from "../public/404.css?raw";
import faviconSvg from "../public/favicon.svg?raw";
import faviconIcoUrl from "../public/favicon.ico?url";
import appleTouchIconUrl from "../public/apple-touch-icon.png?url";

describe("static site files", () => {
  it("ships a top-level 404.html so Cloudflare Pages returns a real 404 for unknown paths, not the homepage", () => {
    expect(notFoundHtml).toContain('<meta name="robots" content="noindex" />');
    expect(notFoundHtml).toContain('href="/"');
    // The CSP allows only same-origin scripts and styles, so the page must not rely on inline ones.
    expect(notFoundHtml).not.toMatch(/<script|<style|style="/);
    expect(notFoundHtml).toContain('<link rel="stylesheet" href="/404.css" />');
    expect(notFoundCss).toContain(".nf-main");
  });

  it("ships favicons and links them from the app and the 404 page", () => {
    expect(faviconSvg).toContain("<svg");
    expect(faviconIcoUrl).toContain("favicon.ico");
    expect(appleTouchIconUrl).toContain("apple-touch-icon.png");
    for (const page of [indexHtml, notFoundHtml]) {
      expect(page).toContain('<link rel="icon" href="/favicon.svg" type="image/svg+xml" />');
      expect(page).toContain('<link rel="icon" href="/favicon.ico" sizes="any" />');
      expect(page).toContain('<link rel="apple-touch-icon" href="/apple-touch-icon.png" />');
    }
  });
});
