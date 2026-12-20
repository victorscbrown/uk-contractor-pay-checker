import { describe, expect, it } from "vitest";
import { HERO_EYEBROW, HERO_HEADING, META_DESCRIPTION, PAGE_TITLE, TAX_YEAR } from "../src/siteCopy";
import indexHtml from "../index.html?raw";

describe("search-facing copy", () => {
  it("puts the searched words in the title, within the length Google shows", () => {
    expect(PAGE_TITLE).toBe("Inside IR35 Umbrella Calculator 2026/27 – Take-Home Pay");
    expect(PAGE_TITLE.length).toBeLessThanOrEqual(60);
    for (const word of ["Inside IR35", "Umbrella", "Calculator", TAX_YEAR, "Take-Home Pay"]) expect(PAGE_TITLE).toContain(word);
  });

  it("keeps the meta description between 120 and 160 characters with the key terms", () => {
    expect(META_DESCRIPTION.length).toBeGreaterThanOrEqual(120);
    expect(META_DESCRIPTION.length).toBeLessThanOrEqual(160);
    for (const word of ["inside IR35", "umbrella calculator", TAX_YEAR, "day rate", "take-home pay"]) expect(META_DESCRIPTION).toContain(word);
  });

  it("uses an H1 and label that match the title, and fills index.html from one place", () => {
    expect(HERO_HEADING.toLowerCase()).toContain("umbrella");
    expect(HERO_HEADING.toLowerCase()).toContain("calculator");
    expect(HERO_EYEBROW).toContain(TAX_YEAR);
    expect(indexHtml).toContain("<title>%PAGE_TITLE%</title>");
    expect(indexHtml).not.toContain(TAX_YEAR);
  });
});
