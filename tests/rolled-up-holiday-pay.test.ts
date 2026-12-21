import { describe, expect, it } from "vitest";
import sitemap from "../public/sitemap.xml?raw";
import { calculateRolledUpHolidayPayPence, splitRolledUpGrossPence } from "../src/calculator/payroll/holiday-pay";
import { FOOTER_LINKS } from "../src/components/SiteChrome";
import { guideStructuredData } from "../src/guides/guide-structured-data";
import { ROLLED_UP_META, ROLLED_UP_SOURCES, ROLLED_UP_TITLE } from "../src/guides/rolled-up-holiday-pay-content";
import { rolledUpData } from "../src/guides/RolledUpHolidayPayPage";

describe("rolled-up holiday pay guide", () => {
  it("matches GOV.UK's and Acas's worked examples", () => {
    // GOV.UK: Hana £364.70 a week → £44.06; Mark £460 a fortnight → £55.52. Acas: Jian £1,000 → £120.70.
    expect(calculateRolledUpHolidayPayPence(36_470)).toBe(4_406);
    expect(calculateRolledUpHolidayPayPence(46_000)).toBe(5_552);
    expect(calculateRolledUpHolidayPayPence(100_000)).toBe(12_070);
  });

  it("splits gross pay that includes rolled-up holiday pay exactly", () => {
    const split = splitRolledUpGrossPence(926_332)!;
    expect(split).toEqual({ workPay: 826_561, holidayPay: 99_771 });
    expect(calculateRolledUpHolidayPayPence(split.workPay)).toBe(split.holidayPay);
    expect(splitRolledUpGrossPence(0)).toEqual({ workPay: 0, holidayPay: 0 });
  });

  it("builds the comparison table and umbrella example from the engine", () => {
    const { rows, estimate, split, setAside, holidayShare, faq } = rolledUpData();
    expect(rows.map(row => [row.rate, row.weekPay, row.rolledUp])).toEqual([
      [15, 56_250, 6_795],
      [20, 75_000, 9_053],
      [30, 112_500, 13_579],
      [50, 187_500, 22_631]
    ]);
    expect(estimate.month.grossEmploymentPay).toBe(split.workPay + split.holidayPay);
    expect(estimate.month.netTakeHomePay).toBe(610_613);
    expect(setAside).toBe(65_766);
    expect(holidayShare).toBe("10.8%");
    expect(faq.find(item => item.question.startsWith("Can an umbrella"))!.answer).toContain("£657.66");
  });

  it("has a search title and description within Google's display limits", () => {
    expect(ROLLED_UP_TITLE.length).toBeLessThanOrEqual(60);
    expect(ROLLED_UP_META.description.length).toBeGreaterThanOrEqual(120);
    expect(ROLLED_UP_META.description.length).toBeLessThanOrEqual(160);
    expect(ROLLED_UP_META.url).toBe("https://contractorpaychecker.co.uk/rolled-up-holiday-pay/");
  });

  it("cites GOV.UK and Acas", () => {
    const hosts = ROLLED_UP_SOURCES.map(source => new URL(source.url).host);
    expect(hosts).toContain("www.gov.uk");
    expect(hosts).toContain("www.acas.org.uk");
    for (const source of ROLLED_UP_SOURCES) expect(source.url.startsWith("https://")).toBe(true);
  });

  it("has Article, BreadcrumbList and FAQPage data with no ratings", () => {
    const { faq } = rolledUpData();
    const data = guideStructuredData(ROLLED_UP_META, faq);
    expect(data["@graph"].map(node => node["@type"])).toEqual(["Article", "BreadcrumbList", "FAQPage"]);
    expect(JSON.stringify(data)).not.toMatch(/"(aggregateRating|review|ratingValue|isPartOf)"/);
  });

  it("is listed in the sitemap and the footer", () => {
    expect(sitemap).toContain(`<loc>${ROLLED_UP_META.url}</loc>`);
    expect(FOOTER_LINKS.map(link => link.href)).toContain("/rolled-up-holiday-pay/");
  });
});
