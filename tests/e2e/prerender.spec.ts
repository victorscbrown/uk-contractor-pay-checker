import { expect, test, type Page } from "@playwright/test";
import { FAQ_ITEMS } from "../../src/Faq";
import { META_DESCRIPTION, PAGE_TITLE } from "../../src/siteCopy";

function collectProblems(page: Page): string[] {
  const problems: string[] = [];
  page.on("console", message => { if (message.type() === "error" || message.type() === "warning") problems.push(message.text()); });
  page.on("pageerror", error => problems.push(error.message));
  return problems;
}

test("the initial HTML already holds the title, description, H1, copy, form labels and FAQ", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toContain(`<title>${PAGE_TITLE}</title>`);
  expect(html).toContain(`<meta name="description" content="${META_DESCRIPTION}" />`);
  expect(html).toContain(`<meta property="og:title" content="${PAGE_TITLE}" />`);
  expect(html).not.toMatch(/%[A-Z_]+%/);
  expect(html).toContain('<meta property="og:image" content="https://contractorpaychecker.co.uk/og-image.png" />');
  expect(html).toContain("<h1>Umbrella take-home pay calculator</h1>");
  expect(html).toContain("INSIDE IR35 · 2026/27 TAX YEAR");
  expect(html).toContain("What’s your real take-home pay?");
  expect(html).toContain("Enter the day rate you’ve been offered");
  expect(html).toContain("Contract day rate");
  expect(html).toContain("Calculate my take-home");
  expect(html).toContain("Frequently asked questions");
  for (const item of FAQ_ITEMS) {
    expect(html).toContain(item.question);
  }
});

test("the pre-rendered page hydrates cleanly and calculates", async ({ page }) => {
  const problems = collectProblems(page);
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("25");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.getByText("£6,095.36").first()).toBeVisible();
  await page.getByText("How is Income Tax worked out?").click();
  await expect(page.getByText(/applies 2026\/27 PAYE rules/)).toBeVisible();
  expect(problems).toEqual([]);
});

test("a visit with saved details renders those details instead of the pre-rendered defaults", async ({ page }) => {
  const problems = collectProblems(page);
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("640");
  await page.getByLabel(/Umbrella margin per week/).fill("25");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await page.reload();
  await expect(page.getByLabel(/Contract day rate/)).toHaveValue("640");
  await expect(page.getByText(/restored your last estimate/)).toBeVisible();
  expect(problems).toEqual([]);
});

test("the built sitemap carries the release commit's date", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const lastmod = sitemap.match(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/)?.[1];
  expect(lastmod).toBeDefined();
  expect(lastmod! >= "2026-12-20").toBe(true);
  expect(lastmod! <= new Date().toISOString().slice(0, 10)).toBe(true);
});

test("the structured data in the served HTML matches the visible FAQ and claims no ratings", async ({ page, request }) => {
  const html = await (await request.get("/")).text();
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  expect(blocks).toHaveLength(1);
  const data = JSON.parse(blocks[0][1]) as { "@graph": Array<Record<string, unknown>> };
  expect(data["@graph"].map(node => node["@type"])).toEqual(["WebSite", "WebApplication", "FAQPage"]);
  expect(blocks[0][1]).not.toMatch(/"(aggregateRating|review|ratingValue)"/);
  const faq = data["@graph"][2].mainEntity as Array<{ name: string; acceptedAnswer: { text: string } }>;
  await page.goto("/");
  const questions = await page.locator(".faq-item summary").allTextContents();
  const answers = await page.locator(".faq-item p").allTextContents();
  expect(faq.map(item => item.name)).toEqual(questions);
  expect(faq.map(item => item.acceptedAnswer.text)).toEqual(answers);
  await expect(page.locator(".brand-name")).toHaveText("UK Contractor Pay Checker");
});
