import { SITE_NAME, SITE_URL } from "../siteCopy";

export interface GuideMeta {
  url: string;
  headline: string;
  description: string;
  breadcrumb: string;
  published: string;
  updated: string;
}

/** Article, BreadcrumbList and FAQPage for a guide, as standalone items. No ratings or reviews. */
export function guideStructuredData(meta: GuideMeta, faq: ReadonlyArray<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${meta.url}#article`,
        headline: meta.headline,
        description: meta.description,
        url: meta.url,
        mainEntityOfPage: meta.url,
        datePublished: meta.published,
        dateModified: meta.updated,
        inLanguage: "en-GB",
        image: `${SITE_URL}og-image.png`,
        author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${meta.url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: meta.breadcrumb, item: meta.url }
        ]
      },
      {
        "@type": "FAQPage",
        "@id": `${meta.url}#faq`,
        url: meta.url,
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
