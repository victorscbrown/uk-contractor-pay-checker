import { describe, expect, it } from "vitest";
import sitemap from "../public/sitemap.xml?raw";
import { estimateForDayRate, GUIDE_ASSUMPTIONS } from "../src/guides/day-rate-estimates";
import {
  INSIDE_IR35_DAY_RATES,
  INSIDE_IR35_DESCRIPTION,
  INSIDE_IR35_SOURCES,
  INSIDE_IR35_TITLE,
  INSIDE_IR35_UPDATED,
  INSIDE_IR35_URL,
  insideIr35Faq
} from "../src/guides/inside-ir35-content";
import { insideIr35StructuredData } from "../src/guides/inside-ir35-structured-data";
import { insideIr35Data } from "../src/guides/InsideIr35Page";
import { FOOTER_LINKS } from "../src/components/SiteChrome";

describe("inside IR35 guide", () => {
  it("has a search title and description within Google's display limits", () => {
    expect(INSIDE_IR35_TITLE).toBe("What Does Inside IR35 Mean? Take-Home Pay 2026/27");
    expect(INSIDE_IR35_TITLE.length).toBeLessThanOrEqual(60);
    expect(INSIDE_IR35_DESCRIPTION.length).toBeGreaterThanOrEqual(120);
    expect(INSIDE_IR35_DESCRIPTION.length).toBeLessThanOrEqual(160);
    expect(INSIDE_IR35_URL).toBe("https://contractorpaychecker.co.uk/inside-ir35/");
  });

  it("uses the calculator's defaults with the illustrative £20 margin", () => {
    expect(GUIDE_ASSUMPTIONS).toMatchObject({ daysPerWeek: 5, weeksWorked: 46, weeklyMargin: 20, taxCode: "1257L", employeePensionRate: 5, employerPensionRate: 3 });
  });

  it("pins the £500/day worked example", () => {
    const example = estimateForDayRate(500);
    expect(example.month.assignment.assignmentIncome).toBe(1_083_333);
    expect(example.month.grossEmploymentPay).toBe(926_332);
    expect(example.month.netTakeHomePay).toBe(610_613);
    expect(example.year.netTakeHomePay).toBe(6_626_940);
  });

  it("shows four day rates whose take-home rises while the share kept falls", () => {
    const rows = INSIDE_IR35_DAY_RATES.map(estimateForDayRate);
    expect(rows.map(row => row.dayRate)).toEqual([300, 400, 500, 600]);
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i].year.netTakeHomePay).toBeGreaterThan(rows[i - 1].year.netTakeHomePay);
      expect(rows[i].shareKept).toBeLessThan(rows[i - 1].shareKept);
    }
    // £600 a day over 46 weeks crosses £100,000, so the yearly figure includes the allowance taper.
    expect(rows[3].year.allowanceTaperTax).toBeGreaterThan(0);
    expect(rows[2].year.allowanceTaperTax).toBe(0);
  });

  it("puts the calculated £500 figures into the FAQ", () => {
    const { faq } = insideIr35Data();
    expect(faq.at(-1)!.answer).toContain("£6,106.13");
    expect(faq.at(-1)!.answer).toContain("£66,269.40");
  });

  it("cites only GOV.UK sources", () => {
    expect(INSIDE_IR35_SOURCES.length).toBeGreaterThanOrEqual(6);
    for (const source of INSIDE_IR35_SOURCES) expect(source.url.startsWith("https://www.gov.uk/")).toBe(true);
  });

  it("has Article, BreadcrumbList and FAQPage data with no ratings", () => {
    const faq = insideIr35Faq({ month: "£1", year: "£2" });
    const data = insideIr35StructuredData(faq);
    const graph = data["@graph"] as Array<Record<string, unknown>>;
    expect(graph.map(node => node["@type"])).toEqual(["Article", "BreadcrumbList", "FAQPage"]);
    expect(graph[0].dateModified).toBe(INSIDE_IR35_UPDATED);
    const crumbs = graph[1].itemListElement as Array<{ item: string }>;
    expect(crumbs.map(crumb => crumb.item)).toEqual(["https://contractorpaychecker.co.uk/", INSIDE_IR35_URL]);
    expect(JSON.stringify(data)).not.toMatch(/"(aggregateRating|review|ratingValue)"/);
    expect(JSON.stringify(data)).not.toContain("isPartOf");
  });

  it("is listed in the sitemap and the footer", () => {
    expect(sitemap).toContain(`<loc>${INSIDE_IR35_URL}</loc>`);
    expect(FOOTER_LINKS.map(link => link.href)).toContain("/inside-ir35/");
  });
});
