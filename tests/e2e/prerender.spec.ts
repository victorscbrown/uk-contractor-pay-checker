import { expect, test, type Page } from "@playwright/test";
import axe from "axe-core";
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

test("the inside IR35 guide is a complete static page with its table, sources and structured data", async ({ page, request }) => {
  const response = await request.get("/inside-ir35/");
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain("<title>What Does Inside IR35 Mean? Take-Home Pay 2026/27</title>");
  expect(html).toContain('<link rel="canonical" href="https://contractorpaychecker.co.uk/inside-ir35/"/>');
  expect(html).toContain("<h1>What does inside IR35 mean?</h1>");
  expect(html).not.toMatch(/<script[^>]+src=/);
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  expect(blocks).toHaveLength(1);
  const data = JSON.parse(blocks[0][1]) as { "@graph": Array<Record<string, unknown>> };
  expect(data["@graph"].map(node => node["@type"])).toEqual(["Article", "BreadcrumbList", "FAQPage"]);

  const problems = collectProblems(page);
  await page.goto("/inside-ir35/");
  await expect(page.locator(".guide-table tbody tr")).toHaveCount(4);
  await expect(page.locator(".guide-table tbody tr").nth(2)).toContainText("£6,106.13");
  await expect(page.locator(".guide-table tbody tr").nth(2)).toContainText("£66,269.40");
  const faq = data["@graph"][2].mainEntity as Array<{ name: string; acceptedAnswer: { text: string } }>;
  expect(faq.map(item => item.name)).toEqual(await page.locator(".faq-item summary").allTextContents());
  expect(faq.map(item => item.acceptedAnswer.text)).toEqual(await page.locator(".faq-item p").allTextContents());
  await expect(page.locator(".breadcrumbs a")).toHaveAttribute("href", "/");
  await expect(page.locator('.guide-sources a[href^="https://www.gov.uk/"]')).toHaveCount(8);
  await expect(page.locator(".guide-updated time")).toHaveAttribute("datetime", "2026-12-21");
  await page.getByRole("link", { name: "Work out your own take-home →" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("h1")).toHaveText("Umbrella take-home pay calculator");
  expect(problems).toEqual([]);
});

test("the guide's £500 figures match what the calculator shows for the same inputs", async ({ page }) => {
  await page.goto("/inside-ir35/");
  const row = page.locator(".guide-table tbody tr").nth(2);
  const month = await row.locator("td").nth(0).innerText();
  const year = await row.locator("td").nth(1).innerText();
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel("Umbrella company").selectOption("unsure");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();
  await expect(page.locator(".net-figure")).toHaveText(month);
  await expect(page.locator(".period-grid-year .period-tile").first()).toContainText(year);
});

test("the homepage links to the inside IR35 guide", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('.faq-more a[href="/inside-ir35/"]')).toBeVisible();
  await expect(page.locator('.footer-links a[href="/inside-ir35/"]')).toHaveText("What inside IR35 means");
});

test("the guides have no automated WCAG 2.2 A/AA violations on desktop or phone", async ({ page }) => {
  for (const [path, viewport] of ["/inside-ir35/", "/rolled-up-holiday-pay/"].flatMap(path => [[path, { width: 1440, height: 1000 }], [path, { width: 390, height: 844 }]] as const)) {
    await page.setViewportSize(viewport);
    await page.goto(path);
    await page.addScriptTag({ content: axe.source });
    const violations = await page.evaluate(async () => {
      const results = await (window as any).axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } });
      return results.violations.map((v: any) => `${v.id}: ${v.nodes.map((n: any) => n.target.join(" ")).join(", ")}`);
    });
    expect(violations, `${path} at ${viewport.width}px`).toEqual([]);
  }
});

test("the rolled-up holiday pay guide is a complete static page with its table, example and structured data", async ({ page, request }) => {
  const response = await request.get("/rolled-up-holiday-pay/");
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain("<title>Rolled-Up Holiday Pay Explained: 12.07% With Examples</title>");
  expect(html).toContain('<link rel="canonical" href="https://contractorpaychecker.co.uk/rolled-up-holiday-pay/"/>');
  expect(html).toContain("<h1>Rolled-up holiday pay explained</h1>");
  expect(html).not.toMatch(/<script[^>]+src=/);
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  expect(blocks).toHaveLength(1);
  const data = JSON.parse(blocks[0][1]) as { "@graph": Array<Record<string, unknown>> };
  expect(data["@graph"].map(node => node["@type"])).toEqual(["Article", "BreadcrumbList", "FAQPage"]);

  const problems = collectProblems(page);
  await page.goto("/rolled-up-holiday-pay/");
  await expect(page.locator(".guide-table tbody tr")).toHaveCount(4);
  await expect(page.locator(".guide-table tbody tr").nth(1)).toContainText("£90.53");
  await expect(page.locator(".guide-breakdown")).toContainText("£997.71");
  await expect(page.locator(".guide-breakdown")).toContainText("£6,106.13");
  const faq = data["@graph"][2].mainEntity as Array<{ name: string; acceptedAnswer: { text: string } }>;
  expect(faq.map(item => item.name)).toEqual(await page.locator(".faq-item summary").allTextContents());
  expect(faq.map(item => item.acceptedAnswer.text)).toEqual(await page.locator(".faq-item p").allTextContents());
  await expect(page.locator('a[href="/#quote-check"]')).toBeVisible();
  await expect(page.locator('.guide-sources a[href^="https://www.acas.org.uk/"]')).toHaveCount(1);
  await expect(page.locator('.footer-links a[href="/rolled-up-holiday-pay/"]')).toHaveText("Rolled-up holiday pay explained");
  // On a phone all four columns stay visible.
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".guide-table thead th:visible")).toHaveCount(4);
  expect(problems).toEqual([]);
});
