import type { ReactNode } from "react";
import { penceToPounds } from "../calculator/money";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";

export function money(pence: number): string {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(penceToPounds(pence));
}

export function longDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${isoDate}T00:00:00Z`));
}

export interface GuideSource {
  title: string;
  url: string;
  publisher: string;
}

/** The page frame every guide shares: header, breadcrumb, article, footer. */
export function GuideShell({ breadcrumb, children }: { breadcrumb: string; children: ReactNode }) {
  return (
    <div className="site-shell guide-page">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader>
        <a className="header-cta" href="/">Calculator</a>
      </SiteHeader>
      <main id="main-content" tabIndex={-1} className="guide-main">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <ol>
            <li><a href="/">Home</a></li>
            <li aria-current="page">{breadcrumb}</li>
          </ol>
        </nav>
        <article className="guide-article">{children}</article>
      </main>
      <SiteFooter />
    </div>
  );
}

export function GuideIntro({ eyebrow, heading, updated, children }: { eyebrow: string; heading: string; updated: string; children: ReactNode }) {
  return (
    <header className="guide-intro">
      <span className="eyebrow"><span className="eyebrow-dot" /> {eyebrow}</span>
      <h1>{heading}</h1>
      <p className="guide-lead">{children}</p>
      <p className="guide-updated">Last updated <time dateTime={updated}>{longDate(updated)}</time> · Rules checked against GOV.UK and Acas</p>
    </header>
  );
}

export function GuideFaq({ heading, items }: { heading: string; items: ReadonlyArray<{ question: string; answer: string }> }) {
  return (
    <section className="faq-panel guide-faq" aria-labelledby="guide-faq-heading">
      <span className="section-kicker">QUESTIONS</span>
      <h2 id="guide-faq-heading">{heading}</h2>
      <div className="faq-list">
        {items.map(item => (
          <details className="faq-item" key={item.question}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function GuideSources({ sources, note }: { sources: ReadonlyArray<GuideSource>; note: string }) {
  return (
    <section className="guide-section guide-sources" aria-labelledby="sources-heading">
      <h2 id="sources-heading">Sources</h2>
      <ul>
        {sources.map(source => <li key={source.url}><a href={source.url}>{source.title}</a> ({source.publisher})</li>)}
      </ul>
      <p className="guide-note">{note}</p>
    </section>
  );
}
