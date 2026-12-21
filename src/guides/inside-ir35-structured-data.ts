import { SITE_NAME, SITE_URL } from "../siteCopy";
import {
  INSIDE_IR35_BREADCRUMB,
  INSIDE_IR35_DESCRIPTION,
  INSIDE_IR35_HEADING,
  INSIDE_IR35_PUBLISHED,
  INSIDE_IR35_UPDATED,
  INSIDE_IR35_URL
} from "./inside-ir35-content";

/** Article, BreadcrumbList and FAQPage for /inside-ir35/, as standalone items. No ratings or reviews. */
export function insideIr35StructuredData(faq: ReadonlyArray<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${INSIDE_IR35_URL}#article`,
        headline: INSIDE_IR35_HEADING,
        description: INSIDE_IR35_DESCRIPTION,
        url: INSIDE_IR35_URL,
        mainEntityOfPage: INSIDE_IR35_URL,
        datePublished: INSIDE_IR35_PUBLISHED,
        dateModified: INSIDE_IR35_UPDATED,
        inLanguage: "en-GB",
        image: `${SITE_URL}og-image.png`,
        author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${INSIDE_IR35_URL}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: INSIDE_IR35_BREADCRUMB, item: INSIDE_IR35_URL }
        ]
      },
      {
        "@type": "FAQPage",
        "@id": `${INSIDE_IR35_URL}#faq`,
        url: INSIDE_IR35_URL,
        inLanguage: "en-GB",
        mainEntity: faq.map(item => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer }
        }))
      }
    ]
  };
}

export function jsonLdScriptContent(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
