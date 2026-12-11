import { expect, test } from "@playwright/test";

test("calculator renders and produces an umbrella PAYE estimate", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/UK Contractor Pay Checker/);
  await expect(page.getByRole("heading", { name: "Build your estimate" })).toBeVisible();

  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("20");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();

  await expect(page.getByText("Estimated take-home per month")).toBeVisible();
  await expect(page.locator(".net-figure")).toContainText("£");
  await expect(page.getByText("Gross taxable employment pay")).toBeVisible();

  await page.getByLabel(/Contract day rate/).fill("550");
  await expect(page.getByText("Estimated take-home per month")).toHaveCount(0);
});

test("holiday accrual can be included in the take-home estimate", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("500");
  await page.getByLabel(/Umbrella margin per week/).fill("20");
  await page.locator(".holiday-section .switch-track").click();
  await expect(page.getByRole("checkbox", { name: "Include statutory holiday-pay treatment" })).toBeChecked();
  await page.getByLabel("Current hourly rate").fill("25");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();

  await expect(page.getByText("Holiday hours accrued this period")).toBeVisible();
  await expect(page.getByText("Accrued holiday value (not cash pay)")).toBeVisible();
  await expect(page.getByText("Closing accrued holiday balance")).toBeVisible();
});

test("mobile layout places the calculator before the results", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile viewport check runs in the mobile Chromium project.");
  await page.goto("/");
  const calculator = await page.locator(".calculator-panel").boundingBox();
  const results = await page.locator(".results-column").boundingBox();

  expect(calculator).not.toBeNull();
  expect(results).not.toBeNull();
  expect(calculator!.y).toBeLessThan(results!.y);
  await expect(page.getByRole("button", { name: /Calculate my take-home/ })).toBeVisible();
});


test("cumulative PAYE accepts year-to-date figures for a later pay period", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("200");
  await page.getByLabel(/Umbrella margin per week/).fill("20");
  await page.getByLabel("PAYE calculation basis").selectOption("cumulative");
  await page.getByLabel("Pay period number").fill("2");
  await page.getByLabel("Gross employment pay to date").fill("6000");
  await page.getByLabel("Income Tax already paid").fill("100");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();

  await expect(page.getByText("Estimated take-home per month")).toBeVisible();
  await expect(page.locator(".net-figure")).toContainText("£");
});

test("shows a clear validation error when the umbrella margin exceeds assignment income", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Contract day rate/).fill("100");
  await page.getByLabel(/Umbrella margin per week/).fill("600");
  await page.getByRole("button", { name: /Calculate my take-home/ }).click();

  await expect(page.getByRole("alert")).toContainText(/margin cannot exceed assignment income/i);
  await expect(page.getByText("Estimated take-home per month")).toHaveCount(0);
});
