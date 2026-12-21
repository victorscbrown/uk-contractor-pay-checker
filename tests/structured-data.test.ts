import { describe, expect, it } from "vitest";
import indexHtml from "../index.html?raw";
import { FAQ_ITEMS } from "../src/faqItems";
import { META_DESCRIPTION, SITE_ALTERNATE_NAME, SITE_NAME, SITE_URL } from "../src/siteCopy";
import { structuredData, structuredDataScript } from "../src/structuredData";

type Node = Record<string, unknown>;
const graph = structuredData()["@graph"] as Node[];
const byType = (type: string) => graph.find(node => node["@type"] === type)!;

function keysDeep(value: unknown, keys = new Set<string>()): Set<string> {
  if (Array.isArray(value)) value.forEach(item => keysDeep(item, keys));
  else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      keys.add(key);
      keysDeep(child, keys);
    }
  }
  return keys;
}

describe("structured data", () => {
  it("names the site for Google's site name, consistent with the page header", () => {
    const site = byType("WebSite");
    expect(site.name).toBe(SITE_NAME);
    expect(site.alternateName).toEqual([SITE_ALTERNATE_NAME]);
    expect(site.url).toBe(SITE_URL);
    expect(SITE_URL).toBe("https://contractorpaychecker.co.uk/");
  });

  it("describes a free UK finance web app", () => {
    const app = byType("WebApplication");
    expect(app.applicationCategory).toBe("FinanceApplication");
    expect(app.description).toBe(META_DESCRIPTION);
    expect(app.offers).toEqual({ "@type": "Offer", price: "0", priceCurrency: "GBP" });
    expect(app.isAccessibleForFree).toBe(true);
  });

  it("never claims ratings or reviews", () => {
    const keys = keysDeep(structuredData());
    for (const key of ["aggregateRating", "review", "reviews", "ratingValue"]) expect(keys.has(key)).toBe(false);
  });

  it("builds the FAQPage from exactly the visible FAQ", () => {
    const faq = byType("FAQPage");
    const entities = faq.mainEntity as Array<{ name: string; acceptedAnswer: { text: string } }>;
    expect(entities.map(entity => ({ question: entity.name, answer: entity.acceptedAnswer.text }))).toEqual(FAQ_ITEMS);
  });

  it("produces a JSON-LD script that can't be closed early", () => {
    const script = structuredDataScript();
    expect(script.startsWith('<script type="application/ld+json">')).toBe(true);
    const json = script.slice('<script type="application/ld+json">'.length, -"</script>".length);
    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toEqual(structuredData());
  });

  it("is placed once in the HTML head", () => {
    expect(indexHtml.match(/%STRUCTURED_DATA%/g)).toHaveLength(1);
    expect(indexHtml.indexOf("%STRUCTURED_DATA%")).toBeLessThan(indexHtml.indexOf("</head>"));
  });
});

describe("structured data independence", () => {
  it("keeps WebSite as its own item: no other node refers to it", () => {
    const json = JSON.stringify(structuredData());
    expect(json).not.toContain("isPartOf");
    expect(json.match(/#website/g)).toHaveLength(1);
  });
});
