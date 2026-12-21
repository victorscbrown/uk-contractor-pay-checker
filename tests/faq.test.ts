import { describe, expect, it } from "vitest";
import { FAQ_ITEMS } from "../src/Faq";
import indexHtml from "../index.html?raw";

describe("FAQ and link previews", () => {
  it("has eight answered questions with no duplicates", () => {
    expect(FAQ_ITEMS).toHaveLength(10);
    expect(new Set(FAQ_ITEMS.map(item => item.question)).size).toBe(10);
    for (const item of FAQ_ITEMS) {
      expect(item.question.endsWith("?")).toBe(true);
      expect(item.answer.length).toBeGreaterThan(80);
    }
  });

  it("declares Open Graph tags with an absolute image on the canonical domain", () => {
    expect(indexHtml).toContain('<meta property="og:url" content="https://contractorpaychecker.co.uk/" />');
    expect(indexHtml).toContain('<meta property="og:image" content="https://contractorpaychecker.co.uk/og-image.png" />');
    expect(indexHtml).toContain('<meta name="twitter:card" content="summary_large_image" />');
    expect(Object.keys(import.meta.glob("../public/og-image.png", { query: "?url" }))).toHaveLength(1);
  });
});
