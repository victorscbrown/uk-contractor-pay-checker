import React from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import App from "./App";
import { InsideIr35Page, insideIr35Data } from "./guides/InsideIr35Page";
import { INSIDE_IR35_DESCRIPTION, INSIDE_IR35_TITLE, INSIDE_IR35_URL } from "./guides/inside-ir35-content";
import { insideIr35StructuredData, jsonLdScriptContent } from "./guides/inside-ir35-structured-data";
import { RolledUpHolidayPayPage, rolledUpData } from "./guides/RolledUpHolidayPayPage";
import { ROLLED_UP_META, ROLLED_UP_TITLE } from "./guides/rolled-up-holiday-pay-content";
import { guideStructuredData } from "./guides/guide-structured-data";
import { SITE_NAME, SITE_URL } from "./siteCopy";

/** Renders the calculator in its default, empty state for the pre-rendered HTML. */
export function render(): string {
  return renderToString(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

interface GuideHead {
  title: string;
  description: string;
  url: string;
  ogType: "article" | "website";
  structuredData: unknown;
}

function GuideDocument({ head, cssHref, children }: { head: GuideHead; cssHref: string; children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="theme-color" content="#0b1733" />
        <meta name="description" content={head.description} />
        <title>{head.title}</title>
        <link rel="canonical" href={head.url} />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta property="og:type" content={head.ogType} />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta property="og:url" content={head.url} />
        <meta property="og:title" content={head.title} />
        <meta property="og:description" content={head.description} />
        <meta property="og:image" content={`${SITE_URL}og-image.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="UK Contractor Pay Checker: What’s your real take-home pay?" />
        <meta property="og:locale" content="en_GB" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScriptContent(head.structuredData) }} />
        <link rel="stylesheet" href={cssHref} />
      </head>
      <body>{children}</body>
    </html>
  );
}

/** A complete static HTML document for /inside-ir35/. No JavaScript is needed on the page. */
export function renderInsideIr35Document(cssHref: string): string {
  const { faq } = insideIr35Data();
  const head: GuideHead = {
    title: INSIDE_IR35_TITLE,
    description: INSIDE_IR35_DESCRIPTION,
    url: INSIDE_IR35_URL,
    ogType: "article",
    structuredData: insideIr35StructuredData(faq)
  };
  return `<!doctype html>${renderToStaticMarkup(<GuideDocument head={head} cssHref={cssHref}><InsideIr35Page /></GuideDocument>)}`;
}

/** A complete static HTML document for /rolled-up-holiday-pay/. No JavaScript is needed on the page. */
export function renderRolledUpHolidayPayDocument(cssHref: string): string {
  const { faq } = rolledUpData();
  const head: GuideHead = {
    title: ROLLED_UP_TITLE,
    description: ROLLED_UP_META.description,
    url: ROLLED_UP_META.url,
    ogType: "article",
    structuredData: guideStructuredData(ROLLED_UP_META, faq)
  };
  return `<!doctype html>${renderToStaticMarkup(<GuideDocument head={head} cssHref={cssHref}><RolledUpHolidayPayPage /></GuideDocument>)}`;
}
