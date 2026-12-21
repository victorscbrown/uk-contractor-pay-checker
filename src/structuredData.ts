import { FAQ_ITEMS } from "./faqItems";
import { META_DESCRIPTION, SITE_ALTERNATE_NAME, SITE_NAME, SITE_URL } from "./siteCopy";

/**
 * Schema.org data for the home page, placed in index.html at build time.
 * - WebSite: tells Google which site name to show above results.
 * - WebApplication: a free UK finance calculator. No ratings or reviews: we have none to show.
 * - FAQPage: built from the same list as the visible FAQ, so the two can't drift apart.
 * The three stand alone (no cross-references), so validators and Google read WebSite as its own top-level item.
 */
export function structuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}#website`,
        name: SITE_NAME,
        alternateName: [SITE_ALTERNATE_NAME],
        url: SITE_URL,
        inLanguage: "en-GB"
      },
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}#calculator`,
        name: SITE_NAME,
        url: SITE_URL,
        description: META_DESCRIPTION,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        inLanguage: "en-GB",
        offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" }
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}#faq`,
        url: SITE_URL,
        inLanguage: "en-GB",
        mainEntity: FAQ_ITEMS.map(item => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer }
        }))
      }
    ]
  };
}

/** The JSON-LD script element. "<" is escaped so the data can never close the script early. */
export function structuredDataScript(): string {
  const json = JSON.stringify(structuredData()).replace(/</g, "\\u003c");
  return `<script type="application/ld+json">${json}</script>`;
}
